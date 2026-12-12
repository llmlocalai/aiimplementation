"use client";
// A real training run in your browser: a character bigram model (a V×V table of logits) trained by
// full-batch gradient descent on cross-entropy. The curves are measured, not drawn.
import { useMemo, useState } from "react";
import { L } from "../diagrams/util";

const TEXT = `the model reads one character and guesses the next. at first every guess is equally likely, so the loss is the log of the number of characters. as it learns which letters follow which, the loss falls toward the best a bigram can ever do, and no further: a bigram sees only one character back, so it cannot learn words. that floor is why we need attention. watch the training loss and the validation loss together. when they split apart, the model is memorizing the training text instead of learning the language.`;

const T = {
  title: { en: "Train a bigram model now and read its loss curve", zh: "现在就训练一个 bigram 模型，读懂它的损失曲线" },
  sub: { en: "Each step: softmax over the logits row of the current character, cross-entropy against the real next character, gradient (p − onehot), update. Train on the first 85% of the text, validate on the rest.", zh: "每一步：对当前字符那一行 logits 做 softmax，与真实的下一个字符算交叉熵，梯度为 (p − onehot)，然后更新。用前 85% 的文本训练，其余用于验证。" },
  lr: { en: "learning rate", zh: "学习率" },
  steps: { en: "steps", zh: "步数" },
  start: { en: "ln(V): loss of a uniform guess", zh: "ln(V)：均匀猜测的损失" },
  floor: { en: "count-based bigram optimum on train", zh: "训练集上按计数得到的 bigram 最优值" },
  train: { en: "train", zh: "训练" },
  val: { en: "validation", zh: "验证" },
  sample: { en: "sample from the trained model", zh: "从训练好的模型采样" },
};

function prepare() {
  const chars = [...new Set(TEXT)].sort();
  const ix = Object.fromEntries(chars.map((c, i) => [c, i]));
  const ids = [...TEXT].map((c) => ix[c]);
  const cut = Math.floor(ids.length * 0.85);
  return { chars, train: ids.slice(0, cut), val: ids.slice(cut - 1) };
}

// Pair counts: counts[i][j] = how often j follows i.
function countPairs(seq, V) {
  const c = Array.from({ length: V }, () => new Float64Array(V));
  for (let t = 0; t + 1 < seq.length; t += 1) c[seq[t]][seq[t + 1]] += 1;
  return c;
}

function rowSoftmax(row) {
  let mx = -Infinity;
  for (const x of row) if (x > mx) mx = x;
  const e = row.map((x) => Math.exp(x - mx));
  const s = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / s);
}

function lossOf(W, counts) {
  let total = 0; let n = 0;
  for (let i = 0; i < counts.length; i += 1) {
    const ni = counts[i].reduce((a, b) => a + b, 0);
    if (!ni) continue;
    const p = rowSoftmax(W[i]);
    for (let j = 0; j < counts.length; j += 1) if (counts[i][j]) total -= counts[i][j] * Math.log(Math.max(p[j], 1e-300));
    n += ni;
  }
  return total / n;
}

function trainRun({ lr, steps, wd }) {
  const { chars, train, val } = prepare();
  const V = chars.length;
  const ct = countPairs(train, V);
  const cv = countPairs(val, V);
  const N = train.length - 1;
  let W = Array.from({ length: V }, () => new Array(V).fill(0));
  const tr = []; const va = [];
  for (let s = 0; s <= steps; s += 1) {
    tr.push(lossOf(W, ct)); va.push(lossOf(W, cv));
    if (s === steps) break;
    W = W.map((row, i) => {
      const ni = ct[i].reduce((a, b) => a + b, 0);
      if (!ni) return row.map((x) => x * (1 - lr * wd));
      const p = rowSoftmax(row);
      return row.map((x, j) => x - lr * ((ni * p[j] - ct[i][j]) / N + wd * x));
    });
  }
  // The best a bigram can do on the training text: use the empirical next-character frequencies.
  let floor = 0;
  ct.forEach((row) => { const ni = row.reduce((a, b) => a + b, 0); row.forEach((c) => { if (c) floor -= c * Math.log(c / ni); }); });
  floor /= N;
  return { V, chars, W, tr, va, floor };
}

