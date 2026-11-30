import { randomBytes, scryptSync } from "node:crypto";
import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { createServer } from "vite";
import { createSessionManager } from "../api/_auth.js";
import { createHandler } from "../api/gateway.js";

const root = fileURLToPath(new URL("../", import.meta.url));
const password = "preview";
const salt = randomBytes(16);

// Only this local process uses these disposable credentials and database.
process.env.PORTFOLIO_PASSWORD_HASH = `${salt.toString("hex")}:${scryptSync(password, salt, 64).toString("hex")}`;
process.env.PORTFOLIO_SESSION_SECRET = randomBytes(32).toString("hex");
const db = new PGlite();
await db.exec(await fs.readFile(new URL("./session-schema.sql", import.meta.url), "utf8"));
const sessions = createSessionManager({
  query: async (statement, parameters) => (await db.query(statement, parameters)).rows,
});
const handler = createHandler(sessions);
const endpoints = new Set(["/api/session", "/api/unlock", "/api/activity", "/api/logout"]);

let server;
try {
  server = await createServer({
    root,
    mode: "development",
    server: { host: "localhost", port: 4181, strictPort: true },
    plugins: [{
      name: "local-preview-session-api",
      configureServer(vite) {
        vite.middlewares.use(async (req, res, next) => {
          const pathname = new URL(req.url, "http://localhost:4181").pathname;
          if (!endpoints.has(pathname)) return next();
          try {
            if (req.method === "POST") {
              let body = "";
              for await (const chunk of req) {
                body += chunk;
                if (body.length > 8192) {
                  res.statusCode = 413;
                  res.end("Request too large");
                  return;
                }
              }
              req.body = body;
            }
            req.query = { pathname: pathname.slice(1) };
            await handler(req, res);
          } catch (error) {
            next(error);
          }
        });
      },
    }],
  });
  await server.listen();
} catch (error) {
  await server?.close();
  await db.close();
  throw error;
}

server.printUrls();
console.log("\nIBM live preview: http://localhost:4181/projects/ibm/");
console.log(`Local preview password: ${password}`);
console.log("Save JSX or CSS to see updates. Press Ctrl+C to stop.\n");

async function stop() {
  await server.close();
  await db.close();
  process.exit(0);
}
process.once("SIGINT", stop);
process.once("SIGTERM", stop);
