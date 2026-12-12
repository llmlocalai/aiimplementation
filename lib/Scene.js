"use client";
import { useEffect, useState } from "react";

// A step-through diagram: nodes + edges, and a list of steps.
// Each step lights up some nodes/edges and shows a caption.
const W = 820, H = 430, NW = 150, NH = 46;

// Move a point from a node's center to its border, toward (tx, ty), so arrowheads stay visible.
function edgePoint(x, y, tx, ty, pad = 4) {
  const dx = tx - x, dy = ty - y;
  const k = Math.min(dx ? (NW / 2 + pad) / Math.abs(dx) : Infinity, dy ? (NH / 2 + pad) / Math.abs(dy) : Infinity);
  return [x + dx * k, y + dy * k];
}

export default function Scene({ scene, lang, ui }) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const n = scene.steps.length;
  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => (i < n - 1 ? setI(i + 1) : setPlaying(false)), 3200);
    return () => clearTimeout(id);
  }, [playing, i, n]);
  const step = scene.steps[i];
  const on = new Set(step.on);
  const seen = new Set(scene.steps.slice(0, i + 1).flatMap((s) => s.on));
  const node = Object.fromEntries(scene.nodes.map((x) => [x.id, x]));
  const L = (v) => (typeof v === "string" ? v : v[lang] ?? v.en);

  return (
    <section className="scene">
      <h2>{L(scene.title)}</h2>
      <p className="muted">{L(scene.intro)}</p>
      <svg viewBox={`0 0 ${W} ${H}`} className="diagram" role="img" aria-label={L(scene.title)}>
        <defs>
          <marker id={`a-${scene.id}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
          </marker>
        </defs>
        {scene.edges.map((e) => {
          const a = node[e.from], b = node[e.to];
          const active = on.has(e.id);
          const mx = (a.x + b.x) / 2 + (e.bend ?? 0), my = (a.y + b.y) / 2 - (e.bend ?? 0) * 0.6;
          return (
            <g key={e.id} className={`edge ${active ? "on" : seen.has(e.id) ? "seen" : ""}`}>
              <path d={(() => { const [sx, sy] = edgePoint(a.x, a.y, mx, my); const [ex, ey] = edgePoint(b.x, b.y, mx, my); return `M${sx},${sy} Q${mx},${my} ${ex},${ey}`; })()} fill="none" markerEnd={`url(#a-${scene.id})`} />
              {e.label && active && (
                <text x={mx} y={my - 8} textAnchor="middle" className="elabel">{L(e.label)}</text>
              )}
            </g>
          );
        })}
        {scene.nodes.map((x) => {
          const active = on.has(x.id);
          return (
            <g key={x.id} className={`node ${x.kind ?? ""} ${active ? "on" : seen.has(x.id) ? "seen" : ""}`}>
              <rect x={x.x - NW / 2} y={x.y - NH / 2} width={NW} height={NH} rx="10" />
              <text x={x.x} y={x.y + 5} textAnchor="middle">{L(x.label)}</text>
            </g>
          );
        })}
      </svg>
      <div className="caption">
        <span className="count">{i + 1}/{n}</span> {L(step.text)}
      </div>
      <div className="controls">
        <button onClick={() => { setPlaying(false); setI(Math.max(0, i - 1)); }} disabled={i === 0}>← {ui.prev}</button>
        <button onClick={() => { if (i === n - 1) setI(0); setPlaying(!playing); }}>{playing ? ui.pause : ui.play}</button>
        <button onClick={() => { setPlaying(false); setI(Math.min(n - 1, i + 1)); }} disabled={i === n - 1}>{ui.next} →</button>
        <span className="dots">
          {scene.steps.map((_, k) => (
            <button key={k} className={`dot ${k === i ? "cur" : ""}`} aria-label={`${k + 1}`} onClick={() => { setPlaying(false); setI(k); }} />
          ))}
        </span>
      </div>
      {scene.takeaway && <p className="takeaway"><strong>{ui.aha}</strong> {L(scene.takeaway)}</p>}
    </section>
  );
}
