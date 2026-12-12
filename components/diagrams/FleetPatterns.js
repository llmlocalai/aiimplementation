"use client";
// Context isolation and the six workflow patterns, each drawn as a small graph.
import { useState } from "react";
import { L } from "./util";

const N = (x, y, t, kind = "a") => ({ x, y, t, kind });

const PATTERNS = [
  { id: "fan", t: { en: "Fan-out and synthesize", zh: "扇出与汇总" },
    nodes: [N(60, 110, "lead", "m"), N(220, 40, "A"), N(220, 90, "B"), N(220, 140, "C"), N(220, 190, "D"), N(380, 110, "merge", "m")],
    edges: [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [2, 5], [3, 5], [4, 5]],
    when: { en: "Many independent pieces that each need a clean context: 50 files to audit, 80 resumes, one subagent per factual claim. The synthesize step waits for all, then merges structured outputs.", zh: "很多相互独立、各自需要干净上下文的部分：审计 50 个文件、80 份简历、每条事实断言一个子智能体。汇总步骤等待全部完成，再合并结构化输出。" } },
  { id: "adv", t: { en: "Adversarial verification", zh: "对抗式验证" },
    nodes: [N(70, 70, "worker"), N(70, 160, "worker"), N(240, 70, "critic", "v"), N(240, 160, "critic", "v"), N(400, 115, "verdict", "m")],
    edges: [[0, 2], [1, 3], [2, 4], [3, 4]],
    when: { en: "Counters self-preferential bias: a model judging its own output tends to approve it. A separate agent with its own context checks each result against a rubric.", zh: "对抗自我偏好偏差：模型评判自己的产出时倾向于认可它。由另一个拥有独立上下文的智能体按评分标准检查每个结果。" } },
  { id: "loop", t: { en: "Loop until done", zh: "循环直到完成" },
    nodes: [N(70, 115, "spawn", "m"), N(220, 115, "agent"), N(380, 115, "new findings?", "v")],
    edges: [[0, 1], [1, 2], [2, 0]],
    when: { en: "Unknown amount of work: keep spawning until a stop condition holds (no new findings, no errors in the logs). Counters agentic laziness, where a long single run declares done at 35 of 50 items.", zh: "工作量未知：持续派生，直到满足停止条件（没有新发现、日志里没有错误）。用来对抗“智能体偷懒”：单次长时间运行在 50 项中只做了 35 项就宣布完成。" } },
  { id: "tour", t: { en: "Tournament", zh: "锦标赛" },
    nodes: [N(60, 40, "try 1"), N(60, 95, "try 2"), N(60, 150, "try 3"), N(60, 205, "try 4"), N(220, 68, "judge", "v"), N(220, 178, "judge", "v"), N(380, 123, "winner", "m")],
    edges: [[0, 4], [1, 4], [2, 5], [3, 5], [4, 6], [5, 6]],
    when: { en: "Instead of dividing the work, agents compete on it with different approaches, and pairwise judges pick the winner. Good for names, designs and competing hypotheses about a flaky test.", zh: "不是分工，而是让多个智能体用不同方法竞争同一任务，再由两两对比的评审选出胜者。适合起名、设计方案，以及关于偶发测试失败的多种假设。" } },
  { id: "class", t: { en: "Classify and act", zh: "分类再行动" },
    nodes: [N(60, 115, "classify", "v"), N(230, 50, "bug fix"), N(230, 115, "docs"), N(230, 180, "question"), N(390, 115, "result", "m")],
    edges: [[0, 1], [0, 2], [0, 3], [1, 4], [2, 4], [3, 4]],
    when: { en: "A classifier routes each item to the right agent, model or tool set. Cheap items can go to a cheaper model.", zh: "先由分类器把每项任务路由到合适的智能体、模型或工具组合。简单的项目可以交给更便宜的模型。" } },
  { id: "gen", t: { en: "Generate and filter", zh: "生成再筛选" },
    nodes: [N(60, 115, "generate", "m"), N(210, 40, "idea"), N(210, 90, "idea"), N(210, 140, "idea"), N(210, 190, "idea"), N(390, 115, "filter + dedupe", "v")],
    edges: [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [2, 5], [3, 5], [4, 5]],
    when: { en: "Produce many candidates, then keep only those that pass a rubric or a test, without duplicates.", zh: "先产生大量候选，再只保留通过评分标准或测试、且不重复的那些。" } },
];

