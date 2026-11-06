import fs from "node:fs/promises";
import path from "node:path";
import { authenticated, correctPassword, safeNext, sessionCookie } from "./_auth.js";

const privateRoot = path.join(process.cwd(), ".private-site");
const contentTypes = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".webp": "image/webp", ".pdf": "application/pdf",
};

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(body));
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Vercel-CDN-Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
  const url = new URL(req.url, "https://portfolio.invalid");
  const route = typeof req.query?.pathname === "string" ? req.query.pathname : url.searchParams.get("pathname") || "";
  let pathname;
  try {
    pathname = decodeURIComponent(`/${route.replace(/^\/+/, "")}`);
  } catch {
    return json(res, 400, { error: "Invalid path" });
  }

  if (req.method === "POST" && pathname === "/api/unlock") {
    const origin = req.headers.origin;
    if (origin && origin !== `https://${req.headers.host}` && origin !== `http://${req.headers.host}`) {
      return json(res, 403, { error: "Invalid request origin" });
    }
    if (!String(req.headers["content-type"] || "").startsWith("application/json")) {
      return json(res, 415, { error: "Expected JSON" });
    }
    try {
      const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
      if (!body || typeof body.password !== "string") return json(res, 400, { error: "Password required" });
      if (!(await correctPassword(body.password))) return json(res, 401, { error: "Incorrect password" });
      res.setHeader("Set-Cookie", sessionCookie());
      return json(res, 200, { redirect: safeNext(body.next) });
    } catch (error) {
      return json(res, error instanceof SyntaxError ? 400 : 503, { error: "Unable to verify password" });
    }
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return json(res, 405, { error: "Method not allowed" });
  }
  if (pathname === "/api/session") return json(res, 200, { authenticated: authenticated(req.headers.cookie) });
  const canonical = safeNext(pathname);
  const isCase = canonical !== "/";
  if (!authenticated(req.headers.cookie)) {
    if (isCase) {
      res.statusCode = 303;
      res.setHeader("Location", `/unlock?next=${encodeURIComponent(canonical)}`);
      return res.end();
    }
    return json(res, 401, { error: "Password required" });
  }

  // Only serve files inside the private build directory, never source or secrets.
  if (pathname.includes("\\") || pathname.includes("\0") || pathname.split("/").some(part => part === "." || part === ".." || part.startsWith("."))) {
    return json(res, 404, { error: "Not found" });
  }
  const relative = isCase ? `${canonical.slice(1)}index.html` : pathname.slice(1);
  const file = path.resolve(privateRoot, relative);
  if (!file.startsWith(`${privateRoot}${path.sep}`)) return json(res, 404, { error: "Not found" });
  try {
    const content = await fs.readFile(file);
    res.setHeader("Content-Type", contentTypes[path.extname(file)] || "application/octet-stream");
    res.statusCode = 200;
    return res.end(req.method === "HEAD" ? undefined : content);
  } catch {
    return json(res, 404, { error: "Not found" });
  }
}
