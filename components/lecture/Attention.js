"use client";
// One attention head on your own sentence. q and k are random unit-variance vectors (a real head learns them),
// so the pattern is arbitrary but the mechanics are exact: scores = q·k (÷√d_k), causal mask, softmax per row.
import { useMemo, useState } from "react";
import { L } from "../diagrams/util";

const T = {
  title: { en: "Attention weights, row by row", zh: "注意力权重，逐行查看" },
  sub: { en: "Row t is what position t reads from. Turn off the √d_k scale and raise d_k: rows collapse onto one token, the softmax saturates, and gradients die.", zh: "第 t 行是位置 t 从哪里读取信息。关掉 √d_k 缩放并调大 d_k：每行坍缩到一个 token，softmax 饱和，梯度消失。" },
  text: { en: "your sentence (up to 8 words)", zh: "你的句子（最多 8 个词）" },
  dk: { en: "d_k (head size)", zh: "d_k（头维度）" },
  scale: { en: "divide by √d_k", zh: "除以 √d_k" },
  mask: { en: "causal mask", zh: "因果掩码" },
  peak: { en: "average largest weight per row", zh: "每行最大权重的平均值" },
  std: { en: "std of raw scores", zh: "原始分数的标准差" },
  note: { en: "q, k: random projections, seeded from each word and its position.", zh: "q、k：随机投影，由每个词及其位置作种子生成。" },
};

function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const hash = (str) => { let h = 2166136261; for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
function gauss(r) { const u = Math.max(1e-9, r()); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }
const vec = (seed, d) => { const r = rng(seed); return Array.from({ length: d }, () => gauss(r)); };

function softmax(row, temp) {
  const finite = row.filter((x) => x !== -Infinity);
  const mx = Math.max(...finite);
  const ex = row.map((x) => (x === -Infinity ? 0 : Math.exp((x - mx) / temp)));
  const sum = ex.reduce((a, b) => a + b, 0);
  return ex.map((x) => x / sum);
}

export default function Attention({ lang }) {
  const [text, setText] = useState(lang === "zh" ? "猫 坐 在 垫子 上 因为 它 累" : "the cat sat on the mat because it");
  const [dk, setDk] = useState(16);
  const [scale, setScale] = useState(true);
  const [mask, setMask] = useState(true);
  const [sel, setSel] = useState(null);
  const toks = text.trim().split(/\s+/).filter(Boolean).slice(0, 8);
  const { W, std } = useMemo(() => {
    const q = toks.map((w, i) => vec(hash(`q:${w}:${i}`), dk));
    const k = toks.map((w, i) => vec(hash(`k:${w}:${i}`), dk));
    const raw = q.map((qi) => k.map((kj) => qi.reduce((s, x, d) => s + x * kj[d], 0)));
    const flat = raw.flat();
    const mean = flat.reduce((a, b) => a + b, 0) / Math.max(1, flat.length);
    const sd = Math.sqrt(flat.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, flat.length));
    const scores = raw.map((row, i) => row.map((x, j) => (mask && j > i ? -Infinity : scale ? x / Math.sqrt(dk) : x)));
    return { W: scores.map((row) => softmax(row, 1)), std: sd };
  }, [toks.join(" "), dk, scale, mask]);
  const peak = W.length ? W.reduce((a, row) => a + Math.max(...row), 0) / W.length : 0;
  const cell = 44;
  const row = sel ?? toks.length - 1;
  return (
    <div className="dg" style={{ "--c": "var(--c3)" }}>
      <div className="dg-head"><div><h3>{L(T.title, lang)}</h3><p>{L(T.sub, lang)}</p></div></div>
      <label className="sl wide"><span>{L(T.text, lang)}</span><input type="text" value={text} maxLength={80} onChange={(e) => { setText(e.target.value); setSel(null); }} /></label>
      <div className="row" style={{ margin: "10px 0" }}>
        <label className="sl"><span>{L(T.dk, lang)}</span><input type="range" min="2" max="256" step="2" value={dk} onChange={(e) => setDk(Number(e.target.value))} /><b className="mono">{dk}</b></label>
        <button className={`optbtn ${scale ? "on" : ""}`} onClick={() => setScale((v) => !v)}>{scale ? "✓" : "○"} {L(T.scale, lang)}</button>
        <button className={`optbtn ${mask ? "on" : ""}`} onClick={() => setMask((v) => !v)}>{mask ? "✓" : "○"} {L(T.mask, lang)}</button>
      </div>
      <div className="attn-grid">
        <div>
          <svg className="dg-svg" viewBox={`0 0 ${90 + toks.length * cell} ${40 + toks.length * cell}`} style={{ maxWidth: 90 + toks.length * cell + 40, minWidth: 0 }} role="img" aria-label="attention heatmap">
            {toks.map((w, j) => <text key={`c${j}`} x={90 + j * cell + cell / 2} y={28} textAnchor="middle" className="sub">{w.slice(0, 6)}</text>)}
            {W.map((r, i) => (
              <g key={i} onClick={() => setSel(i)} style={{ cursor: "pointer" }}>
                <text x={84} y={40 + i * cell + cell / 2 + 4} textAnchor="end" className={i === row ? "lab" : "sub"}>{toks[i].slice(0, 8)}</text>
                {r.map((v, j) => (
                  <g key={j}>
                    <rect x={90 + j * cell} y={40 + i * cell} width={cell - 3} height={cell - 3} rx="6" fill={mask && j > i ? "var(--surface)" : `color-mix(in srgb, var(--c) ${Math.round(v * 100)}%, var(--surface-solid))`} stroke={i === row ? "var(--c)" : "var(--border)"} />
                    {!(mask && j > i) && <text x={90 + j * cell + cell / 2 - 1} y={40 + i * cell + cell / 2 + 3} textAnchor="middle" className="mono" style={{ fontSize: 10, fill: v > 0.55 ? "#fff" : "var(--text-2)" }}>{v.toFixed(2)}</text>}
                  </g>
                ))}
              </g>
            ))}
          </svg>
        </div>
        <div>
          <div className="bars">
            {W[row]?.map((v, j) => (
              <div key={j} className="bar-row" style={{ "--c": "var(--c3)" }}>
                <span>{toks[row]} → {toks[j]}</span>
                <span className="track"><i style={{ width: `${v * 100}%` }} /></span>
                <span className="v">{v.toFixed(2)}</span>
              </div>
            ))}
          </div>
          <p className="tiny mono" style={{ marginTop: 10 }}>{L(T.peak, lang)}: {peak.toFixed(2)} · {L(T.std, lang)}: {std.toFixed(2)} (≈ √{dk} = {Math.sqrt(dk).toFixed(2)})</p>
          <p className="tiny dim">{L(T.note, lang)}</p>
        </div>
      </div>
    </div>
  );
}
