"use client";
// pass@k (at least one of k trials succeeds) vs pass^k (all k succeed), from the per-trial success rate p.
// pass@k = 1 - (1 - p)^k, pass^k = p^k. Exact formulas, so this is a calculator, not an illustration.
import { useState } from "react";

const W = 520, H = 220, PAD = 34, KMAX = 10;

export default function PassK({ lang }) {
  const [p, setP] = useState(75);
  const [k, setK] = useState(3);
  const zh = lang === "zh";
  const pr = p / 100;
  const at = (n) => 1 - Math.pow(1 - pr, n);
  const all = (n) => Math.pow(pr, n);
  const x = (n) => PAD + ((n - 1) / (KMAX - 1)) * (W - PAD * 2);
  const y = (v) => H - PAD + 6 - v * (H - PAD * 1.6);
  const line = (f) => Array.from({ length: KMAX }, (_, i) => `${i ? "L" : "M"}${x(i + 1)},${y(f(i + 1))}`).join(" ");
  const pct = (v) => `${(v * 100).toFixed(v > 0.995 || v < 0.005 ? 1 : 0)}%`;
  return (
    <div className="dg" style={{ "--c": "var(--c6)" }}>
      <div className="dg-head">
        <div>
          <h3>{zh ? "同一个智能体，两个完全不同的分数" : "One agent, two very different scores"}</h3>
          <p>{zh ? "pass@k：k 次里至少成功一次。pass^k：k 次全部成功。拖动滑块，看同一个单次成功率在两种指标下差多远。" : "pass@k: at least one of k tries succeeds. pass^k: all k succeed. Drag the sliders and watch how far apart the same per-try success rate lands."}</p>
        </div>
      </div>
      <div className="split">
        <div>
          <svg viewBox={`0 0 ${W} ${H}`} className="chart-svg" role="img" aria-label="pass@k and pass^k curves">
            {[0, 0.25, 0.5, 0.75, 1].map((v) => (
              <g key={v}><line x1={PAD} x2={W - PAD} y1={y(v)} y2={y(v)} className="grid-l" /><text x={PAD - 6} y={y(v) + 3} textAnchor="end">{v * 100}%</text></g>
            ))}
            {Array.from({ length: KMAX }, (_, i) => <text key={i} x={x(i + 1)} y={H - 6} textAnchor="middle">k={i + 1}</text>)}
            <line x1={x(k)} x2={x(k)} y1={y(1)} y2={y(0)} stroke="var(--border-strong)" strokeDasharray="3 4" />
            <path d={line(at)} fill="none" stroke="var(--ok)" strokeWidth="2.6" />
            <path d={line(all)} fill="none" stroke="var(--bad)" strokeWidth="2.6" />
            <circle cx={x(k)} cy={y(at(k))} r="5" fill="var(--ok)" />
            <circle cx={x(k)} cy={y(all(k))} r="5" fill="var(--bad)" />
          </svg>
          <div className="legend"><span><i style={{ background: "var(--ok)" }} />pass@k</span><span><i style={{ background: "var(--bad)" }} />pass^k</span></div>
        </div>
        <div className="sim">
          <label>{zh ? "单次成功率 p" : "Success per try, p"} <b>{p}%</b><input type="range" min="5" max="99" value={p} onChange={(e) => setP(+e.target.value)} /></label>
          <label>{zh ? "尝试次数 k" : "Tries, k"} <b>{k}</b><input type="range" min="1" max={KMAX} value={k} onChange={(e) => setK(+e.target.value)} /></label>
          <div className="grid g2">
            <div className="stat" style={{ "--c": "var(--ok)", padding: 14 }}><b>{pct(at(k))}</b><span>pass@{k}</span></div>
            <div className="stat" style={{ "--c": "var(--bad)", padding: 14 }}><b>{pct(all(k))}</b><span>pass^{k}</span></div>
          </div>
          <div className="dg-note" style={{ marginTop: 0 }}>
            {zh
              ? `单次 ${p}% 的智能体，给它 ${k} 次机会时“至少一次成功”的概率是 ${pct(at(k))}；但如果用户每次都要它成功，${k} 次全对的概率只有 ${pct(all(k))}。研究型任务（你会挑最好的一次）看 pass@k；面向用户、要求每次可靠的任务看 pass^k。`
              : `An agent at ${p}% per try succeeds at least once in ${k} tries ${pct(at(k))} of the time, but gets all ${k} right only ${pct(all(k))} of the time. When you pick the best attempt (research, search), pass@k is the right number. When a user needs it to work every time, pass^k is.`}
          </div>
        </div>
      </div>
    </div>
  );
}