function sampleText(W, chars, n = 120) {
  let i = chars.indexOf("t"); let out = "t";
  for (let k = 0; k < n; k += 1) {
    const p = rowSoftmax(W[i]); let u = Math.random(); let j = 0;
    for (; j < p.length - 1; j += 1) { u -= p[j]; if (u <= 0) break; }
    out += chars[j]; i = j;
  }
  return out;
}

export default function LossCurve({ lang }) {
  const [lr, setLr] = useState(30);
  const [steps, setSteps] = useState(150);
  const wd = 0;
  const [sample, setSample] = useState("");
  const r = useMemo(() => trainRun({ lr, steps, wd }), [lr, steps, wd]);
  const Wd = 560; const H = 220; const pad = 36;
  const top = Math.log(r.V) + 0.25;
  const bottom = Math.max(0, Math.min(r.floor, ...r.tr) - 0.25);
  const y = (v) => pad / 2 + (1 - (Math.min(Math.max(v, bottom), top) - bottom) / (top - bottom)) * (H - pad);
  const x = (i) => pad + (i / steps) * (Wd - pad - 10);
  const line = (arr) => arr.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  return (
    <div className="dg" style={{ "--c": "var(--c5)" }}>
      <div className="dg-head"><div><h3>{L(T.title, lang)}</h3><p>{L(T.sub, lang)}</p></div></div>
      <div className="row" style={{ marginBottom: 10 }}>
        <label className="sl"><span>{L(T.lr, lang)}</span><input type="range" min="-1" max="3.5" step="0.1" value={Math.log10(lr)} onChange={(e) => setLr(Number((10 ** Number(e.target.value)).toPrecision(2)))} /><b className="mono">{lr}</b></label>
        <label className="sl"><span>{L(T.steps, lang)}</span><input type="range" min="20" max="400" step="10" value={steps} onChange={(e) => setSteps(Number(e.target.value))} /><b className="mono">{steps}</b></label>
      </div>
      <svg className="dg-svg chart-svg" viewBox={`0 0 ${Wd} ${H}`} role="img" aria-label="loss curve">
        <line x1={pad} y1={y(Math.log(r.V))} x2={Wd - 10} y2={y(Math.log(r.V))} stroke="var(--text-3)" strokeDasharray="5 5" />
        <line x1={pad} y1={y(r.floor)} x2={Wd - 10} y2={y(r.floor)} stroke="var(--ok)" strokeDasharray="5 5" />
        <polyline points={line(r.tr)} fill="none" stroke="var(--c)" strokeWidth="2.4" />
        <polyline points={line(r.va)} fill="none" stroke="var(--c2)" strokeWidth="2.4" />
        <text x={pad + 4} y={y(Math.log(r.V)) - 5} className="sub">ln({r.V}) = {Math.log(r.V).toFixed(2)}</text>
        <text x={pad + 4} y={y(r.floor) - 5} className="sub">{r.floor.toFixed(2)}</text>
        <text x={Wd - 12} y={H - 4} textAnchor="end" className="sub">{steps}</text>
      </svg>
      <div className="legend">
        <span><i style={{ background: "var(--c5)" }} />{L(T.train, lang)} {r.tr.at(-1).toFixed(3)}</span>
        <span><i style={{ background: "var(--c2)" }} />{L(T.val, lang)} {r.va.at(-1).toFixed(3)}</span>
        <span><i style={{ background: "var(--text-3)" }} />{L(T.start, lang)}</span>
        <span><i style={{ background: "var(--ok)" }} />{L(T.floor, lang)}</span>
      </div>
      <div className="row" style={{ marginTop: 10 }}>
        <button className="btn sm" onClick={() => setSample(sampleText(r.W, r.chars))}>{L(T.sample, lang)}</button>
      </div>
      {sample && <pre className="mono tiny sample-out">{sample}</pre>}
    </div>
  );
}
