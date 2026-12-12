// Structural self-audit of the site's concept content. Runs in every build (npm run build).
//   node scripts/self-audit.mjs            check; exit 1 on errors, print warnings
//   node scripts/self-audit.mjs --metrics  also print the metrics a self-audit entry records
//   node scripts/self-audit.mjs --append   append a draft entry to content/self-audit/audits.json
// The judgment half of the audit (what was weak, what changed, what is next) is written by the builder,
// following scripts/self-audit.md. This script only checks what a script can check.
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const SECTIONS = ["loop", "improve"];
const AUDIT = path.join(root, "content", "self-audit", "audits.json");
const STALE_DAYS = 45;
const MIN_SOURCES = 6;
const BI = ["title", "hook", "plain", "inside", "why", "rule", "trap", "analogy", "analogyBreaks"];
const errors = [];
const warns = [];
const err = (f, m) => errors.push(`${f}: ${m}`);
const warn = (f, m) => warns.push(`${f}: ${m}`);
const hasZh = (s) => /[一-鿿]/.test(s);
const today = new Date().toISOString().slice(0, 10);
const days = (d) => Math.round((Date.parse(today) - Date.parse(d)) / 86400000);

function bilingual(f, where, o) {
  if (!o || typeof o.en !== "string" || typeof o.zh !== "string" || !o.en.trim() || !o.zh.trim()) return err(f, `${where} is not a bilingual {en, zh}`);
  if (!hasZh(o.zh)) err(f, `${where}.zh has no Chinese text`);
  // Chinese runs about 0.3 to 0.6 characters per English character; far below that means a summary, not a translation.
  if (o.en.length > 200 && o.zh.length / o.en.length < 0.22) warn(f, `${where}: zh looks shortened (${o.zh.length} vs ${o.en.length} chars)`);
}

function diagramIds(section) {
  const file = section === "loop" ? "components/diagrams/index.js" : `components/diagrams/${section}/index.js`;
  try {
    return new Set([...fs.readFileSync(path.join(root, file), "utf8").matchAll(/^\s+"?([a-z-]+)"?:\s/gm)].map((m) => m[1]));
  } catch {
    return new Set();
  }
}

