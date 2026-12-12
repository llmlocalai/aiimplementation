"use client";
// Raw notes pile up across sessions; a consolidation ("dreaming") pass merges, corrects and prunes them,
// and only the index is loaded next session (first 200 lines or 25 KB of MEMORY.md).
import { useState } from "react";
import { L } from "../util";

const K = { keep: "var(--ok)", merge: "var(--accent)", fix: "var(--warn)", drop: "var(--bad)" };
const NOTES = [
  { s: 1, act: "keep", t: { en: "ds rejects shallow pages: every concept needs mechanism, failure modes, EN+ZH", zh: "ds 会打回浅薄的页面：每个概念都要讲机制、失败模式，中英文齐全" } },
  { s: 2, act: "merge", t: { en: "Make the content deeper, ds said it was shallow", zh: "内容要更深，ds 说太浅了" } },
  { s: 3, act: "merge", t: { en: "Go in depth, insightful, intuitive (repeated request)", zh: "要有深度、有洞见、直观（反复要求）" } },
  { s: 2, act: "fix", t: { en: "Build command: next build", zh: "构建命令：next build" }, fixed: { en: "Build command: npm run build (export-source, audit, next build)", zh: "构建命令：npm run build（export-source、audit、next build）" } },
  { s: 3, act: "keep", t: { en: "Never push before ds approves the screenshots", zh: "ds 批准截图之前绝不推送" } },
  { s: 3, act: "drop", t: { en: "Dev server was on port 3001 today", zh: "今天开发服务器在 3001 端口" } },
  { s: 4, act: "drop", t: { en: "Fixed a typo in the footer", zh: "修了页脚的一个错字" } },
];

const LEG = [
  ["keep", { en: "kept", zh: "保留" }],
  ["merge", { en: "merged", zh: "合并" }],
  ["fix", { en: "corrected", zh: "更正" }],
  ["drop", { en: "dropped", zh: "删除" }],
];

export default function Dreaming({ lang }) {
  const [dreamt, setDreamt] = useState(false);
  const zh = lang === "zh";
  const after = NOTES.filter((n) => n.act === "keep" || n.act === "fix").length + 1;
  return (
    <div className="dg" style={{ "--c": "var(--c5)" }}>
      <div className="dg-head">
        <div>
          <h3>{zh ? "整理记忆：从一堆笔记到一份索引" : "Consolidation: from a pile of notes to an index"}</h3>
          <p>{zh ? "四次会话写下了七条笔记。整理（Anthropic 称之为 dreaming）会合并重复、更正过时、删掉一次性的内容。下一次会话只加载索引。" : "Four sessions left seven notes. A consolidation pass (Anthropic calls it dreaming) merges duplicates, corrects stale facts and drops one-off details. The next session loads only the index."}</p>
        </div>
        <div className="dg-ctrl">
          <button className="btn sm primary" onClick={() => setDreamt(true)} disabled={dreamt}>{zh ? "运行整理 ☾" : "Run consolidation ☾"}</button>
          <button className="btn sm ghost" onClick={() => setDreamt(false)}>↺</button>
        </div>
      </div>
      <div className="split">
        <div className="notes-list">
          {NOTES.map((n, k) => {
            const gone = dreamt && (n.act === "drop" || n.act === "merge");
            const text = dreamt && n.act === "fix" ? n.fixed : n.t;
            return (
              <div key={k} className={`note-item ${gone ? "gone" : ""}`}>
                <span className="tag2" style={{ background: "var(--surface-2)", color: "var(--text-3)" }}>S{n.s}</span>
                <span style={{ flex: 1 }}>{L(text, lang)}</span>
                {dreamt && <span className="tag2" style={{ color: K[n.act], border: `1px solid ${K[n.act]}` }}>{L(LEG.find(([a]) => a === n.act)[1], lang)}</span>}
              </div>
            );
          })}
          {dreamt && (
            <div className="note-item" style={{ borderColor: "var(--accent)" }}>
              <span className="tag2" style={{ color: "var(--accent)", border: "1px solid var(--accent)" }}>{zh ? "新" : "new"}</span>
              <span>{zh ? "ds 三次要求更深的内容：把“深度标准”合并成一条反馈笔记，并写明原因" : "ds asked for depth three times: merged into one feedback note with the reason"}</span>
            </div>
          )}
        </div>
        <div>
          <div className="card" style={{ padding: 16 }}>
            <div className="eyebrow">MEMORY.md</div>
            <div className="row" style={{ marginTop: 10, alignItems: "baseline" }}>
              <b style={{ fontFamily: "var(--display)", fontSize: "2.2rem", color: "var(--c)" }}>{dreamt ? after : NOTES.length}</b>
              <span className="muted small">{zh ? "条索引行" : "index lines"}</span>
            </div>
            <div className="meter" style={{ marginTop: 10 }}><i style={{ width: `${((dreamt ? after : NOTES.length) / 7) * 60}%`, background: "var(--c)" }} /></div>
            <p className="tiny dim" style={{ marginTop: 8 }}>{zh ? "会话开始时只加载前 200 行或 25KB。在接近上限时，Claude Code 会提醒合并或删除过时条目。" : "Only the first 200 lines or 25 KB load at session start. Near the limit, Claude Code reminds Claude to merge or drop stale entries."}</p>
          </div>
          <div className="legend">{LEG.map(([a, t]) => <span key={a}><i style={{ background: K[a] }} />{L(t, lang)}</span>)}</div>
          <div className="dg-note">
            {dreamt
              ? (zh ? "整理之后：重复的反馈合成一条带“为什么”的笔记，过时的构建命令被更正，端口号和错字这类一次性细节被删除。错误的笔记会被下一次会话当成事实，所以“更正”和“删除”与“新增”同样重要。" : "After the pass: the repeated feedback became one note with its reason, the stale build command was corrected, and one-off details like a port number were dropped. A wrong note is trusted as fact by the next session, so correcting and dropping matter as much as adding.")
              : (zh ? "注意 S2 和 S3 两条说的是同一件事，还有一条构建命令已经过时。不整理的话，索引会越来越长，过时的信息会被当成事实继续传下去。" : "Notice S2 and S3 say the same thing, and one build command is stale. Without a pass, the index grows and stale facts keep getting carried forward as truth.")}
          </div>
        </div>
      </div>
    </div>
  );
}
