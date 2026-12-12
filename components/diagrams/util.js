"use client";
// Shared helpers for the interactive diagrams: bilingual text and a step player.
import { useEffect, useState } from "react";

export const L = (v, lang) => (v && typeof v === "object" ? v[lang] ?? v.en : v);

export const T = {
  prev: { en: "← Back", zh: "← 上一步" },
  next: { en: "Next →", zh: "下一步 →" },
  play: { en: "▶ Play", zh: "▶ 播放" },
  pause: { en: "❚❚ Pause", zh: "❚❚ 暂停" },
  reset: { en: "↺ Reset", zh: "↺ 重来" },
  step: { en: "Step", zh: "步骤" },
  illustrative: { en: "Token counts are illustrative.", zh: "token 数为示意值。" },
};

export function useStepper(count, ms = 2600) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return undefined;
    if (i >= count - 1) {
      setPlaying(false);
      return undefined;
    }
    const id = setTimeout(() => setI((n) => Math.min(count - 1, n + 1)), ms);
    return () => clearTimeout(id);
  }, [playing, i, count, ms]);
  return {
    i,
    playing,
    go: (n) => { setPlaying(false); setI(Math.max(0, Math.min(count - 1, n))); },
    toggle: () => { if (i >= count - 1) setI(0); setPlaying((p) => !p); },
  };
}

export function StepControls({ st, count, lang }) {
  return (
    <div className="dg-ctrl">
      <button className="btn sm" onClick={() => st.go(st.i - 1)} disabled={st.i === 0}>{L(T.prev, lang)}</button>
      <button className="btn sm primary" onClick={st.toggle}>{st.playing ? L(T.pause, lang) : L(T.play, lang)}</button>
      <button className="btn sm" onClick={() => st.go(st.i + 1)} disabled={st.i >= count - 1}>{L(T.next, lang)}</button>
      <span className="tiny dim mono" style={{ marginLeft: 4 }}>{st.i + 1}/{count}</span>
    </div>
  );
}

export function Dots({ st, count }) {
  return (
    <div className="dg-steps" style={{ marginTop: 12 }}>
      {Array.from({ length: count }, (_, k) => (
        <button key={k} className={`dg-dot ${k === st.i ? "on" : ""}`} onClick={() => st.go(k)} aria-label={`${k + 1}`} />
      ))}
    </div>
  );
}

export const fmt = (n) => n.toLocaleString("en-US");
