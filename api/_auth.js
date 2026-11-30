import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { neon } from "@neondatabase/serverless";

const derive = promisify(scrypt);
export const COOKIE_NAME = "__Host-portfolio-session";
export const IDLE_MS = 30 * 60 * 1000;
export const ABSOLUTE_MS = 8 * 60 * 60 * 1000;
const COOKIE_OPTIONS = "Path=/; HttpOnly; Secure; SameSite=Lax";

async function databaseQuery(statement, parameters) {
  if (!process.env.DATABASE_URL) throw new Error("Session storage is not configured");
  // Connect to the primary database. Never cache successful authorization reads.
  return neon(process.env.DATABASE_URL).query(statement, parameters, {
    fetchOptions: { cache: "no-store", signal: AbortSignal.timeout(5000) },
  });
}

function credentialVersion() {
  const secret = process.env.PORTFOLIO_SESSION_SECRET;
  const hash = process.env.PORTFOLIO_PASSWORD_HASH;
  if (!secret || secret.length < 32 || !/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(hash || "")) {
    throw new Error("Password protection is not configured");
  }
  // Rotating either credential invalidates sessions already in the database.
  return createHmac("sha256", secret).update(`browser-session-v1:${hash}`).digest("hex");
}

function sessionId(cookie = "") {
  if (typeof cookie !== "string") return null;
  const matches = cookie.split(";").map(part => part.trim()).filter(part => part.startsWith(`${COOKIE_NAME}=`));
  const id = matches.length === 1 ? matches[0].slice(COOKIE_NAME.length + 1) : "";
  return /^[a-f0-9]{64}$/.test(id) ? id : null;
}

function digest(id) {
  return createHash("sha256").update(id).digest("hex");
}

function sessionDetails(row) {
  if (!row) return null;
  const absoluteExpiresAt = Number(row.created_at) + ABSOLUTE_MS;
  return {
    authenticated: true,
    expiresAt: Math.min(Number(row.last_active_at) + IDLE_MS, absoluteExpiresAt),
    absoluteExpiresAt,
  };
}

// HTTP callers cannot supply the clock or database used by the production manager.
export function createSessionManager({ query = databaseQuery, now = Date.now } = {}) {
  async function lookup(cookie, touch) {
    const id = sessionId(cookie);
    if (!id) return null;
    const time = now();
    const parameters = [digest(id), time, credentialVersion(), time - ABSOLUTE_MS, time - IDLE_MS];
    const conditions = `session_id_hash = $1 AND credential_version = $3
      AND revoked_at IS NULL AND created_at > $4 AND last_active_at > $5 AND created_at <= $2`;
    const statement = touch
      ? `UPDATE portfolio_sessions SET last_active_at = GREATEST(last_active_at, $2)
         WHERE ${conditions} RETURNING created_at, last_active_at`
      : `SELECT created_at, last_active_at FROM portfolio_sessions WHERE ${conditions}`;
    // An atomic update of an existing, unexpired row cannot resurrect a revoked session.
    return sessionDetails((await query(statement, parameters))[0]);
  }

  return {
    async createSession() {
      const id = randomBytes(32).toString("hex");
      const time = now();
      const rows = await query(
        `INSERT INTO portfolio_sessions (session_id_hash, credential_version, created_at, last_active_at)
         VALUES ($1, $2, $3, $3) RETURNING created_at, last_active_at`,
        [digest(id), credentialVersion(), time],
      );
      return { id, ...sessionDetails(rows[0]) };
    },
    validateSession: cookie => lookup(cookie, false),
    touchSession: cookie => lookup(cookie, true),
    async revokeSession(cookie) {
      const id = sessionId(cookie);
      if (id) await query(
        "UPDATE portfolio_sessions SET revoked_at = COALESCE(revoked_at, $2) WHERE session_id_hash = $1",
        [digest(id), now()],
      );
    },
    async revokeAllSessions() {
      await query("UPDATE portfolio_sessions SET revoked_at = $1 WHERE revoked_at IS NULL", [now()]);
    },
  };
}

export function sessionCookie(id) {
  if (!/^[a-f0-9]{64}$/.test(id)) throw new Error("Invalid session ID");
  // No Max-Age or Expires: the server enforces the idle and absolute deadlines.
  return `${COOKIE_NAME}=${id}; ${COOKIE_OPTIONS}`;
}

export function clearSessionCookies() {
  return [
    `${COOKIE_NAME}=; ${COOKIE_OPTIONS}; Max-Age=0`,
    `__Host-portfolio=; ${COOKIE_OPTIONS}; Max-Age=0`,
  ];
}

export async function correctPassword(password) {
  if (typeof password !== "string" || password.length > 256) return false;
  const encoded = process.env.PORTFOLIO_PASSWORD_HASH || "";
  if (!/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(encoded)) throw new Error("Password hash is not configured");
  const [salt, hash] = encoded.split(":");
  const actual = await derive(password, Buffer.from(salt, "hex"), 64);
  return timingSafeEqual(actual, Buffer.from(hash, "hex"));
}

export function safeNext(next) {
  return typeof next === "string" && /^\/projects\/(ibm|wildlight|blue-guardian|nus-iss)\/?$/.test(next)
    ? `${next.replace(/\/$/, "")}/`
    : "/";
}
