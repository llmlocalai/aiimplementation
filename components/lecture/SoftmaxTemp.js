"use client";
// Sampling the next token: logits → softmax with temperature → top-k → a draw.
import { useState } from "react";
import { L } from "../diagrams/util";

const T = {
  title: { en: "Temperature and top-k, on five candidate tokens", zh: "温度与 top-k：五个候选 token" },
  sub: { en: "Dividing logits by T before softmax: T → 0 picks the top token every time, T = 1 is the model's own distribution, large T flattens toward uniform. Top-k zeroes everything outside the k best, then renormalizes.", zh: "softmax 前把 logits 除以 T：T → 0 时每次都选最高的 token，T = 1 是模型自己的分布，T 很大时趋向均匀。top-k 把前 k 名之外的概率清零，再重新归一化。" },
  temp: { en: "temperature T", zh: "温度 T" },
  k: { en: "top-k", zh: "top-k" },
  draw: { en: "Draw 20 samples", zh: "抽 20 次" },
  ent: { en: "entropy (nats)", zh: "熵（nats）" },
};

const TOKENS = [["mat", 3.2], ["floor", 2.4], ["sofa", 1.9], ["roof", 0.6], ["moon", -1.0]];

export default function SoftmaxTemp({ lang }) {
  const [logits, setLogits] = useState(TOKENS.map(([, v]) => v));
  const [temp, setTemp] = useState(1);
  const [k, setK] = useState(5);
  const [draws, setDraws] = useState([]);
  const order = logits.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).map(([, i]) => i);
  const keep = new Set(order.slice(0, k));
  const t = Math.max(temp, 0.01);
  const mx = Math.max(...logits);
  const ex = logits.map((v, i) => (keep.has(i) ? Math.exp((v - mx) / t) : 0));
  const sum = ex.reduce((a, b) => a + b, 0);
  const p = ex.map((x) => x / sum);
  const ent = -p.reduce((a, x) => a + (x > 0 ? x * Math.log(x) : 0), 0);
  const draw = () => setDraws(Array.from({ length: 20 }, () => { let u = Math.random(); for (let i = 0; i < p.length; i += 1) { u -= p[i]; if (u <= 0) return i; } return order[0]; }));
  return (
    <div className="dg" style={{ "--c": "var(--c6)" }}>
      <div className="dg-head"><div><h3>{L(T.title, lang)}</h3><p>{L(T.sub, lang)}</p></div></div>
      <div className="split">
        <div className="sliders">
          {TOKENS.map(([w], i) => (
            <label key={w} className="sl"><span className="mono">logit “{w}”</span><input type="range" min="-4" max="6" step="0.1" value={logits[i]} onChange={(e) => setLogits((l) => l.map((x, j) => (j === i ? Number(e.target.value) : x)))} /><b className="mono">{logits[i].toFixed(1)}</b></label>
          ))}
          <label className="sl"><span>{L(T.temp, lang)}</span><input type="range" min="0.05" max="3" step="0.05" value={temp} onChange={(e) => setTemp(Number(e.target.value))} /><b className="mono">{temp.toFixed(2)}</b></label>
          <label className="sl"><span>{L(T.k, lang)}</span><input type="range" min="1" max="5" step="1" value={k} onChange={(e) => setK(Number(e.target.value))} /><b className="mono">{k}</b></label>
        </div>
        <div>
          <div className="bars">
            {TOKENS.map(([w], i) => (
              <div key={w} className="bar-row" style={{ "--c": keep.has(i) ? "var(--c6)" : "var(--text-3)" }}>
                <span className="mono">“{w}”</span>
                <span className="track"><i style={{ width: `${p[i] * 100}%` }} /></span>
                <span className="v">{p[i].toFixed(3)}</span>
              </div>
            ))}
          </div>
          <p className="tiny mono" style={{ marginTop: 8 }}>{L(T.ent, lang)}: {ent.toFixed(3)} · max ln(5) = 1.609</p>
          <div className="row"><button className="btn sm" onClick={draw}>{L(T.draw, lang)}</button></div>
          {draws.length > 0 && <p className="mono tiny" style={{ marginTop: 8 }}>{draws.map((i) => TOKENS[i][0]).join(" · ")}</p>}
        </div>
      </div>
    </div>
  );
}
