"use client";
// One neuron: o = tanh(w1·x1 + w2·x2 + b). The tanh curve shows where n lands and the slope 1 − o² that
// every gradient through this neuron is multiplied by.
import { useState } from "react";
import { L } from "../diagrams/util";

const T = {
  title: { en: "One neuron and its gradients", zh: "一个神经元及其梯度" },
  sub: { en: "Push n far from 0 and watch the slope 1 − o² go flat: the neuron saturates and stops passing gradient back.", zh: "把 n 推离 0，看斜率 1 − o² 变平：神经元饱和，不再把梯度传回去。" },
  sat: { en: "saturated: gradients through here are nearly zero", zh: "已饱和：经过这里的梯度几乎为零" },
};

const KEYS = [["x1", -3, 3], ["w1", -3, 3], ["x2", -3, 3], ["w2", -3, 3], ["b", -4, 8]];

export default function Neuron({ lang }) {
  const [p, setP] = useState({ x1: 2, w1: -3, x2: 0, w2: 1, b: 6.8813735870195432 });
  const n = p.x1 * p.w1 + p.x2 * p.w2 + p.b;
  const o = Math.tanh(n);
  const local = 1 - o * o;
  const g = { w1: p.x1 * local, w2: p.x2 * local, x1: p.w1 * local, x2: p.w2 * local, b: local };
  const W = 300; const H = 170;
  const X = (t) => W / 2 + t * 30; const Y = (t) => H / 2 - t * 65;
  const curve = Array.from({ length: 81 }, (_, k) => { const t = -5 + k * 0.125; return `${X(t)},${Y(Math.tanh(t))}`; }).join(" ");
  const nc = Math.max(-5, Math.min(5, n));
  const tan = [[nc - 1.2, o - 1.2 * local], [nc + 1.2, o + 1.2 * local]];
  return (
    <div className="dg" style={{ "--c": "var(--c4)" }}>
      <div className="dg-head"><div><h3>{L(T.title, lang)}</h3><p>{L(T.sub, lang)}</p></div></div>
      <div className="split">
        <div className="sliders">
          {KEYS.map(([k, lo, hi]) => (
            <label key={k} className="sl">
              <span className="mono">{k}</span>
              <input type="range" min={lo} max={hi} step="0.1" value={p[k]} onChange={(e) => setP((q) => ({ ...q, [k]: Number(e.target.value) }))} />
              <b className="mono">{p[k].toFixed(2)}</b>
            </label>
          ))}
          <table className="mini-table mono">
            <tbody>
              <tr><td>n = Σwx + b</td><td>{n.toFixed(4)}</td></tr>
              <tr><td>o = tanh(n)</td><td>{o.toFixed(4)}</td></tr>
              <tr><td>do/dn = 1 − o²</td><td>{local.toFixed(4)}</td></tr>
              {Object.entries(g).map(([k, v]) => <tr key={k}><td>do/d{k}</td><td>{v.toFixed(4)}</td></tr>)}
            </tbody>
          </table>
        </div>
        <div>
          <svg className="dg-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="tanh">
            <line x1="0" y1={H / 2} x2={W} y2={H / 2} className="dg-edge" />
            <line x1={W / 2} y1="0" x2={W / 2} y2={H} className="dg-edge" />
            <polyline points={curve} fill="none" stroke="var(--c)" strokeWidth="2.4" />
            <line x1={X(tan[0][0])} y1={Y(tan[0][1])} x2={X(tan[1][0])} y2={Y(tan[1][1])} stroke="var(--warn)" strokeWidth="2" />
            <circle cx={X(nc)} cy={Y(o)} r="6" fill="var(--warn)" />
            <text x="6" y="14" className="sub">tanh(n)</text>
          </svg>
          {local < 0.05 && <p className="tiny" style={{ color: "var(--bad)" }}>{L(T.sat, lang)}</p>}
        </div>
      </div>
    </div>
  );
}
