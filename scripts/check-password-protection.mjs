import assert from "node:assert/strict";
import { randomBytes, scryptSync } from "node:crypto";
import fs from "node:fs/promises";
import { authenticated, correctPassword, safeNext, sessionCookie } from "../api/_auth.js";
import handler from "../api/gateway.js";

const salt = randomBytes(16);
process.env.PORTFOLIO_PASSWORD_HASH = `${salt.toString("hex")}:${scryptSync("test-only-passphrase", salt, 64).toString("hex")}`;
process.env.PORTFOLIO_SESSION_SECRET = randomBytes(32).toString("hex");

assert.equal(await correctPassword("test-only-passphrase"), true);
assert.equal(await correctPassword("incorrect"), false);
assert.equal(await correctPassword({}), false);
const now = Date.now();
const cookie = sessionCookie(now).split(";")[0];
assert.equal(authenticated(cookie, now), true);
assert.equal(authenticated(cookie.slice(0, -1) + (cookie.endsWith("0") ? "1" : "0"), now), false);
assert.equal(authenticated(cookie, now + 8 * 86400 * 1000), false);
const oldHash = process.env.PORTFOLIO_PASSWORD_HASH;
process.env.PORTFOLIO_PASSWORD_HASH += "changed";
assert.equal(authenticated(cookie), false);
process.env.PORTFOLIO_PASSWORD_HASH = oldHash;
assert.equal(safeNext("https://example.com"), "/");
assert.equal(safeNext("//example.com"), "/");
assert.equal(safeNext("/projects/wildlight?next=//example.com"), "/");
assert.equal(safeNext("/projects/wildlight"), "/projects/wildlight/");

async function request(pathname, { method = "GET", headers = {}, body } = {}) {
  const response = { headers: {}, statusCode: 200,
    setHeader(name, value) { this.headers[name] = value; },
    end(value) { this.body = value; },
  };
  await handler({ url: "/api/gateway", query: { pathname }, method, headers: { host: "portfolio.test", ...headers }, body }, response);
  return response;
}

for (const slug of ["wildlight", "blue-guardian", "nus-iss"]) {
  const denied = await request(`projects/${slug}/`);
  assert.equal(denied.statusCode, 303);
  assert.match(denied.headers.Location, /^\/unlock\?next=/);
  await assert.rejects(fs.access(`dist/projects/${slug}/index.html`));
  const allowed = await request(`projects/${slug}/`, { headers: { cookie } });
  assert.equal(allowed.statusCode, 200);
  assert.match(allowed.headers["Cache-Control"], /no-store/);
  assert.match(allowed.body.toString(), /case-study/);
}
const media = "assets/wildlight-plan-before.png";
await assert.rejects(fs.access(`dist/${media}`));
assert.equal((await request(media)).statusCode, 401);
assert.equal((await request(media, { headers: { cookie } })).statusCode, 200);
for (const traversal of ["../package.json", "%2e%2e/package.json", "assets/../../package.json", ".env", "server/entry-prerender.js"]) {
  assert.equal((await request(traversal, { headers: { cookie } })).statusCode, 404);
}
const login = { method: "POST", headers: { "content-type": "application/json", origin: "https://portfolio.test" }, body: { password: "test-only-passphrase", next: "/projects/blue-guardian/" } };
const success = await request("api/unlock", login);
assert.equal(success.statusCode, 200);
assert.match(success.headers["Set-Cookie"], /HttpOnly; Secure; SameSite=Lax/);
assert.equal(JSON.parse(success.body).redirect, "/projects/blue-guardian/");
assert.equal((await request("api/unlock", { ...login, body: { password: "wrong" } })).statusCode, 401);
assert.equal((await request("api/unlock", { ...login, headers: { ...login.headers, origin: "https://other.test" } })).statusCode, 403);
assert.equal((await request("api/unlock", { ...login, body: "{" })).statusCode, 400);
await fs.access("dist/index.html");
await fs.access("dist/unlock/index.html");
console.log("Password checks passed: authentication, tampering, expiry, rotation, redirects, protected files, traversal and request origin.");
