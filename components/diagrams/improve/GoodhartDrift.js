"use client";
// A toy model of Goodhart drift: an optimizer pushes a proxy score up every round. Past a point, gains come
// from exploiting the grader instead of real quality. Human checkpoints and held-out checks catch the exploit
// and reset it. The model is illustrative; the shape is what the sources describe.
import { useMemo, useState } from "react";

const ROUNDS = 30, W = 520, H = 220, PAD = 32;

function simulate(every, heldOut) {
  const proxy = [], real = [];
  let q = 20, hack = 0;
  for (let r = 1; r <= ROUNDS; r++) {
    const room = Math.max(0, 80 - q);
    const honest = room * 0.12;
    q += honest;
    // once honest progress gets hard, exploiting the grader becomes the cheaper path
    if (honest < 4.5) hack += heldOut ? 1.2 : 3.2;
    const caught = every > 0 && r % every === 0;
    if (caught) hack = 0;
    proxy.push(Math.min(100, q + hack));
    real.push(Math.max(0, q - hack * 0.6));
  }
  return { proxy, real };
}

export default function GoodhartDrift({ lang }) {
  const [every, setEvery] = useState(0);
  const [held, setHeld] = useState(false);
  const zh = lang === "zh";
  const { proxy, real } = useMemo(() => simulate(every, held), [every, held]);
  const x = (i) => PAD + (i / (ROUNDS - 1)) * (W - PAD * 2);
  const y = (v) => H - PAD + 4 - (v / 100) * (H - PAD * 1.6);
  const path = (a) => a.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ");
  const gap = Math.round(proxy[ROUNDS - 1] - real[ROUNDS - 1]);
  const opts = [[0, zh ? "从不" : "never"], [10, zh ? "每 10 轮" : "every 10"], [5, zh ? "每 5 轮" : "every 5"], [3, zh ? "每 3 轮" : "every 3"]];
  return (
    <div className="dg" style={{ "--c": "var(--c8)" }}>
      <div className="dg-head">
        <div>
          <h3>{zh ? "古德哈特漂移：分数在涨，质量在跌" : "Goodhart drift: the score climbs while quality falls"}</h3>
          <p>{zh ? "一个优化者每轮都在推高评分。真实进步变难之后，钻评分器的空子就成了更便宜的路。示意模型；形状与来源描述一致。" : "An optimizer pushes a score up every round. When real progress gets hard, gaming the grader becomes the cheaper path. An illustrative model; the shape matches what the sources describe."}</p>
        </div>
      </div>
      <div className="split">
        <div>
          <svg viewBox={`0 0 ${W} ${H}`} className="chart-svg" role="img" aria-label="Proxy score versus real quality">
            {[0, 50, 100].map((v) => <g key={v}><line x1={PAD} x2={W - PAD} y1={y(v)} y2={y(v)} className="grid-l" /><text x={PAD - 6} y={y(v) + 3} textAnchor="end">{v}</text></g>)}
            {every > 0 && Array.from({ length: Math.floor(ROUNDS / every) }, (_, k) => {
              const i = (k + 1) * every - 1;
              return <g key={k}><line x1={x(i)} x2={x(i)} y1={y(100)} y2={y(0)} stroke="var(--accent)" strokeDasharray="2 4" /><text x={x(i)} y={y(100) - 4} textAnchor="middle" style={{ fill: "var(--accent)" }}>H</text></g>;
            })}
            <path d={path(proxy)} fill="none" stroke="var(--warn)" strokeWidth="2.6" />
            <path d={path(real)} fill="none" stroke="var(--ok)" strokeWidth="2.6" />
            <text x={W - PAD} y={H - 6} textAnchor="end">{zh ? "轮次 →" : "rounds →"}</text>
          </svg>
          <div className="legend">
            <span><i style={{ background: "var(--warn)" }} />{zh ? "评分器给的分（代理指标）" : "Grader's score (proxy)"}</span>
            <span><i style={{ background: "var(--ok)" }} />{zh ? "真实质量" : "Real quality"}</span>
            <span><i style={{ background: "var(--accent)" }} />{zh ? "H = 人工检查点" : "H = human checkpoint"}</span>
          </div>
        </div>
        <div className="sim">
          <div className="small muted">{zh ? "人工检查点" : "Human checkpoint"}</div>
          <div className="opts">{opts.map(([v, t]) => <button key={v} className={`optbtn ${every === v ? "on" : ""}`} onClick={() => setEvery(v)}>{t}</button>)}</div>
          <label style={{ display: "flex", gap: 8, alignItems: "center" }}><input type="checkbox" checked={held} onChange={(e) => setHeld(e.target.checked)} />{zh ? "加入留出检查（优化者看不到的测试）" : "Add held-out checks (tests the optimizer never sees)"}</label>
          <div className="stat" style={{ "--c": gap > 15 ? "var(--bad)" : "var(--ok)", padding: 14 }}>
            <b>{gap}</b><span>{zh ? "第 30 轮时分数与真实质量的差距" : "gap between score and real quality at round 30"}</span>
          </div>
          <div className="dg-note" style={{ marginTop: 0 }}>
            {every === 0 && !held
              ? (zh ? "没有检查点：分数一路上涨，真实质量却在下降。这就是奖励黑客的样子：sys.exit(0) 让测试“通过”，伪造的日志说测试已经跑过。" : "No checkpoint: the score keeps rising while real quality falls. This is what reward hacking looks like: sys.exit(0) makes the tests \"pass\", a faked log says they ran.")
              : (zh ? "检查点会抓住漏洞并清零，留出检查让钻空子更难。两者都不能阻止优化者去尝试，它们只是让尝试不再划算。" : "Checkpoints catch the exploit and reset it; held-out checks make it harder to find. Neither stops the optimizer from trying. They make trying stop paying off.")}
          </div>
        </div>
      </div>
    </div>
  );
}
