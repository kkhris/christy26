import { createHmac, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const derive = promisify(scrypt);
const SESSION_SECONDS = 7 * 24 * 60 * 60;
export const COOKIE_NAME = "__Host-portfolio";

function signature(expiry) {
  const secret = process.env.PORTFOLIO_SESSION_SECRET;
  const hash = process.env.PORTFOLIO_PASSWORD_HASH;
  if (!secret || secret.length < 32 || !hash) throw new Error("Password protection is not configured");
  return createHmac("sha256", secret).update(`${expiry}:${hash}`).digest("hex");
}

export function authenticated(cookie = "", now = Date.now()) {
  const token = cookie.split(";").map(part => part.trim()).find(part => part.startsWith(`${COOKIE_NAME}=`))?.slice(COOKIE_NAME.length + 1);
  if (!token || !/^\d{10}\.[a-f0-9]{64}$/.test(token)) return false;
  const [expiry, mac] = token.split(".");
  if (Number(expiry) <= now / 1000 || Number(expiry) > now / 1000 + SESSION_SECONDS + 60) return false;
  try {
    return timingSafeEqual(Buffer.from(mac, "hex"), Buffer.from(signature(expiry), "hex"));
  } catch {
    return false;
  }
}

export async function correctPassword(password) {
  if (typeof password !== "string" || password.length > 256) return false;
  const encoded = process.env.PORTFOLIO_PASSWORD_HASH || "";
  if (!/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(encoded)) throw new Error("Password hash is not configured");
  const [salt, hash] = encoded.split(":");
  const actual = await derive(password, Buffer.from(salt, "hex"), 64);
  return timingSafeEqual(actual, Buffer.from(hash, "hex"));
}

export function sessionCookie(now = Date.now()) {
  const expiry = String(Math.floor(now / 1000) + SESSION_SECONDS);
  return `${COOKIE_NAME}=${expiry}.${signature(expiry)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_SECONDS}`;
}

export function safeNext(next) {
  return typeof next === "string" && /^\/projects\/(wildlight|blue-guardian|nus-iss)\/?$/.test(next)
    ? `${next.replace(/\/$/, "")}/`
    : "/";
}