const KC = { a: "var(--c6)", m: "var(--brand)", v: "var(--c2)" };

function Graph({ p }) {
  return (
    <svg viewBox="0 0 450 240" className="dg-svg" role="img" aria-label={p.id}>
      {p.edges.map(([a, b], k) => {
        const A = p.nodes[a]; const B = p.nodes[b];
        const back = B.x < A.x;
        const d = back ? `M${A.x},${A.y + 18} C${A.x},${A.y + 90} ${B.x},${B.y + 90} ${B.x},${B.y + 18}` : `M${A.x + 40},${A.y} L${B.x - 40},${B.y}`;
        return <path key={k} d={d} className="dg-edge on" />;
      })}
      {p.nodes.map((n, k) => (
        <g key={k}>
          <rect x={n.x - 40} y={n.y - 16} width="80" height="32" rx="9" className="dg-box" style={{ stroke: KC[n.kind] }} />
          <text x={n.x} y={n.y + 4} textAnchor="middle" className="sub mono" style={{ fill: "var(--text)" }}>{n.t}</text>
        </g>
      ))}
    </svg>
  );
}

export default function FleetPatterns({ lang }) {
  const [sel, setSel] = useState(0);
  const p = PATTERNS[sel];
  return (
    <div className="dg" style={{ "--c": "var(--c6)" }}>
      <div className="dg-head">
        <div>
          <h3>{lang === "zh" ? "先看隔离，再看编排模式" : "Isolation first, then patterns"}</h3>
          <p>{lang === "zh" ? "子智能体的价值来自独立的上下文窗口：噪声留在它那里，只有摘要回来。" : "A subagent's value is its own context window: the noise stays there, only a summary comes back."}</p>
        </div>
      </div>
      <div className="grid g2" style={{ gap: 12, marginBottom: 18 }}>
        <div className="card" style={{ padding: 14 }}>
          <div className="tiny mono dim" style={{ marginBottom: 6 }}>{lang === "zh" ? "主智能体的窗口" : "Main agent's window"}</div>
          <div className="meter"><i style={{ width: "34%", background: "var(--brand)" }} /><i style={{ width: "2%", background: "var(--c4)" }} /></div>
          <div className="tiny muted" style={{ marginTop: 6 }}>{lang === "zh" ? "任务 + 计划 + 420 token 摘要" : "task + plan + a 420-token summary"}</div>
        </div>
        <div className="card" style={{ padding: 14 }}>
          <div className="tiny mono dim" style={{ marginBottom: 6 }}>{lang === "zh" ? "子智能体的窗口（结束后丢弃）" : "Subagent's window (discarded after)"}</div>
          <div className="meter"><i style={{ width: "78%", background: "repeating-linear-gradient(45deg, var(--c4), var(--c4) 6px, transparent 6px, transparent 10px)" }} /></div>
          <div className="tiny muted" style={{ marginTop: 6 }}>{lang === "zh" ? "9,890 token 的搜索、读文件、死胡同" : "9,890 tokens of searches, file reads, dead ends"}</div>
        </div>
      </div>
      <div className="opts" style={{ marginBottom: 10 }}>
        {PATTERNS.map((x, k) => <button key={x.id} className={`optbtn ${k === sel ? "on" : ""}`} onClick={() => setSel(k)}>{L(x.t, lang)}</button>)}
      </div>
      <div className="split">
        <Graph p={p} />
        <div className="dg-note" style={{ marginTop: 0 }}><b>{L(p.t, lang)}.</b> {L(p.when, lang)}</div>
      </div>
      <div className="legend">
        <span><i style={{ background: KC.m }} />{lang === "zh" ? "协调/汇总" : "coordinate / merge"}</span>
        <span><i style={{ background: KC.a }} />{lang === "zh" ? "工作智能体" : "worker"}</span>
        <span><i style={{ background: KC.v }} />{lang === "zh" ? "评审/路由" : "judge / router"}</span>
      </div>
    </div>
  );
}
