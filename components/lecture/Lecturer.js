"use client";
// The lecturer: one idea per beat, stepped with buttons or the arrow keys.
// On harness lessons each beat points at the part of the harness diagram it is about.
import { useEffect, useRef, useState } from "react";
import { L } from "../diagrams/util";
import HarnessGrowth from "./HarnessGrowth";

const T = {
  title: { en: "The lecture", zh: "讲座" },
  keys: { en: "← → keys work while this panel is on screen", zh: "本面板在屏幕上时可用 ← → 键" },
  back: { en: "← Back", zh: "← 上一句" },
  next: { en: "Next →", zh: "下一句 →" },
  again: { en: "↺ From the top", zh: "↺ 从头再讲" },
};

function useOnScreen(ref) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold: 0.4 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref]);
  return on;
}

export default function Lecturer({ beats, stage, harness, lang }) {
  const [i, setI] = useState(0);
  const box = useRef(null);
  const visible = useOnScreen(box);
  const n = beats.length;
  const go = (k) => setI(Math.max(0, Math.min(n - 1, k)));

  useEffect(() => {
    if (!visible) return undefined;
    const onKey = (e) => {
      const tag = (e.target?.tagName || "").toLowerCase();
      if (["input", "textarea", "select"].includes(tag) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight") { e.preventDefault(); setI((k) => Math.min(n - 1, k + 1)); }
      if (e.key === "ArrowLeft") { e.preventDefault(); setI((k) => Math.max(0, k - 1)); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visible, n]);

  const beat = beats[i] ?? {};
  return (
    <div className="dg lecturer" ref={box}>
      <div className="dg-head">
        <div>
          <h3>{L(T.title, lang)} · {i + 1}/{n}</h3>
          <p className="tiny dim">{L(T.keys, lang)}</p>
        </div>
        <div className="dg-ctrl">
          <button className="btn sm" onClick={() => go(i - 1)} disabled={i === 0}>{L(T.back, lang)}</button>
          {i < n - 1
            ? <button className="btn sm primary" onClick={() => go(i + 1)}>{L(T.next, lang)}</button>
            : <button className="btn sm" onClick={() => go(0)}>{L(T.again, lang)}</button>}
        </div>
      </div>
      <div className={harness ? "lect-grid" : ""}>
        {harness && <div className="lect-art"><HarnessGrowth stage={stage} focus={beat.focus} lang={lang} /></div>}
        <blockquote className="lect-beat" aria-live="polite" key={i}>
          <span className="lect-n">{String(i + 1).padStart(2, "0")}</span>
          <p>{L(beat, lang)}</p>
        </blockquote>
      </div>
      <div className="dg-steps" style={{ marginTop: 12 }}>
        {beats.map((_, k) => (
          <button key={k} className={`dg-dot ${k === i ? "on" : ""} ${k < i ? "seen" : ""}`} onClick={() => go(k)} aria-label={`${k + 1}`} />
        ))}
      </div>
    </div>
  );
}
