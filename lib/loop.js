// Loads the concept pages of "The agent loop" from content/loop/*.json and renders their Markdown.
import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";

const DIR = path.join(process.cwd(), "content", "loop");

function readConcept(file) {
  try {
    return JSON.parse(fs.readFileSync(path.join(DIR, file), "utf8"));
  } catch (error) {
    throw new Error(`content/loop/${file} is not valid JSON: ${error.message}`);
  }
}

export function listConcepts() {
  if (!fs.existsSync(DIR)) return [];
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".json"))
    .map(readConcept)
    .sort((a, b) => a.order - b.order);
}

export function getConcept(id) {
  return listConcepts().find((c) => c.id === id) ?? null;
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
