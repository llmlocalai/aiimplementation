"use client";
// Which lessons ds has marked as understood, kept in this browser's localStorage.
import { useEffect, useState } from "react";

const KEY = "lesson-done";

function read() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function write(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
    window.dispatchEvent(new Event(KEY));
  } catch {
    // Storage blocked (private mode): progress lasts for this page view only.
  }
}

function useDone() {
  const [done, setDone] = useState([]);
  useEffect(() => {
    const sync = () => setDone(read());
    sync();
    window.addEventListener(KEY, sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener(KEY, sync); window.removeEventListener("storage", sync); };
  }, []);
  return done;
}

export function DoneButton({ id, label, doneLabel }) {
  const done = useDone();
  const on = done.includes(id);
  const toggle = () => write(on ? done.filter((x) => x !== id) : [...done, id]);
  return <button className={`btn ${on ? "" : "primary"}`} onClick={toggle}>{on ? doneLabel : label}</button>;
}

export function TrackProgress({ ids, label }) {
  const done = useDone();
  const n = ids.filter((id) => done.includes(id)).length;
  return (
    <div className="track-progress">
      <div className="meter"><i style={{ width: `${(n / Math.max(1, ids.length)) * 100}%`, background: "var(--c)" }} /></div>
      <span className="tiny mono">{n}/{ids.length} {label}</span>
    </div>
  );
}

export function DoneMark({ id }) {
  const done = useDone();
  return done.includes(id) ? <span className="done-mark" aria-label="understood">✓</span> : null;
}
