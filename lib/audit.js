// Reads the site's self-audit log (content/self-audit/audits.json), newest first.
import fs from "node:fs";
import path from "node:path";

const FILE = path.join(process.cwd(), "content", "self-audit", "audits.json");

export function listAudits() {
  if (!fs.existsSync(FILE)) return [];
  try {
    const { entries } = JSON.parse(fs.readFileSync(FILE, "utf8"));
    return [...entries].sort((a, b) => b.version - a.version);
  } catch (error) {
    throw new Error(`content/self-audit/audits.json is not valid JSON: ${error.message}`);
  }
}

export function auditMeta() {
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf8")).criteria ?? [];
  } catch {
    return [];
  }
}
