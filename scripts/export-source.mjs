// Writes public/source.json: every source file of this site, so the site can serve its own code.
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const skip = new Set(["node_modules", ".next", ".git", ".vercel", "out"]);
const files = {};
// Only text source files, never secrets, archives or images.
const TEXT = /\.(js|mjs|cjs|jsx|ts|tsx|json|md|css|txt)$/;
const SECRET = /(^|\/)\.env|\.pem$|\.key$|settings\.local\.json$/;
function walk(dir) {
  for (const name of fs.readdirSync(dir)) {
    if (skip.has(name)) continue;
    const full = path.join(dir, name);
    const rel = path.relative(root, full).split(path.sep).join("/");
    if (rel === "public/source.json") continue;
    if (fs.statSync(full).isDirectory()) walk(full);
    else if (TEXT.test(rel) && !SECRET.test(rel) && rel !== "package-lock.json") files[rel] = fs.readFileSync(full, "utf8");
  }
}
walk(root);
fs.mkdirSync(path.join(root, "public"), { recursive: true });
fs.writeFileSync(path.join(root, "public/source.json"), JSON.stringify({ generated: new Date().toISOString(), files }));
console.log(`source.json: ${Object.keys(files).length} files`);
