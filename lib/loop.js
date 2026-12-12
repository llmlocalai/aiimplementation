// Loads the concept pages of a section (content/<section>/*.json) and renders their Markdown.
// Sections: "loop" (The agent loop) and "improve" (Recursive self-improvement).
import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";

export const SECTIONS = ["loop", "improve"];

const dirOf = (section) => {
  if (!SECTIONS.includes(section)) throw new Error(`Unknown section "${section}"`);
  return path.join(process.cwd(), "content", section);
};

function readConcept(section, file) {
  try {
    return JSON.parse(fs.readFileSync(path.join(dirOf(section), file), "utf8"));
  } catch (error) {
    throw new Error(`content/${section}/${file} is not valid JSON: ${error.message}`);
  }
}

export function listConcepts(section = "loop") {
  const dir = dirOf(section);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => readConcept(section, f))
    .sort((a, b) => a.order - b.order);
}

export function getConcept(id, section = "loop") {
  return listConcepts(section).find((c) => c.id === id) ?? null;
}

// Picks the language of a bilingual field, falling back to English.
export function pick(field, lang) {
  if (!field) return "";
  if (typeof field === "string") return field;
  return field[lang] ?? field.en ?? "";
}

// Markdown to HTML. Links open in a new tab; the content is our own, written in this repo.
export function md(text) {
  const html = marked.parse(text || "", { gfm: true, breaks: false });
  return html.replace(/<a href="(https?:[^"]+)"/g, '<a href="$1" target="_blank" rel="noreferrer"');
}

export function mdInline(text) {
  return marked.parseInline(text || "", { gfm: true });
}

export const colorOf = (order) => `c${((order - 1) % 8) + 1}`;
