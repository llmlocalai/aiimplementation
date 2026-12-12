"use client";
import { useState } from "react";

// Dated timeline of how Claude's building blocks changed, filterable by block.
export default function Evolution({ events, blocks, lang, ui }) {
  const [sel, setSel] = useState(0);
  const shown = events.filter((e) => !sel || e.blocks.includes(sel));
  const years = [...new Set(shown.map((e) => e.date.slice(0, 4)))];
  return (
    <>
      <div className="chips">
        <button className={sel === 0 ? "chip on" : "chip"} onClick={() => setSel(0)}>{ui.all} ({events.length})</button>
        {blocks.map((b, i) => {
          const n = events.filter((e) => e.blocks.includes(i + 1)).length;
          return (
            <button key={i} className={sel === i + 1 ? "chip on" : "chip"} onClick={() => setSel(i + 1)}>
              {i + 1}. {b} ({n})
            </button>
          );
        })}
      </div>
      {years.map((y) => (
        <div key={y}>
          <h2>{y}</h2>
          <ol className="evo">
            {shown.filter((e) => e.date.startsWith(y)).map((e, k) => (
              <li key={k} className={`k-${e.kind}`}>
                <div className="when">{e.date.slice(5) || "—"}</div>
                <div className="step">
                  <span className="kind">{ui.kinds[e.kind]}</span>
                  {e.blocks.map((b) => <span key={b} className="blk">{ui.block} {b}</span>)}
                  <div>{e[lang] ?? e.en}</div>
                  <a className="src" href={e.src} target="_blank" rel="noreferrer">{ui.source} ↗</a>
                </div>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </>
  );
}
