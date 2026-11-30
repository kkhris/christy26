import assert from "node:assert/strict";
import { createHash, randomBytes, scryptSync } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import vm from "node:vm";
import { PGlite } from "@electric-sql/pglite";
import { ABSOLUTE_MS, COOKIE_NAME, IDLE_MS, correctPassword, createSessionManager, safeNext, sessionCookie } from "../api/_auth.js";
import { createHandler } from "../api/gateway.js";

const salt = randomBytes(16);
process.env.PORTFOLIO_PASSWORD_HASH = `${salt.toString("hex")}:${scryptSync("test-only-passphrase", salt, 64).toString("hex")}`;
process.env.PORTFOLIO_SESSION_SECRET = randomBytes(32).toString("hex");
const db = new PGlite();
await db.exec(await fs.readFile("scripts/session-schema.sql", "utf8"));
let time = Date.UTC(2026, 0, 1);
const query = async (statement, parameters) => (await db.query(statement, parameters)).rows;
const sessions = createSessionManager({ query, now: () => time });
// A second manager represents another serverless instance sharing the same database.
const otherInstance = createSessionManager({ query, now: () => time });
const handler = createHandler(sessions);
const cookieFor = session => `${COOKIE_NAME}=${session.id}`;

async function request(pathname, { method = "GET", headers = {}, body, run = handler } = {}) {
  const response = {
    headers: {}, statusCode: 200,
    setHeader(name, value) { this.headers[name] = value; },
    end(value) { this.body = value; },
  };
  await run({ url: "/api/gateway", query: { pathname }, method, headers: { host: "portfolio.test", ...headers }, body }, response);
  return response;
}
const post = { method: "POST", headers: { "content-type": "application/json", origin: "https://portfolio.test" } };
const withCookie = (cookie, options = {}) => ({ ...post, ...options, headers: { ...post.headers, cookie, ...options.headers } });

