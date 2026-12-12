import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

const ROOT = path.join(process.cwd(), "content");
export const LANGS = ["en", "zh"];

// English file: name.md, Chinese file: name.zh.md (one for one).
function fileFor(base, lang) {
  return path.join(ROOT, lang === "zh" ? `${base}.zh.md` : `${base}.md`);
}

export function readDoc(base, lang) {
  const file = fileFor(base, lang);
  const fallback = fileFor(base, "en");
  const src = fs.readFileSync(fs.existsSync(file) ? file : fallback, "utf8");
  const { data, content } = matter(src);
  // YAML dates arrive as Date objects; show them as YYYY-MM-DD.
  for (const k of Object.keys(data)) if (Object.prototype.toString.call(data[k]) === "[object Date]") data[k] = new Date(data[k].getTime()).toISOString().slice(0, 10);
  // Drop the leading H1; the page renders its own title.
  const body = content.replace(/^\s*# .*\n/, "");
  return { meta: data, html: marked.parse(body) };
}

export function listJournal() {
  const dir = path.join(ROOT, "journal");
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md") && !f.endsWith(".zh.md"))
    .map((f) => f.replace(/\.md$/, ""))
    .sort()
    .reverse();
}
