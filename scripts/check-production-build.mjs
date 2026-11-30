import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";

async function filesIn(directory) {
  const files = [];
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await filesIn(file));
    else files.push(file);
  }
  return files;
}

const publicFiles = await filesIn("dist");
const files = [...publicFiles, ...await filesIn(".private-site")];
for (const file of files) {
  assert.ok(!file.endsWith(".map"), `Unexpected source map in production output: ${file}`);
}
for (const file of publicFiles) {
  assert.ok(!/\/projects\/|\/Ibm[-.]/.test(file.split(path.sep).join("/")), `Protected case in public output: ${file}`);
}
const home = await fs.readFile("dist/index.html", "utf8");
const card = home.match(/<a\b[^>]*aria-label="Open IBM Decision Intelligence"[^>]*>/)?.[0];
assert.ok(card?.includes('href="/projects/ibm/"'), "Production IBM card must link to the protected case study");
for (const slug of ["ibm", "wildlight", "blue-guardian", "nus-iss"]) {
  await fs.access(`.private-site/projects/${slug}/index.html`);
}
const config = JSON.parse(await fs.readFile("vercel.json", "utf8"));
assert.ok(!config.redirects?.some(rule => rule.source.startsWith("/projects/ibm")), "IBM case must remain accessible through password protection");
console.log(`Production release checks passed: IBM case link, no public case files or source maps, four protected cases retained (${files.length} output files).`);
