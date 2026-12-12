// Line icons for the concepts of both sections. 24x24, stroke uses currentColor.
const P = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" };

const paths = {
  "the-loop": <><path d="M20 12a8 8 0 1 1-2.34-5.66" /><path d="M20 4v5h-5" /><circle cx="12" cy="12" r="2.2" /></>,
  "tool-calls": <><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z" /></>,
  "context-window": <><rect x="3" y="4" width="18" height="16" rx="2.5" /><path d="M3 9h18" /><path d="M7 13h6M7 16h9" /></>,
  "load-on-demand": <><path d="M4 7h16M4 12h10M4 17h6" /><path d="M17 14v6M14 17l3 3 3-3" /></>,
  memory: <><path d="M9 4a3 3 0 0 0-3 3v.5A3 3 0 0 0 4 10.3a3 3 0 0 0 1 4.6A3 3 0 0 0 9 20h0V4z" /><path d="M15 4a3 3 0 0 1 3 3v.5a3 3 0 0 1 2 2.8 3 3 0 0 1-1 4.6A3 3 0 0 1 15 20h0V4z" /></>,
  subagents: <><circle cx="12" cy="5.5" r="2.5" /><circle cx="5" cy="18" r="2.5" /><circle cx="12" cy="18" r="2.5" /><circle cx="19" cy="18" r="2.5" /><path d="M12 8v7.5M10.5 7.5 6 15.6M13.5 7.5l4.5 8.1" /></>,
  verification: <><path d="M12 3 5 6v5c0 4.4 3 8.3 7 9.5 4-1.2 7-5.1 7-9.5V6z" /><path d="m9 12 2.2 2.2L15.5 10" /></>,
  "permissions-hooks": <><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /><circle cx="12" cy="15.5" r="1.4" /></>,
  "improvement-loop": <><path d="M12 3a9 9 0 1 1-8.5 6" /><path d="M3 4v5h5" /><path d="M12 8v4l3 2" /></>,
  "memory-dreaming": <><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" /><path d="M15 4h3l-3 3h3" /></>,
  "self-improving-skills": <><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z" /><path d="m13.5 6.5 4 4" /><path d="M17 17h4M19 15v4" /></>,
  "eval-loops": <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /><path d="m14 7 2-2 3 3" /></>,
  "shrinking-harness": <><rect x="3" y="3" width="18" height="18" rx="3" /><rect x="8" y="8" width="8" height="8" rx="2" /><path d="m3 3 5 5M21 3l-5 5M3 21l5-5M21 21l-5-5" /></>,
  "agents-improving-agents": <><circle cx="7" cy="8" r="3" /><circle cx="17" cy="16" r="3" /><path d="M10 8h4a3 3 0 0 1 3 3v2M14 16h-4a3 3 0 0 1-3-3v-2" /></>,
  "limits-safety": <><path d="M12 3 2 20h20z" /><path d="M12 10v4M12 17h.01" /></>,
  "apply-it": <><rect x="4" y="4" width="16" height="17" rx="2" /><path d="M8 2v4M16 2v4M4 10h16" /><path d="m9 15 2 2 4-4" /></>,
};

export function ConceptIcon({ id, size = 22 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" {...P}>
      {paths[id] ?? paths["the-loop"]}
    </svg>
  );
}

export function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <linearGradient id="bm" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--brand)" />
          <stop offset="1" stopColor="var(--accent)" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="30" height="30" rx="9" fill="url(#bm)" />
      <path d="M23 16a7 7 0 1 1-2.05-4.95" fill="none" stroke="#120a05" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M23.2 8.6v4.3h-4.3" fill="none" stroke="#120a05" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="16" cy="16" r="2.2" fill="#120a05" />
    </svg>
  );
}
