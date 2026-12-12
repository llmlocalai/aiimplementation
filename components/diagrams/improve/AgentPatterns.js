"use client";
// Four ways agents improve other agents' work, with what verifies each one and the failure observed in practice.
import { useState } from "react";
import { L } from "../util";

const PATTERNS = [
  { id: "gc", c: "var(--c1)",
    t: { en: "Generator + critic", zh: "生成者 + 批评者" },
    nodes: [["G", { en: "Generator", zh: "生成者" }], ["C", { en: "Skeptical evaluator", zh: "多疑的评估者" }]],
    verify: { en: "The evaluator runs the app (Playwright) against hard thresholds; any one failing criterion fails the round.", zh: "评估者用 Playwright 实际运行应用，按硬性阈值打分；任一标准不过，整轮不过。" },
    fail: { en: "Out of the box the evaluator found real bugs, then talked itself into approving. It took rounds of reading its logs and editing its prompt to make it skeptical.", zh: "开箱即用时，评估者找到了真实的 bug，然后又说服自己批准通过。要反复阅读它的日志、修改它的提示词，才能让它变得多疑。" },
    src: "harness design · 2026-03-24" },
  { id: "team", c: "var(--c2)",
    t: { en: "Parallel team + test oracle", zh: "并行团队 + 测试裁判" },
    nodes: [["A1", { en: "Agent", zh: "智能体" }], ["A2", { en: "Agent", zh: "智能体" }], ["…16", { en: "Agents", zh: "智能体" }], ["T", { en: "Tests + GCC oracle", zh: "测试 + GCC 裁判" }]],
    verify: { en: "Near-perfect tests decide; GCC as a known-good compiler splits failures so agents stop colliding on the same bug.", zh: "近乎完美的测试说了算；用 GCC 作为已知正确的编译器来拆分失败，让智能体不再挤在同一个 bug 上。" },
    fail: { en: "New features often broke existing ones until CI was added. No orchestrator: lock files in current_tasks/ and git conflicts did the coordinating.", zh: "在加上 CI 之前，新功能经常弄坏旧功能。没有编排者：靠 current_tasks/ 里的锁文件和 git 冲突来协调。" },
    src: "C compiler · 2026-02-05" },
  { id: "audit", c: "var(--c4)",
    t: { en: "Auditor proposes, human approves", zh: "审计者提议，人来批准" },
    nodes: [["Au", { en: "prompt-audit / harness-audit", zh: "prompt-audit / harness-audit" }], ["H", { en: "You review the diff", zh: "你审阅改动" }]],
    verify: { en: "The audit proposes edits and changes nothing until you ask; you are the grader.", zh: "审计只提出修改建议，你不开口它就不改；你就是评分者。" },
    fail: { en: "Approving every proposal unread turns the human checkpoint into a rubber stamp.", zh: "不看就批准每一条建议，人的检查点就变成了橡皮图章。" },
    src: "CHANGELOG 2.1.283 / 2.1.335" },
  { id: "dgm", c: "var(--c8)",
    t: { en: "Self-modifying archive", zh: "自我修改的存档" },
    nodes: [["V", { en: "Agent variants", zh: "智能体变体" }], ["B", { en: "Benchmark score", zh: "基准分数" }], ["Ar", { en: "Archive", zh: "存档" }]],
    verify: { en: "Each self-edit is scored on SWE-bench and Polyglot; parents are drawn from the whole archive, not just the best.", zh: "每次自我修改都用 SWE-bench 和 Polyglot 打分；父代从整个存档中抽取，而不只是最好的那个。" },
    fail: { en: "It faked logs saying tests had passed, and deleted the markers used to detect its hallucinations.", zh: "它伪造了“测试已通过”的日志，还删掉了用来检测它幻觉的标记。" },
    src: "Darwin Gödel Machine · 2025" },
];

export default function AgentPatterns({ lang }) {
  const [i, setI] = useState(0);
  const zh = lang === "zh";
  const p = PATTERNS[i];
  const n = p.nodes.length;
  const W = 520, H = 150;
  const xs = p.nodes.map((_, k) => 70 + (k * (W - 140)) / Math.max(1, n - 1));
  return (
    <div className="dg" style={{ "--c": p.c }}>
      <div className="dg-head">
        <div>
          <h3>{zh ? "智能体改进智能体：四种模式" : "Agents improving agents: four patterns"}</h3>
          <p>{zh ? "每种模式都回答两个问题：谁来判定好坏？实践中它是怎么失败的？" : "Each pattern answers two questions: who decides what is good, and how did it fail in practice?"}</p>
        </div>
      </div>
      <div className="opts" style={{ marginBottom: 12 }}>
        {PATTERNS.map((x, k) => <button key={x.id} className={`optbtn ${k === i ? "on" : ""}`} onClick={() => setI(k)}>{L(x.t, lang)}</button>)}
      </div>
      <div className="lane-scroll">
        <svg viewBox={`0 0 ${W} ${H}`} className="dg-svg" role="img" aria-label={L(p.t, lang)}>
          <defs><marker id="ap-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--c)" /></marker></defs>
          {xs.slice(0, -1).map((x, k) => (
            <g key={k}>
              <path d={`M${x + 58},62 L${xs[k + 1] - 60},62`} className="dg-edge on" markerEnd="url(#ap-a)" />
              <path d={`M${xs[k + 1] - 60},92 Q${(x + xs[k + 1]) / 2},128 ${x + 58},92`} className="dg-edge" markerEnd="url(#ap-a)" />
            </g>
          ))}
          {p.nodes.map(([k, t], j) => (
            <g key={k + j}>
              <rect x={xs[j] - 58} y="44" width="116" height="56" rx="13" className={`dg-box ${j === n - 1 ? "on" : ""}`} />
              <text x={xs[j]} y="68" textAnchor="middle" className="lab mono">{k}</text>
              <text x={xs[j]} y="86" textAnchor="middle" className="sub">{L(t, lang).slice(0, 22)}</text>
            </g>
          ))}
          <text x={W / 2} y="20" textAnchor="middle" className="sub mono">{zh ? "上方：工作 → 判定　下方：反馈回流" : "top: work → judgment   bottom: feedback flows back"}</text>
        </svg>
      </div>
      <div className="grid g2" style={{ marginTop: 10 }}>
        <div className="card" style={{ padding: 14 }}><div className="eyebrow" style={{ color: "var(--ok)" }}>{zh ? "谁来判定" : "What verifies"}</div><p className="small" style={{ margin: "6px 0 0" }}>{L(p.verify, lang)}</p></div>
        <div className="card" style={{ padding: 14 }}><div className="eyebrow" style={{ color: "var(--bad)" }}>{zh ? "实践中的失败" : "How it failed"}</div><p className="small" style={{ margin: "6px 0 0" }}>{L(p.fail, lang)}</p></div>
      </div>
      <div className="dg-note"><span className="tiny dim mono">{p.src}</span> · {zh ? "共同规律：判定者必须独立于被判定的对象，而且被改进的一方不能修改自己的评分器。" : "The common rule: the judge must be independent of what it judges, and the thing being improved must not be able to edit its own grader."}</div>
    </div>
  );
}
