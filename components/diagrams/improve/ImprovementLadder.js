"use client";
// The same act → evaluate → reflect → update loop, aimed at five levels. Choosing a level shows
// what the update rewrites, how far it reaches, and what external signal keeps it honest.
import { useState } from "react";
import { L } from "../util";

const STAGES = [
  { en: "Act", zh: "行动" },
  { en: "Evaluate", zh: "评估" },
  { en: "Reflect", zh: "反思" },
  { en: "Update", zh: "更新" },
];

const LEVELS = [
  { k: "L0", c: "var(--c2)", recursive: false,
    t: { en: "The output", zh: "产出本身" },
    what: { en: "This page, this diff, this answer", zh: "这一页、这次改动、这个回答" },
    reach: { en: "One result. The next task starts from zero.", zh: "只影响一个结果。下一个任务从零开始。" },
    signal: { en: "Tests, a build, a screenshot", zh: "测试、构建、截图" },
    ex: { en: "Self-Refine: draft, critique, revise the same draft.", zh: "Self-Refine：写初稿、批评、修改同一份稿子。" } },
  { k: "L1", c: "var(--c4)", recursive: true,
    t: { en: "Instructions and memory", zh: "指令与记忆" },
    what: { en: "CLAUDE.md, rules, MEMORY.md notes", zh: "CLAUDE.md、规则、MEMORY.md 笔记" },
    reach: { en: "Every future session in this repo", zh: "这个仓库之后的每一次会话" },
    signal: { en: "Did the next session behave differently? You read the diff.", zh: "下一次会话的表现是否不同？你审阅改动。" },
    ex: { en: "Reflexion: write a lesson after a failed trial, read it before the next.", zh: "Reflexion：失败后写下教训，下次尝试前先读。" } },
  { k: "L2", c: "var(--c3)", recursive: true,
    t: { en: "Skills and tools", zh: "技能与工具" },
    what: { en: "SKILL.md, scripts, MCP tool descriptions", zh: "SKILL.md、脚本、MCP 工具描述" },
    reach: { en: "Every task that triggers the skill, in every repo", zh: "所有触发这个技能的任务，跨所有仓库" },
    signal: { en: "Skill evals: with vs without, on held-out cases", zh: "技能评测：有无技能对比，在留出用例上" },
    ex: { en: "Voyager: verified code skills go into a library it reuses.", zh: "Voyager：验证通过的代码技能进入可复用的技能库。" } },
  { k: "L3", c: "var(--c6)", recursive: true,
    t: { en: "The harness", zh: "Harness" },
    what: { en: "Hooks, subagents, loop limits, graders, permissions", zh: "钩子、子智能体、循环上限、评分器、权限" },
    reach: { en: "Every run of the agent", zh: "智能体的每一次运行" },
    signal: { en: "A benchmark run before and after; harness-audit", zh: "改前改后各跑一次基准；harness-audit" },
    ex: { en: "Darwin Gödel Machine: an agent edits its own code, scored on SWE-bench.", zh: "Darwin Gödel Machine：智能体改写自己的代码，用 SWE-bench 打分。" } },
  { k: "L4", c: "var(--c8)", recursive: true,
    t: { en: "Model weights", zh: "模型权重" },
    what: { en: "Training. Only the model developer touches this.", zh: "训练。只有模型开发者能动这一层。" },
    reach: { en: "Everyone who uses the model", zh: "所有使用这个模型的人" },
    signal: { en: "Evals, alignment audits, the RSP thresholds", zh: "评测、对齐审计、RSP 阈值" },
    ex: { en: "STaR: keep the reasoning that reached right answers, fine-tune on it, repeat.", zh: "STaR：保留得出正确答案的推理，用它微调，再重复。" } },
];

