import fs from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const dist = path.join(root, "dist");
const privateDir = path.join(root, ".private-site");
const manifest = JSON.parse(await fs.readFile(path.join(dist, ".vite/manifest.json"), "utf8"));
const publicFiles = new Set(["index.html", "unlock/index.html", "about/index.html", "resume/index.html", "robots.txt", "portfolio-session-sw.js"]);

// Keep the homepage's static dependencies, but not its dynamic case imports.
function keepEntry(key) {
  const entry = manifest[key];
  if (!entry || publicFiles.has(entry.file)) return;
  publicFiles.add(entry.file);
  for (const file of entry.css || []) publicFiles.add(file);
  for (const file of entry.assets || []) publicFiles.add(file);
  for (const dependency of entry.imports || []) keepEntry(dependency);
}
keepEntry("index.html");
if (![...publicFiles].some(file => file.endsWith(".js"))) throw new Error("Homepage entry missing from Vite manifest");

const home = await fs.readFile(path.join(root, "src/pages/Home.jsx"), "utf8");
for (const match of home.matchAll(/assetPath\(["']([^"']+)["']\)/g)) {
  publicFiles.add(match[1].replace(/^\//, ""));
}

await fs.rm(privateDir, { recursive: true, force: true });
await fs.rm(path.join(dist, "server"), { recursive: true, force: true });
await fs.rm(path.join(dist, ".vite"), { recursive: true, force: true });

let protectedFiles = 0;
async function separate(directory, prefix = "") {
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    const relative = path.posix.join(prefix, entry.name);
    const original = path.join(dist, relative);
    if (entry.isDirectory()) {
      await separate(original, relative);
      if (!(await fs.readdir(original)).length) await fs.rmdir(original);
    } else if (!publicFiles.has(relative)) {
      const destination = path.join(privateDir, relative);
      await fs.mkdir(path.dirname(destination), { recursive: true });
      await fs.rename(original, destination);
      protectedFiles++;
    }
  }
}
await separate(dist);
for (const slug of ["ibm", "wildlight", "blue-guardian", "nus-iss"]) {
  await fs.access(path.join(privateDir, "projects", slug, "index.html"));
}
console.log(`Vercel: separated ${protectedFiles} protected files from the public homepage.`);

await import("./check-production-build.mjs");