function checkSection(section) {
  const dir = path.join(root, "content", section);
  if (!fs.existsSync(dir)) return [];
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));
  const concepts = [];
  for (const name of files) {
    const f = `content/${section}/${name}`;
    let c;
    try {
      c = JSON.parse(fs.readFileSync(path.join(dir, name), "utf8"));
    } catch (e) {
      err(f, `invalid JSON: ${e.message}`);
      continue;
    }
    concepts.push(c);
    if (`${c.id}.json` !== name) err(f, `id "${c.id}" does not match the file name`);
    BI.forEach((k) => bilingual(f, k, c[k]));
    if (!Array.isArray(c.numbers) || c.numbers.length < 3) err(f, "needs at least 3 numbers");
    c.numbers?.forEach((n, i) => { bilingual(f, `numbers[${i}].label`, n.label); if (!n.src && !n.own) warn(f, `numbers[${i}] has no src and is not marked own`); });
    if (!Array.isArray(c.timeline) || c.timeline.length < 5) err(f, "needs at least 5 timeline entries");
    c.timeline?.forEach((e, i) => { if (!/^\d{4}(-\d{2}(-\d{2})?)?$/.test(e.date ?? "")) err(f, `timeline[${i}] has a bad date`); if (!e.en || !e.zh) err(f, `timeline[${i}] needs en and zh`); });
    const dates = (c.timeline ?? []).map((e) => e.date);
    if (dates.join() !== [...dates].sort().join()) warn(f, "timeline is not oldest first");
    if (!Array.isArray(c.doNow) || c.doNow.length < 3) err(f, "needs at least 3 doNow steps");
    c.doNow?.forEach((d, i) => { bilingual(f, `doNow[${i}].title`, d.title); bilingual(f, `doNow[${i}].body`, d.body); });
    if (!c.yours?.en || !c.yours?.zh) err(f, "yours needs en and zh");
    if (!Array.isArray(c.check) || c.check.length < 3) err(f, "needs at least 3 check questions");
    c.check?.forEach((q, i) => { bilingual(f, `check[${i}].q`, q.q); bilingual(f, `check[${i}].a`, q.a); });
    if (!Array.isArray(c.sources) || c.sources.length < MIN_SOURCES) err(f, `needs at least ${MIN_SOURCES} sources`);
    c.sources?.forEach((s, i) => { if (!/^https:\/\//.test(s.u ?? "")) err(f, `sources[${i}] needs an https URL`); });
    if (!c.lastChecked) err(f, "lastChecked is missing");
    else if (days(c.lastChecked) > STALE_DAYS) warn(f, `lastChecked ${c.lastChecked} is ${days(c.lastChecked)} days old: recheck the facts`);
  }
  const ids = new Set(concepts.map((c) => c.id));
  const dg = diagramIds(section);
  for (const c of concepts) {
    c.related?.forEach((r) => { if (!ids.has(r)) err(`content/${section}/${c.id}.json`, `related id "${r}" does not exist`); });
    if (!dg.has(c.id)) warn(`content/${section}/${c.id}.json`, "has no interactive diagram");
  }
  const orders = concepts.map((c) => c.order).sort((a, b) => a - b);
  if (orders.some((o, i) => o !== i + 1)) err(`content/${section}`, `orders must run 1..${concepts.length}, got ${orders.join(",")}`);
  return concepts;
}

function metricsOf(all) {
  const m = {};
  for (const [section, cs] of Object.entries(all)) {
    const en = cs.reduce((n, c) => n + BI.reduce((k, f) => k + (c[f]?.en?.length ?? 0), 0), 0);
    const zh = cs.reduce((n, c) => n + BI.reduce((k, f) => k + (c[f]?.zh?.length ?? 0), 0), 0);
    m[section] = {
      concepts: cs.length,
      enChars: en,
      zhChars: zh,
      sources: cs.reduce((n, c) => n + (c.sources?.length ?? 0), 0),
      timeline: cs.reduce((n, c) => n + (c.timeline?.length ?? 0), 0),
      diagrams: [...diagramIds(section)].filter((id) => cs.some((c) => c.id === id)).length,
    };
  }
  return m;
}


// Lecture lessons (content/lecture): every layer docs/ask.md asks for, in both languages.
const LBI = ["title", "hook", "see", "inside", "why", "rule", "trap", "analogy", "analogyBreaks", "experts", "apply"];
function lessonKinds() {
  const read = (p) => { try { return fs.readFileSync(path.join(root, p), "utf8"); } catch { return ""; } };
  const widgets = new Set([...read("components/lecture/widgets.js").matchAll(/^\s+"?([a-z-]+)"?:\s/gm)].map((m) => m[1]));
  const breaks = new Set([...read("components/lecture/BreakDemo.js").matchAll(/^  "?([a-z-]+)"?: \{$/gm)].map((m) => m[1]));
  return { widgets, breaks };
}
function checkLecture() {
  const dir = path.join(root, "content", "lecture");
  if (!fs.existsSync(dir)) return [];
  const { widgets, breaks } = lessonKinds();
  const lessons = [];
  for (const name of fs.readdirSync(dir).filter((x) => x.endsWith(".json"))) {
    const f = `content/lecture/${name}`;
    let l;
    try { l = JSON.parse(fs.readFileSync(path.join(dir, name), "utf8")); } catch (e) { err(f, `invalid JSON: ${e.message}`); continue; }
    lessons.push(l);
    if (`${l.id}.json` !== name) err(f, "id does not match the file name");
    if (!["harness", "frontier"].includes(l.track)) err(f, `unknown track "${l.track}"`);
    LBI.forEach((k) => bilingual(f, k, l[k]));
    if (l.credit) bilingual(f, "credit", l.credit);
    if (!Array.isArray(l.narration) || l.narration.length < 6) err(f, "needs at least 6 narration beats");
    l.narration?.forEach((b, i) => bilingual(f, `narration[${i}]`, b));
    if ((l.code?.lines?.length ?? 0) < 15) err(f, "code needs at least 15 annotated lines");
    l.code?.lines?.forEach((ln, i) => { if (ln.n) bilingual(f, `code.lines[${i}].n`, ln.n); });
    if ((l.check?.length ?? 0) < 4) err(f, "needs at least 4 check questions");
    l.check?.forEach((q, i) => { bilingual(f, `check[${i}].q`, q.q); bilingual(f, `check[${i}].a`, q.a); });
    if ((l.sources?.length ?? 0) < 4) err(f, "needs at least 4 sources");
    l.sources?.forEach((x) => { if (!/^https?:\/\//.test(x.u ?? "")) err(f, `source is not a web link: ${x.u}`); else if (!x.u.startsWith("https")) warn(f, `source is not https: ${x.u}`); });
    (l.widgets ?? []).forEach((w) => { if (!widgets.has(w)) err(f, `widget "${w}" does not exist`); });
    if (l.track === "harness") {
      if (!breaks.has(l.breaks)) err(f, `break demo "${l.breaks}" does not exist`);
      if (!(l.stage >= 0 && l.stage <= 8)) err(f, "harness lessons need a stage 0..8");
      if ((l.decisions?.length ?? 0) < 2) err(f, "harness lessons need at least 2 design decisions");
    }
    if (days(l.lastChecked) > STALE_DAYS) warn(f, `last checked ${l.lastChecked}, more than ${STALE_DAYS} days ago`);
  }
  for (const track of ["harness", "frontier"]) {
    const orders = lessons.filter((l) => l.track === track).map((l) => l.order).sort((a, b) => a - b);
    orders.forEach((o, i) => { if (o !== i + 1) err(`content/lecture (${track})`, `orders should run 1..${orders.length}, found ${orders.join(",")}`); });
  }
  const ids = new Set(lessons.map((l) => l.id));
  lessons.forEach((l) => (l.related ?? []).forEach((r) => { if (!ids.has(r)) err(`content/lecture/${l.id}.json`, `related "${r}" does not exist`); }));
  const ask = (() => { try { return fs.readFileSync(path.join(root, "docs", "ask.md"), "utf8"); } catch { return ""; } })();
  if (!ask.includes("## English") || !ask.includes("## 中文")) err("docs/ask.md", "the living ask must exist in English and Chinese");
  return lessons;
}

const all = Object.fromEntries(SECTIONS.map((s) => [s, checkSection(s)]));
const metrics = metricsOf(all);
const lessons = checkLecture();
metrics.lecture = {
  lessons: lessons.length,
  enChars: lessons.reduce((n, l) => n + LBI.reduce((k, f) => k + (l[f]?.en?.length ?? 0), 0), 0),
  zhChars: lessons.reduce((n, l) => n + LBI.reduce((k, f) => k + (l[f]?.zh?.length ?? 0), 0), 0),
  sources: lessons.reduce((n, l) => n + (l.sources?.length ?? 0), 0),
  widgets: lessons.reduce((n, l) => n + (l.widgets?.length ?? 0) + (l.breaks ? 1 : 0) + 1, 0),
};

let log = null;
try {
  log = JSON.parse(fs.readFileSync(AUDIT, "utf8"));
  if (!Array.isArray(log.entries) || !Array.isArray(log.criteria)) err("content/self-audit/audits.json", "needs entries[] and criteria[]");
  log.entries?.forEach((e) => {
    ["weak", "changed", "next"].forEach((k) => { if (!e[k]?.length) warn("content/self-audit/audits.json", `v${e.version} has no "${k}" yet`); });
  });
} catch (e) {
  err("content/self-audit/audits.json", `missing or invalid: ${e.message}`);
}

if (process.argv.includes("--append") && log) {
  const version = Math.max(0, ...log.entries.map((e) => e.version)) + 1;
  log.entries.push({ version, date: today, commit: null, title: { en: "", zh: "" }, weak: [], changed: [], next: [], scores: {}, metrics });
  fs.writeFileSync(AUDIT, `${JSON.stringify(log, null, 2)}\n`);
  console.log(`self-audit: appended draft v${version}. Fill in title, weak, changed, next and scores (see scripts/self-audit.md).`);
}

if (process.argv.includes("--metrics")) console.log(JSON.stringify(metrics, null, 2));
warns.forEach((w) => console.warn(`warn  ${w}`));
errors.forEach((e) => console.error(`error ${e}`));
const n = SECTIONS.reduce((k, s) => k + metrics[s].concepts, 0);
console.log(`self-audit: ${n} concepts in ${SECTIONS.length} sections, ${lessons.length} lessons, ${errors.length} errors, ${warns.length} warnings`);
process.exit(errors.length ? 1 : 0);