export default function ImprovementLadder({ lang }) {
  const [lv, setLv] = useState(1);
  const [stage, setStage] = useState(3);
  const cur = LEVELS[lv];
  const zh = lang === "zh";
  const cx = 150, cy = 150, r = 92;
  const pos = STAGES.map((_, k) => {
    const a = (k * 90 - 90) * Math.PI / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
  return (
    <div className="dg" style={{ "--c": cur.c }}>
      <div className="dg-head">
        <div>
          <h3>{zh ? "改进循环：更新的到底是什么？" : "The improvement loop: what does the update rewrite?"}</h3>
          <p>{zh ? "选一个层级。L0 是普通迭代：改的是产出。从 L1 开始是递归：改的是“产出东西的那个过程”，所以下一轮本身就变了。" : "Pick a level. L0 is plain iteration: it fixes the output. From L1 up it is recursive: it rewrites the process that makes outputs, so the next lap itself is different."}</p>
        </div>
      </div>
      <div className="split">
        <div>
          <svg viewBox="0 0 300 300" className="dg-svg" style={{ maxWidth: 360, margin: "0 auto" }} role="img" aria-label={zh ? "行动、评估、反思、更新的循环" : "Act, evaluate, reflect, update loop"}>
            <defs><marker id="il-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--c)" /></marker></defs>
            <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--border-strong)" strokeDasharray="3 6" />
            {pos.map(([x, y], k) => (
              <g key={k} onClick={() => setStage(k)} style={{ cursor: "pointer" }}>
                <rect x={x - 44} y={y - 17} width="88" height="34" rx="11" className={`dg-box ${stage === k ? "on" : ""}`} />
                <text x={x} y={y + 5} textAnchor="middle" className="lab">{L(STAGES[k], lang)}</text>
              </g>
            ))}
            <circle cx={cx} cy={cy} r="40" className="dg-box on" />
            <text x={cx} y={cy - 3} textAnchor="middle" className="lab" style={{ fill: "var(--c)" }}>{cur.k}</text>
            <text x={cx} y={cy + 13} textAnchor="middle" className="sub">{cur.recursive ? (zh ? "递归" : "recursive") : (zh ? "迭代" : "iteration")}</text>
            <path d={`M${pos[3][0] + 18},${pos[3][1] + 10} Q${cx - 60},${cy + 10} ${cx - 42},${cy + 6}`} className="dg-edge on" markerEnd="url(#il-a)" />
          </svg>
          <div className="dg-note">
            {stage === 0 && (zh ? "行动：在真实环境里做事（改代码、写页面）。" :"Act: do the work in the real environment (edit code, write a page).")}
            {stage === 1 && (zh ? "评估：来自外部的信号：测试、评分器、人的判断。没有它，下面的反思只是在换个说法。" : "Evaluate: a signal from outside the model: tests, a grader, a person. Without it, the reflection below is just rephrasing.")}
            {stage === 2 && (zh ? "反思：把信号变成一句可复用的教训：哪里错了、为什么、下次怎么做。" : "Reflect: turn the signal into a reusable lesson: what went wrong, why, what to do next time.")}
            {stage === 3 && (zh ? `更新：把教训写进 ${L(cur.what, lang)}。这一步写到哪一层，决定了它是迭代还是递归。` : `Update: write the lesson into ${L(cur.what, lang)}. Where this step writes decides whether it is iteration or recursion.`)}
          </div>
        </div>
        <div className="ladder">
          {LEVELS.map((l, k) => (
            <button key={l.k} className={k === lv ? "on" : ""} style={{ "--c": l.c }} onClick={() => setLv(k)}>
              <span className="lv">{l.k}</span>
              <span><b>{L(l.t, lang)}</b><small>{L(l.what, lang)}</small></span>
              <span className="chip">{l.recursive ? (zh ? "递归" : "recursive") : (zh ? "迭代" : "iteration")}</span>
            </button>
          ))}
          <div className="card" style={{ padding: 14 }}>
            <div className="small"><b>{zh ? "影响范围：" : "Reach: "}</b>{L(cur.reach, lang)}</div>
            <div className="small" style={{ marginTop: 6 }}><b>{zh ? "外部信号：" : "External signal: "}</b>{L(cur.signal, lang)}</div>
            <div className="small muted" style={{ marginTop: 6 }}>{L(cur.ex, lang)}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
