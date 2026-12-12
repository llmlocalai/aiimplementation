"use client";
// L = (a·b + c) · f as a live computation graph. Drag the inputs; step the backward pass node by node;
// nudge a leaf and compare the real change in L with what its gradient predicted.
import { useState } from "react";
import { L as Lx } from "../diagrams/util";

const T = {
  title: { en: "Backprop by hand, live", zh: "手算反向传播，实时" },
  sub: { en: "Forward values in white, gradients dL/d· in color. Each backward step multiplies the gradient arriving from above by the node's local derivative.", zh: "白色是前向值，彩色是梯度 dL/d·。反向的每一步，都是把上游传下来的梯度乘以该节点的局部导数。" },
  back: { en: "← Back", zh: "← 上一步" },
  step: { en: "Backward step →", zh: "反向一步 →" },
  reset: { en: "↺ Clear gradients", zh: "↺ 清空梯度" },
  nudge: { en: "Nudge a by +0.01", zh: "把 a 加 0.01" },
  predicted: { en: "predicted ΔL = grad·0.01", zh: "预测 ΔL = 梯度·0.01" },
  actual: { en: "actual ΔL", zh: "实际 ΔL" },
};

const STEPS = [
  { en: "Start at the output: dL/dL = 1. Nothing upstream has a gradient yet.", zh: "从输出开始：dL/dL = 1。上游还没有任何梯度。" },
  { en: "L = d·f. For a product, each input's local derivative is the other input: dL/dd = f, dL/df = d.", zh: "L = d·f。乘法里，每个输入的局部导数就是另一个输入：dL/dd = f，dL/df = d。" },
  { en: "d = e + c. Addition has local derivative 1, so it copies the gradient unchanged to both inputs.", zh: "d = e + c。加法的局部导数是 1，所以它把梯度原样复制给两个输入。" },
  { en: "e = a·b. Chain rule: dL/da = dL/de · b, dL/db = dL/de · a. Every leaf now knows how it moves L.", zh: "e = a·b。链式法则：dL/da = dL/de · b，dL/db = dL/de · a。现在每个叶子都知道自己如何影响 L。" },
];

function forward({ a, b, c, f }) {
  const e = a * b;
  const d = e + c;
  return { a, b, c, f, e, d, L: d * f };
}

function grads(v, upto) {
  const g = { L: 1 };
  if (upto >= 1) { g.d = v.f; g.f = v.d; }
  if (upto >= 2) { g.e = g.d; g.c = g.d; }
  if (upto >= 3) { g.a = g.e * v.b; g.b = g.e * v.a; }
  return g;
}

const NODES = [
  { k: "a", x: 30, y: 30, op: "" }, { k: "b", x: 30, y: 130, op: "" }, { k: "c", x: 230, y: 210, op: "" },
  { k: "f", x: 430, y: 210, op: "" }, { k: "e", x: 230, y: 80, op: "×" }, { k: "d", x: 430, y: 110, op: "+" },
  { k: "L", x: 610, y: 150, op: "×" },
];
const EDGES = [["a", "e"], ["b", "e"], ["e", "d"], ["c", "d"], ["d", "L"], ["f", "L"]];
const pos = Object.fromEntries(NODES.map((n) => [n.k, n]));
const fmt = (x) => (x === undefined ? "·" : Number.isInteger(x) ? String(x) : x.toFixed(3));

export default function Micrograd({ lang }) {
  const [inp, setInp] = useState({ a: 2, b: -3, c: 10, f: -2 });
  const [upto, setUpto] = useState(0);
  const [nudged, setNudged] = useState(false);
  const v = forward(inp);
  const g = grads(v, upto);
  const v2 = forward({ ...inp, a: inp.a + 0.01 });
  const set = (k, x) => { setInp((o) => ({ ...o, [k]: x })); setNudged(false); };
  return (
    <div className="dg" style={{ "--c": "var(--c2)" }}>
      <div className="dg-head">
        <div><h3>{Lx(T.title, lang)}</h3><p>{Lx(T.sub, lang)}</p></div>
        <div className="dg-ctrl">
          <button className="btn sm" onClick={() => setUpto((u) => Math.max(0, u - 1))} disabled={upto === 0}>{Lx(T.back, lang)}</button>
          <button className="btn sm primary" onClick={() => setUpto((u) => Math.min(3, u + 1))} disabled={upto === 3}>{Lx(T.step, lang)}</button>
          <button className="btn sm" onClick={() => setUpto(0)}>{Lx(T.reset, lang)}</button>
        </div>
      </div>
      <div className="lane-scroll">
        <svg className="dg-svg" viewBox="0 0 720 270" role="img" aria-label="computation graph">
          {EDGES.map(([s, t]) => {
            const A = pos[s]; const B = pos[t];
            const on = g[s] !== undefined && s !== "L";
            return <line key={s + t} x1={A.x + 80} y1={A.y + 24} x2={B.x} y2={B.y + 24} className={`dg-edge ${on ? "on" : ""}`} />;
          })}
          {NODES.map((n) => (
            <g key={n.k}>
              <rect x={n.x} y={n.y} width="80" height="48" rx="10" className={`dg-box ${g[n.k] !== undefined ? "on" : ""}`} />
              <text x={n.x + 10} y={n.y + 19} className="lab">{n.k}{n.op && <tspan className="sub"> {n.op}</tspan>}</text>
              <text x={n.x + 10} y={n.y + 38} className="sub mono" style={{ fill: "var(--text)" }}>{fmt(v[n.k])}</text>
              <text x={n.x + 72} y={n.y + 38} textAnchor="end" className="mono" style={{ fill: "var(--c)", fontSize: 12, fontWeight: 700 }}>{g[n.k] !== undefined ? fmt(g[n.k]) : ""}</text>
            </g>
          ))}
        </svg>
      </div>
      <div className="dg-note">{Lx(STEPS[upto], lang)}</div>
      <div className="mg-inputs">
        {["a", "b", "c", "f"].map((k) => (
          <label key={k} className="sl">
            <span className="mono">{k}</span>
            <input type="range" min="-5" max="12" step="0.5" value={inp[k]} onChange={(e) => set(k, Number(e.target.value))} />
            <b className="mono">{inp[k]}</b>
          </label>
        ))}
      </div>
      <div className="row" style={{ marginTop: 10 }}>
        <button className="btn sm" onClick={() => { setUpto(3); setNudged(true); }}>{Lx(T.nudge, lang)}</button>
        {nudged && (
          <span className="tiny mono">
            {Lx(T.predicted, lang)} = {(g.a * 0.01).toFixed(4)} · {Lx(T.actual, lang)} = {(v2.L - v.L).toFixed(4)}
          </span>
        )}
      </div>
    </div>
  );
}
