// The home page art: the gather → act → verify loop with a dot orbiting it. Pure SVG, no client JS.
export default function HeroRing({ lang }) {
  const zh = lang === "zh";
  const nodes = [
    [230, 62, zh ? "收集上下文" : "GATHER", "var(--c2)"],
    [376, 314, zh ? "采取行动" : "ACT", "var(--c1)"],
    [84, 314, zh ? "验证" : "VERIFY", "var(--c4)"],
  ];
  return (
    <svg viewBox="0 0 460 460" className="ring-art" role="img" aria-label={zh ? "智能体循环：收集、行动、验证" : "The agent loop: gather, act, verify"}>
      <defs>
        <linearGradient id="hr-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--brand)" /><stop offset="1" stopColor="var(--accent)" /></linearGradient>
        <radialGradient id="hr-glow"><stop offset="0" stopColor="var(--brand)" stopOpacity=".35" /><stop offset="1" stopColor="var(--brand)" stopOpacity="0" /></radialGradient>
      </defs>
      <circle cx="230" cy="230" r="210" fill="url(#hr-glow)" opacity=".5" />
      <circle cx="230" cy="230" r="196" className="track" />
      <circle cx="230" cy="230" r="168" fill="none" stroke="url(#hr-g)" strokeWidth="3" strokeDasharray="300 52" strokeLinecap="round" />
      <g className="orbit"><circle cx="230" cy="62" r="7" fill="var(--brand)" /><circle cx="230" cy="62" r="14" fill="var(--brand)" opacity=".25" /></g>
      <circle cx="230" cy="230" r="82" className="core" />
      <text x="230" y="222" textAnchor="middle" style={{ fontSize: 15, fill: "var(--text)" }}>{zh ? "模型" : "MODEL"}</text>
      <text x="230" y="244" textAnchor="middle" style={{ fontSize: 11 }}>{zh ? "+ harness" : "+ HARNESS"}</text>
      {nodes.map(([x, y, t, c]) => (
        <g key={t} className="node">
          <circle cx={x} cy={y} r="40" style={{ stroke: c }} />
          <text x={x} y={y + 5} textAnchor="middle" style={{ fill: c, fontSize: zh ? 13 : 12 }}>{t}</text>
        </g>
      ))}
    </svg>
  );
}
