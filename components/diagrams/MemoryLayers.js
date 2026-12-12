"use client";
// The memory hierarchy (what is injected, read on demand, or searched) and a salience comparison.
import { useState } from "react";
import { L } from "./util";

const LAYERS = [
  { id: "inject", w: 46, c: "var(--c5)", t: { en: "Injected every session", zh: "每次会话都注入" },
    items: { en: ["CLAUDE.md and CLAUDE.local.md from the launch folder and its parents", "Rules in .claude/rules without paths:", "First 200 lines or 25 KB of MEMORY.md (the index)"], zh: ["启动目录及其上级目录中的 CLAUDE.md 和 CLAUDE.local.md", ".claude/rules 中没有 paths: 的规则", "MEMORY.md 的前 200 行或 25 KB（索引）"] },
    note: { en: "Costs tokens on every turn and is trusted by default. Keep it small and true: a wrong note here is carried into every session. Longer instruction files reduce adherence.", zh: "每一轮都要消耗 token，而且默认被信任。保持它短小且正确：这里的一条错误笔记会被带进每一次会话。指令文件越长，遵循度越低。" } },
  { id: "demand", w: 72, c: "var(--c3)", t: { en: "Loaded on demand", zh: "按需加载" },
    items: { en: ["Memory topic files that MEMORY.md points to", "Nested CLAUDE.md when Claude touches that folder", "Rules with paths: when a matching file is read", "@imported files"], zh: ["MEMORY.md 指向的各个主题文件", "Claude 触及子目录时加载该目录的 CLAUDE.md", "读取匹配文件时加载带 paths: 的规则", "通过 @ 导入的文件"] },
    note: { en: "Free until needed. The index above tells Claude what exists and where, so detail can live down here without paying for it every turn.", zh: "用到之前不花钱。上面的索引告诉 Claude 有什么、在哪里，于是细节可以放在这一层，而不必每一轮都付费。" } },
  { id: "search", w: 100, c: "var(--c2)", t: { en: "Searched when relevant", zh: "相关时检索" },
    items: { en: ["Past session transcripts (JSONL on disk)", "The codebase, docs and git history", "Wikis built by dreaming over many sessions"], zh: ["过去会话的记录（磁盘上的 JSONL）", "代码库、文档和 git 历史", "通过多次“做梦”（dreaming）构建的 wiki"] },
    note: { en: "The ground truth. Dreaming checks notes against transcripts to fix them, and promotes the few that deserve to move up the hierarchy.", zh: "这是事实来源。“做梦”会用会话记录核对笔记并修正错误，再把少数值得的笔记提升到更高层。" } },
];

const SAL = [
  { m: "Claude Sonnet 3.7", files: 413, folders: 225, badges: 1, c: "var(--bad)",
    note: { en: "Wrote everything down, including facts readable off the screen every turn (money, map position). The notes went stale constantly; at one point it spent 17 steps reorganizing memory and took no game actions.", zh: "什么都记，连每一轮都能从屏幕上读到的信息（金钱、地图位置）也记。笔记不断过时；有一次它连续 17 步整理记忆，没有任何游戏操作。" } },
  { m: "Claude Fable 5", files: 9, folders: 2, badges: 4, c: "var(--ok)",
    note: { en: "Kept a global.md dashboard (current goal, gym plan, its own memory rules), a locations folder and a gameplay folder of tested strategies. It remembered only what the screen would not tell it.", zh: "保留一个 global.md 仪表盘（当前目标、道馆计划、自己的记忆规则），一个 locations 文件夹和一个记录已验证策略的 gameplay 文件夹。它只记屏幕不会告诉它的东西。" } },
];

export default function MemoryLayers({ lang }) {
  const [sel, setSel] = useState("inject");
  const [m, setM] = useState(0);
  const layer = LAYERS.find((x) => x.id === sel);
  const s = SAL[m];
  return (
    <div className="dg" style={{ "--c": "var(--c5)" }}>
      <div className="dg-head">
        <div>
          <h3>{lang === "zh" ? "记忆的三层结构" : "The memory hierarchy"}</h3>
          <p>{lang === "zh" ? "越往上越贵、越被信任。点击每一层。" : "The higher the layer, the more it costs and the more it is trusted. Click a layer."}</p>
        </div>
      </div>
      <div className="split">
        <div style={{ display: "grid", gap: 8, justifyItems: "center" }}>
          {LAYERS.map((x) => (
            <button key={x.id} onClick={() => setSel(x.id)} className="optbtn" style={{ width: `${x.w}%`, textAlign: "center", padding: "14px 10px", borderColor: sel === x.id ? x.c : undefined, background: sel === x.id ? `color-mix(in srgb, ${x.c} 18%, transparent)` : undefined, color: "var(--text)" }}>
              <b>{L(x.t, lang)}</b>
            </button>
          ))}
        </div>
        <div className="card" style={{ padding: 16 }}>
          <b style={{ color: layer.c }}>{L(layer.t, lang)}</b>
          <ul className="small" style={{ margin: "8px 0", paddingLeft: 18 }}>{layer.items[lang === "zh" ? "zh" : "en"].map((i) => <li key={i}>{i}</li>)}</ul>
          <p className="small muted" style={{ margin: 0 }}>{L(layer.note, lang)}</p>
        </div>
      </div>
      <div style={{ marginTop: 22 }}>
        <div className="row between" style={{ marginBottom: 10 }}>
          <b>{lang === "zh" ? "什么值得记？同一个游戏，约第 10,000 步时" : "What is worth remembering? Same game, about step 10,000"}</b>
          <div className="seg">{SAL.map((x, k) => <button key={x.m} className={m === k ? "on" : ""} onClick={() => setM(k)}>{x.m.replace("Claude ", "")}</button>)}</div>
        </div>
        <div className="grid g3" style={{ gap: 10 }}>
          {[[s.files, { en: "memory files", zh: "个记忆文件" }], [s.folders, { en: "folders", zh: "个文件夹" }], [s.badges, { en: "badges earned", zh: "枚徽章" }]].map(([v, lab], k) => (
            <div key={k} className="stat" style={{ "--c": s.c, padding: 14 }}><b>{v}</b><span>{L(lab, lang)}</span></div>
          ))}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 3, marginTop: 12, maxHeight: 96, overflow: "hidden" }} aria-hidden>
          {Array.from({ length: s.files }, (_, k) => <i key={k} style={{ width: 8, height: 8, borderRadius: 2, background: s.c, opacity: 0.75 }} />)}
        </div>
        <div className="dg-note">{L(s.note, lang)}</div>
      </div>
    </div>
  );
}
