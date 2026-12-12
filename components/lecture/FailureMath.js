"use client";
// Failure compounding: p^n for one long loop, versus phases that are checked and retried.
// Assumes independent steps and a check that catches every failed phase; the page explains when that fails.
import { useState } from "react";
import { L } from "../diagrams/util";

const T = {
  title: { en: "Why long loops fail, and what phases buy", zh: "为什么长循环会失败，阶段能换来什么" },
  sub: { en: "Exact math under two assumptions: steps fail independently, and the check after each phase catches a failed phase.", zh: "在两个假设下的精确计算：每一步独立出错；每个阶段后的检查能发现失败的阶段。" },
  p: { en: "chance one step is right", zh: "单步正确的概率" },
  n: { en: "steps in the task", zh: "任务总步数" },
  k: { en: "phases", zh: "阶段数" },
  r: { en: "retries per phase", zh: "每阶段重试次数" },
  one: { en: "one long loop: p^n", zh: "一个长循环：p^n" },
  split: { en: "split, no check: (p^m)^k", zh: "拆分但不检查：(p^m)^k" },
  phased: { en: "phases + check + retry", zh: "阶段 + 检查 + 重试" },
  formula: { en: "per phase: 1 − (1 − p^m)^(r+1), then raise to the k phases", zh: "每阶段：1 − (1 − p^m)^(r+1)，再对 k 个阶段求幂" },
  calls: { en: "expected model calls", zh: "期望模型调用次数" },
  own: { en: "Our calculation.", zh: "本站计算。" },
};

const pct = (x) => `${(x * 100).toFixed(1)}%`;

function Slider({ label, value, min, max, step, onChange, show }) {
  return (
    <label className="sl">
      <span>{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      <b className="mono">{show ?? value}</b>
    </label>
  );
}

export default function FailureMath({ lang }) {
  const [p, setP] = useState(0.99);
  const [n, setN] = useState(120);
  const [k, setK] = useState(10);
  const [r, setR] = useState(1);
  const m = n / k;
  const phase = Math.pow(p, m);
  const one = Math.pow(p, n);
  const split = Math.pow(phase, k);
  const perPhase = 1 - Math.pow(1 - phase, r + 1);
  const phased = Math.pow(perPhase, k);
  // Expected attempts per phase with up to r retries: sum over tries of chance we reach that try.
  let tries = 0;
  for (let t = 0; t <= r; t += 1) tries += Math.pow(1 - phase, t);
  const calls = Math.round(tries * m * k);
  const rows = [
    [T.one, one, "var(--bad)"],
    [T.split, split, "var(--warn)"],
    [T.phased, phased, "var(--ok)"],
  ];
  return (
    <div className="dg">
      <div className="dg-head"><div><h3>{L(T.title, lang)}</h3><p>{L(T.sub, lang)}</p></div></div>
      <div className="split">
        <div className="sliders">
          <Slider label={L(T.p, lang)} value={p} min={0.9} max={0.999} step={0.001} onChange={setP} show={p.toFixed(3)} />
          <Slider label={L(T.n, lang)} value={n} min={10} max={300} step={10} onChange={setN} />
          <Slider label={L(T.k, lang)} value={k} min={1} max={30} step={1} onChange={setK} />
          <Slider label={L(T.r, lang)} value={r} min={0} max={3} step={1} onChange={setR} />
          <p className="tiny dim mono" style={{ marginTop: 8 }}>m = n / k = {m.toFixed(1)} · p^m = {phase.toFixed(3)} · {L(T.formula, lang)}</p>
        </div>
        <div className="bars">
          {rows.map(([lab, v, c]) => (
            <div key={lab.en} className="bar-row" style={{ "--c": c }}>
              <span>{L(lab, lang)}</span>
              <span className="track"><i style={{ width: `${Math.max(1, v * 100)}%` }} /></span>
              <span className="v">{pct(v)}</span>
            </div>
          ))}
          <p className="tiny dim" style={{ margin: "6px 0 0" }}>{L(T.calls, lang)}: <b className="mono">{calls}</b> ({n} {lang === "zh" ? "步无重试" : "without retries"}) · {L(T.own, lang)}</p>
        </div>
      </div>
    </div>
  );
}