try {
  assert.equal(await correctPassword("test-only-passphrase"), true);
  assert.equal(await correctPassword("incorrect"), false);
  assert.equal(await correctPassword({}), false);
  for (const next of ["https://example.com", "//example.com", "/projects/wildlight?next=//example.com"]) {
    assert.equal(safeNext(next), "/");
  }
  assert.equal(safeNext("/projects/wildlight"), "/projects/wildlight/");
  assert.equal(safeNext("/projects/ibm"), "/projects/ibm/");

  const initial = await sessions.createSession();
  const cookie = cookieFor(initial);
  assert.notEqual(initial.id, (await sessions.createSession()).id);
  assert.ok(await otherInstance.validateSession(cookie));
  const hash = createHash("sha256").update(initial.id).digest("hex");
  assert.notEqual(hash, initial.id);
  assert.equal((await query("SELECT session_id_hash FROM portfolio_sessions WHERE session_id_hash = $1", [hash]))[0].session_id_hash, hash);
  assert.equal(await sessions.validateSession(`Bearer ${initial.id}`), null);
  assert.equal(await sessions.validateSession(`__Host-portfolio=${initial.id}`), null);
  assert.equal(await sessions.validateSession(`${cookie}; ${cookie}`), null);
  assert.equal(await sessions.validateSession(`${COOKIE_NAME}=${randomBytes(32).toString("hex")}`), null);
  assert.equal(await sessions.validateSession(`${COOKIE_NAME}=malformed`), null);
  assert.match(sessionCookie(initial.id), /; Path=\/; HttpOnly; Secure; SameSite=Lax$/);
  assert.doesNotMatch(sessionCookie(initial.id), /Max-Age|Expires|Domain=/i);

  const login = await request("api/unlock", { ...post, body: { password: "test-only-passphrase", next: "/projects/blue-guardian/" } });
  assert.equal(login.statusCode, 200);
  const result = JSON.parse(login.body);
  assert.equal(result.redirect, "/projects/blue-guardian/");
  assert.equal(result.authenticated, true);
  assert.equal(result.absoluteExpiresAt - time, ABSOLUTE_MS);
  assert.equal(result.expiresAt - time, IDLE_MS);
  assert.ok(!("token" in result) && !("id" in result));
  assert.match(login.headers["Set-Cookie"][0], /__Host-portfolio=;.*Max-Age=0/);
  const loginCookie = login.headers["Set-Cookie"].find(value => value.startsWith(`${COOKIE_NAME}=`)).split(";")[0];
  assert.ok(await sessions.validateSession(loginCookie));
  const replacement = await request("api/unlock", withCookie(loginCookie, { body: { password: "test-only-passphrase" } }));
  assert.equal(replacement.statusCode, 200);
  assert.equal(await sessions.validateSession(loginCookie), null, "a fresh login revokes the previous session");
  assert.equal((await request("api/unlock", { ...post, body: { password: "wrong" } })).statusCode, 401);
  assert.equal((await request("api/unlock", { ...post, body: "{" })).statusCode, 400);
  assert.equal((await request("api/unlock", { ...post, body: {} })).statusCode, 400);
  for (const endpoint of ["api/unlock", "api/activity", "api/logout"]) {
    for (const origin of [undefined, "https://evil.test", "null", "http://portfolio.test"]) {
      assert.equal((await request(endpoint, { ...post, headers: { ...post.headers, origin } })).statusCode, 403);
    }
    assert.equal((await request(endpoint, { ...post, headers: { ...post.headers, "content-type": "text/plain" } })).statusCode, 415);
  }
  assert.equal((await request("api/session", { method: "DELETE" })).statusCode, 405);
  assert.equal((await request("api/activity")).statusCode, 401);
  assert.equal((await request("api/activity", post)).statusCode, 401);

  for (const slug of ["ibm", "wildlight", "blue-guardian", "nus-iss"]) {
    const denied = await request(`projects/${slug}/`);
    assert.equal(denied.statusCode, 303);
    assert.match(denied.headers.Location, /^\/unlock\?next=/);
    const allowed = await request(`projects/${slug}/`, { headers: { cookie } });
    assert.equal(allowed.statusCode, 200);
    assert.match(allowed.headers["Cache-Control"], /private, no-store/);
    assert.equal(allowed.headers["Vercel-CDN-Cache-Control"], "no-store");
    assert.match(allowed.body.toString(), /case-study/);
  }
  for (const pathname of ["projects/ibm", "projects/ibm/", "projects/ibm/index.html"]) {
    for (const headers of [{}, { cookie }]) {
      const response = await request(pathname, { headers });
      assert.equal(response.statusCode, headers.cookie ? 200 : pathname.endsWith("index.html") ? 401 : 303);
      if (headers.cookie) assert.match(response.body.toString(), /IBM, Decision Intelligence/);
    }
  }
  async function privateFiles(directory, prefix = "") {
    const files = [];
    for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
      const relative = path.posix.join(prefix, entry.name);
      if (entry.isDirectory()) files.push(...await privateFiles(path.join(directory, entry.name), relative));
      else files.push(relative);
    }
    return files;
  }
  const files = await privateFiles(".private-site");
  const checkedTypes = new Set();
  for (const file of files) {
    await assert.rejects(fs.access(`dist/${file}`), `private file is publicly served: ${file}`);
    const denied = await request(file);
    assert.ok([401, 303].includes(denied.statusCode), `private file is accessible: ${file}`);
    const extension = path.extname(file);
    if (!checkedTypes.has(extension)) {
      checkedTypes.add(extension);
      assert.equal((await request(file, { headers: { cookie } })).statusCode, 200, file);
    }
  }
  const media = "assets/wildlight-plan-before.png";
  assert.equal((await request(media, { headers: { authorization: `Bearer ${initial.id}` } })).statusCode, 401);
  assert.equal((await request(media, { method: "HEAD", headers: { cookie } })).statusCode, 200);
  assert.equal((await request(media, { method: "HEAD" })).statusCode, 401);
  for (const traversal of ["../package.json", "%2e%2e/package.json", "assets/../../package.json", ".env", "server/entry-prerender.js", "assets\\..\\package.json", "%ZZ"]) {
    assert.ok([400, 404].includes((await request(traversal, { headers: { cookie } })).statusCode), traversal);
  }

  // Repeated status and asset checks do not extend inactivity.
  const idle = await sessions.createSession();
  const idleCookie = cookieFor(idle);
  const idleStart = time;
  for (const elapsed of [5 * 60000, 15 * 60000, IDLE_MS - 1]) {
    time = idleStart + elapsed;
    assert.equal(JSON.parse((await request("api/session", { headers: { cookie: idleCookie } })).body).authenticated, true);
    assert.equal((await request(media, { headers: { cookie: idleCookie } })).statusCode, 200);
  }
  time = idleStart + IDLE_MS;
  assert.equal(await sessions.validateSession(idleCookie), null);
  assert.equal((await request("api/activity", withCookie(idleCookie))).statusCode, 401, "expired sessions cannot be revived");
  assert.equal((await request(media, { headers: { cookie: idleCookie } })).statusCode, 401);

  const active = await sessions.createSession();
  const activeCookie = cookieFor(active);
  const activeStart = time;
  for (let elapsed = 20 * 60000; elapsed < ABSOLUTE_MS; elapsed += 20 * 60000) {
    time = activeStart + elapsed;
    assert.equal((await request("api/activity", withCookie(activeCookie))).statusCode, 200);
  }
  time = activeStart + ABSOLUTE_MS - 1;
  assert.ok(await sessions.touchSession(activeCookie));
  assert.equal((await sessions.validateSession(activeCookie)).expiresAt, activeStart + ABSOLUTE_MS);
  time++;
  assert.equal(await sessions.validateSession(activeCookie), null);
  assert.equal(await sessions.touchSession(activeCookie), null);

  const revoked = await sessions.createSession();
  const revokedCookie = cookieFor(revoked);
  await Promise.all([sessions.touchSession(revokedCookie), otherInstance.revokeSession(revokedCookie)]);
  assert.equal(await sessions.validateSession(revokedCookie), null);
  assert.equal(await sessions.touchSession(revokedCookie), null);
  const logoutSession = await sessions.createSession();
  const logoutCookie = cookieFor(logoutSession);
  const logout = await request("api/logout", withCookie(logoutCookie));
  assert.equal(logout.statusCode, 200);
  assert.ok(logout.headers["Set-Cookie"].every(value => value.includes("Max-Age=0")));
  assert.equal(await otherInstance.validateSession(logoutCookie), null);
  assert.equal((await request(media, { headers: { cookie: logoutCookie } })).statusCode, 401);
  assert.equal((await request("api/logout", withCookie(logoutCookie))).statusCode, 200, "logout is idempotent");

  const rotated = cookieFor(await sessions.createSession());
  const oldSecret = process.env.PORTFOLIO_SESSION_SECRET;
  process.env.PORTFOLIO_SESSION_SECRET = randomBytes(32).toString("hex");
  assert.equal(await sessions.validateSession(rotated), null);
  process.env.PORTFOLIO_SESSION_SECRET = oldSecret;
  const oldHash = process.env.PORTFOLIO_PASSWORD_HASH;
  process.env.PORTFOLIO_PASSWORD_HASH = `${salt.toString("hex")}:${scryptSync("changed-password", salt, 64).toString("hex")}`;
  assert.equal(await sessions.validateSession(rotated), null);
  process.env.PORTFOLIO_PASSWORD_HASH = oldHash;
  const allRevoked = [cookieFor(await sessions.createSession()), cookieFor(await sessions.createSession())];
  await sessions.revokeAllSessions();
  for (const value of allRevoked) assert.equal(await otherInstance.validateSession(value), null);

  const unavailable = createHandler(createSessionManager({ query: async () => { throw new Error("Database offline"); } }));
  const arbitraryCookie = `${COOKIE_NAME}=${randomBytes(32).toString("hex")}`;
  for (const pathname of [media, "projects/wildlight/", "api/session"]) {
    assert.equal((await request(pathname, { headers: { cookie: arbitraryCookie }, run: unavailable })).statusCode, 503);
  }
  const failedLogout = await request("api/logout", { ...withCookie(arbitraryCookie), run: unavailable });
  assert.equal(failedLogout.statusCode, 503);
  assert.equal(failedLogout.headers["Set-Cookie"], undefined, "do not claim logout succeeded when revocation failed");
  assert.equal((await request("api/unlock", { ...post, body: { password: "test-only-passphrase" }, run: unavailable })).statusCode, 503);
  // No HTTP parameter may inject a test clock or bypass authorization.
  assert.equal((await request("api/session", { headers: { cookie: rotated }, body: { now: 0, authenticated: true } })).body, '{"authenticated":false}');

  await fs.access("dist/index.html");
  await fs.access("dist/unlock/index.html");
  const worker = await fs.readFile("dist/portfolio-session-sw.js", "utf8");
  assert.match(worker, /registration\.unregister\(/);
  assert.doesNotMatch(worker, /addEventListener\(["']fetch["']|PROTECTED_PATHS|portfolio-token/);

  // Run the actual browser-session module with controlled events and transport.
  // No browser globals, storage or live credentials from the user are accessed.
  const listeners = {};
  const clientRequests = [];
  const removedKeys = [];
  let clientTime = Date.UTC(2026, 0, 1);
  let clientSession = { authenticated: false };
  let heldCheck;
  let holdNextCheck = false;
  const frontend = vm.createContext({
    Date: class extends Date { static now() { return clientTime; } },
    URL, CustomEvent: class { constructor(type, options) { this.type = type; this.detail = options.detail; } },
    setTimeout: () => 1, clearTimeout: () => {},
    navigator: { get serviceWorker() { throw new Error("Service workers blocked"); } },
    sessionStorage: { removeItem: key => removedKeys.push(key) },
    window: { addEventListener: () => {}, dispatchEvent: () => {} },
    document: { visibilityState: "visible", addEventListener: (type, callback) => { listeners[type] = callback; } },
    fetch: async (url, options) => {
      clientRequests.push({ url, options });
      const response = result => ({ ok: true, status: 200, json: async () => result });
      if (url === "/api/session" && holdNextCheck) {
        holdNextCheck = false;
        const stale = { ...clientSession };
        return new Promise(resolve => { heldCheck = () => resolve(response(stale)); });
      }
      if (url === "/api/logout") clientSession = { authenticated: false };
      return response({ ...clientSession });
    },
  });
  const clientSource = await fs.readFile("src/auth/tabSession.js", "utf8");
  vm.runInContext(clientSource.replace(/^export /gm, ""), frontend);
  await frontend.prepareSession();
  assert.deepEqual(removedKeys, ["portfolio:tab-session:v1", "portfolio:tab-navigation"]);
  clientSession = { authenticated: true, expiresAt: clientTime + IDLE_MS, absoluteExpiresAt: clientTime + ABSOLUTE_MS };
  const beforeConcurrentChecks = clientRequests.length;
  assert.deepEqual(await Promise.all([frontend.hasSession(), frontend.hasSession()]), [true, true]);
  assert.equal(clientRequests.length - beforeConcurrentChecks, 1, "deduplicate simultaneous status checks");
  listeners.scroll({ isTrusted: false });
  frontend.document.visibilityState = "hidden";
  listeners.scroll({ isTrusted: true });
  assert.equal(clientRequests.filter(value => value.url === "/api/activity").length, 0);
  frontend.document.visibilityState = "visible";
  listeners.scroll({ isTrusted: true });
  listeners.pointerdown({ isTrusted: true });
  assert.equal(clientRequests.filter(value => value.url === "/api/activity").length, 1, "throttle trusted foreground activity");
  clientTime += 60000;
  listeners.keydown({ isTrusted: true });
  assert.equal(clientRequests.filter(value => value.url === "/api/activity").length, 2);
  // Let earlier activity responses settle, then hold an authenticated status response.
  await new Promise(resolve => setImmediate(resolve));
  holdNextCheck = true;
  const pending = frontend.hasSession();
  await frontend.signOut();
  heldCheck();
  assert.equal(await pending, false, "late status responses cannot undo logout");

  // A pre-login response must not overwrite a newer successful login.
  assert.equal(frontend.isSessionCurrent(), false);
  holdNextCheck = true;
  const preLoginCheck = frontend.hasSession();
  clientSession = { authenticated: true, expiresAt: clientTime + IDLE_MS, absoluteExpiresAt: clientTime + ABSOLUTE_MS };
  frontend.acceptSession(clientSession);
  heldCheck();
  assert.equal(await preLoginCheck, true);
  assert.equal(frontend.isSessionCurrent(), true);
  const activityAfterLogin = clientRequests.filter(value => value.url === "/api/activity").length;
  listeners.pointerdown({ isTrusted: true });
  assert.equal(clientRequests.filter(value => value.url === "/api/activity").length, activityAfterLogin, "login itself already establishes activity");
  clientTime += IDLE_MS;
  assert.equal(frontend.isSessionCurrent(), false, "in-memory rendering hints expire too");

  // An unreachable legacy worker must not block cookie-session initialization.
  const blockedWorker = vm.createContext({
    ...frontend,
    navigator: { serviceWorker: { addEventListener() {}, getRegistrations: () => new Promise(() => {}) } },
    fetch: async () => ({ ok: true, status: 200, json: async () => ({ authenticated: false }) }),
  });
  vm.runInContext(clientSource.replace(/^export /gm, ""), blockedWorker);
  let prepared = false;
  const preparing = blockedWorker.prepareSession().then(() => { prepared = true; });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(prepared, true, "worker retirement is independent of session readiness");
  await preparing;

  assert.ok(clientRequests.every(value => value.options.credentials === "same-origin"));
  assert.ok(clientRequests.every(value => !("Authorization" in (value.options.headers || {}))));
  console.log(`Password checks passed: PostgreSQL schema/queries; cookies, idle/absolute expiry, revocation, rotation, origins, failures, foreground activity, stale-response handling and ${files.length} private files.`);
} finally {
  await db.close();
}
