"use client";
import { useState } from "react";

// Copies a code block to the clipboard and confirms for two seconds.
export default function CopyButton({ text, label, done }) {
  const [ok, setOk] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setOk(true);
      setTimeout(() => setOk(false), 2000);
    } catch {
      setOk(false);
    }
  };
  return (
    <button className="copy" onClick={copy} type="button">{ok ? `✓ ${done}` : label}</button>
  );
}
