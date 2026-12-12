"use client";
// Progressive disclosure: what a skill library costs when loaded upfront versus on demand.
import { useState } from "react";
import { L, T, fmt } from "./util";

const SKILLS = [
  { id: "verify", desc: { en: "Boot the app, drive it in a browser, screenshot each step", zh: "启动应用，用浏览器操作并逐步截图" }, d: 40, body: 900,
    files: [["scripts/e2e.mjs", 0, { en: "runs, never read", zh: "直接运行，不读入" }], ["references/flows.md", 1400, { en: "read when a flow fails", zh: "流程失败时才读" }]] },
  { id: "billing-lib", desc: { en: "Internal billing library: edge cases and gotchas", zh: "内部计费库：边界情况与坑" }, d: 35, body: 1200,
    files: [["references/api.md", 3800, { en: "full signatures", zh: "完整函数签名" }], ["gotchas.md", 600, { en: "highest-signal part", zh: "信号最强的部分" }]] },
  { id: "deploy-web", desc: { en: "Build, smoke test, staged rollout, auto-rollback", zh: "构建、冒烟测试、分阶段发布、自动回滚" }, d: 30, body: 1500,
    files: [["scripts/rollout.sh", 0, { en: "runs, never read", zh: "直接运行，不读入" }]] },
  { id: "standup-post", desc: { en: "Turn yesterday's PRs and tickets into a standup", zh: "把昨天的 PR 和工单整理成站会汇报" }, d: 30, body: 700, files: [] },
];
const OTHERS = 20; // twenty more skills of average size
const AVG = { d: 35, body: 1100, files: 2200 };

export default function Disclosure({ lang }) {
  const [mode, setMode] = useState("demand");
  const [open, setOpen] = useState({});
  const [read, setRead] = useState({});
  const descs = SKILLS.reduce((a, s) => a + s.d, 0) + OTHERS * AVG.d;
  const upfront = descs + SKILLS.reduce((a, s) => a + s.body + s.files.reduce((x, f) => x + f[1], 0), 0) + OTHERS * (AVG.body + AVG.files);
  const demand = descs + SKILLS.reduce((a, s) => a + (open[s.id] ? s.body : 0) + s.files.reduce((x, f) => x + (read[`${s.id}/${f[0]}`] ? f[1] : 0), 0), 0);
  const cost = mode === "upfront" ? upfront : demand;
  const toggle = (id) => setOpen((o) => ({ ...o, [id]: !o[id] }));
  const readFile = (key) => setRead((r) => ({ ...r, [key]: !r[key] }));
  return (
    <div className="dg" style={{ "--c": "var(--c4)" }}>
      <div className="dg-head">
        <div>
          <h3>{lang === "zh" ? "24 个技能，要加载多少？" : "24 skills: how much gets loaded?"}</h3>
          <p>{lang === "zh" ? "点击技能来“调用”它，点击文件来“读取”它。对比全部预先加载。" : "Click a skill to invoke it, click a file to read it. Compare with loading everything upfront."}</p>
        </div>
        <div className="seg">
          <button className={mode === "demand" ? "on" : ""} onClick={() => setMode("demand")}>{lang === "zh" ? "按需" : "On demand"}</button>
          <button className={mode === "upfront" ? "on" : ""} onClick={() => setMode("upfront")}>{lang === "zh" ? "全部预载" : "All upfront"}</button>
        </div>
      </div>
      <div className="bars" style={{ marginBottom: 16 }}>
        {[["upfront", upfront, "var(--bad)", { en: "Everything upfront", zh: "全部预载" }], ["demand", demand, "var(--c4)", { en: "Progressive disclosure", zh: "渐进式披露" }]].map(([k, v, c, lab]) => (
          <div key={k} className="bar-row" style={{ "--c": c, opacity: mode === k ? 1 : 0.55 }}>
            <span>{L(lab, lang)}</span>
            <span className="track"><i style={{ width: `${Math.max(1.5, (v / upfront) * 100)}%` }} /></span>
            <span className="v">{fmt(v)}</span>
          </div>
        ))}
      </div>
      <div className="grid g2" style={{ gap: 10 }}>
        {SKILLS.map((s) => {
          const on = mode === "upfront" || open[s.id];
          return (
            <div key={s.id} className="card" style={{ padding: 14, borderColor: on ? "color-mix(in srgb, var(--c4) 55%, var(--border))" : undefined }}>
              <button className="optbtn" style={{ width: "100%", border: 0, background: "transparent", padding: 0 }} onClick={() => mode === "demand" && toggle(s.id)}>
                <div className="row between"><b className="mono" style={{ color: "var(--text)" }}>{s.id}</b><span className="tiny mono dim">L1 · {s.d} tok</span></div>
                <div className="small muted" style={{ marginTop: 4 }}>{L(s.desc, lang)}</div>
              </button>
              {on && (
                <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px dashed var(--border-strong)" }}>
                  <div className="row between tiny mono"><span>SKILL.md</span><span className="dim">L2 · {fmt(s.body)} tok</span></div>
                  {s.files.map(([f, tok, why]) => {
                    const key = `${s.id}/${f}`; const loaded = mode === "upfront" || read[key];
                    return (
                      <button key={f} className={`optbtn ${loaded && tok ? "on" : ""}`} style={{ width: "100%", marginTop: 6, display: "flex", justifyContent: "space-between", gap: 8 }} onClick={() => mode === "demand" && readFile(key)}>
                        <span className="mono tiny">{f}</span>
                        <span className="tiny dim">L3 · {tok ? `${fmt(tok)} tok` : L(why, lang)}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="dg-note">
        <b>{lang === "zh" ? `当前加载 ${fmt(cost)} token。` : `${fmt(cost)} tokens loaded.`}</b>{" "}
        {lang === "zh"
          ? "第 1 层（名称+描述）始终在上下文里，告诉 Claude 有哪些技能可用；第 2 层（SKILL.md）在调用时进入；第 3 层的文件只在读取时才进入，脚本则直接运行、只有输出进入上下文。另外还有 20 个技能只占描述。"
          : "Level 1 (name and description) is always in context so Claude knows what exists. Level 2 (SKILL.md) enters when invoked. Level 3 files enter only when read; scripts run and only their output enters. The other 20 skills cost their descriptions only."}{" "}
        <span className="dim">{L(T.illustrative, lang)}</span>
      </div>
    </div>
  );
}
