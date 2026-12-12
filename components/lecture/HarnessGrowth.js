"use client";
// The harness as it grows from stage 0 (an empty loop) to stage 8 (a rented loop).
// Parts added at the current stage glow; the part the lecturer is talking about is highlighted.
import { L } from "../diagrams/util";

const PARTS = [
  { key: "loop", stage: 0, x: 290, y: 150, w: 150, h: 70, label: { en: "while loop", zh: "while 循环" }, sub: { en: "call → read → repeat", zh: "调用 → 读取 → 重复" } },
  { key: "model", stage: 0, x: 40, y: 150, w: 150, h: 70, label: { en: "model", zh: "模型" }, sub: { en: "messages.create", zh: "messages.create" } },
  { key: "messages", stage: 0, x: 290, y: 290, w: 150, h: 62, label: { en: "messages[]", zh: "messages[]" }, sub: { en: "the only memory", zh: "唯一的记忆" } },
  { key: "tools", stage: 1, x: 560, y: 150, w: 140, h: 70, label: { en: "tools", zh: "工具" }, sub: { en: "tool_use → tool_result", zh: "tool_use → tool_result" } },
  { key: "registry", stage: 2, x: 560, y: 236, w: 140, h: 52, label: { en: "registry", zh: "注册表" }, sub: { en: "read · write · edit · bash", zh: "读 · 写 · 改 · bash" } },
  { key: "budget", stage: 3, x: 290, y: 40, w: 150, h: 56, label: { en: "budget", zh: "预算" }, sub: { en: "25 steps · 300k tokens", zh: "25 步 · 30 万 token" } },
  { key: "gate", stage: 3, x: 465, y: 92, w: 80, h: 44, label: { en: "gate", zh: "闸门" }, sub: { en: "ask first", zh: "先问人" } },
  { key: "context", stage: 4, x: 110, y: 290, w: 150, h: 62, label: { en: "fit()", zh: "fit()" }, sub: { en: "cut results at 12k", zh: "结果截到 1.2 万字符" } },
  { key: "cache", stage: 4, x: 40, y: 60, w: 150, h: 52, label: { en: "cache", zh: "缓存" }, sub: { en: "frozen prefix", zh: "冻结的前缀" } },
  { key: "compact", stage: 4, x: 110, y: 368, w: 150, h: 44, label: { en: "compact @ 90k", zh: "9 万 token 时压缩" }, sub: null },
  { key: "phases", stage: 5, x: 560, y: 320, w: 140, h: 92, label: { en: "phases", zh: "阶段" }, sub: { en: "fresh context, 5-line note", zh: "全新上下文，5 行笔记" } },
  { key: "lead", stage: 5, x: 465, y: 236, w: 80, h: 44, label: { en: "lead", zh: "主管" }, sub: null },
  { key: "swap", stage: 6, x: 40, y: 236, w: 150, h: 40, label: { en: "Claude ⇄ Ollama", zh: "Claude ⇄ Ollama" }, sub: null },
  { key: "domain", stage: 7, x: 560, y: 60, w: 140, h: 52, label: { en: "browser + person", zh: "浏览器 + 人" }, sub: { en: "same loop, new tools", zh: "同一个循环，新工具" } },
];

const EDGES = [
  ["model", "loop", 0], ["loop", "messages", 0], ["loop", "tools", 1], ["tools", "registry", 2],
  ["budget", "loop", 3], ["gate", "tools", 3], ["context", "messages", 4], ["cache", "model", 4],
  ["lead", "phases", 5], ["loop", "lead", 5], ["domain", "tools", 7],
];

const center = (p) => [p.x + p.w / 2, p.y + p.h / 2];

export default function HarnessGrowth({ stage = 0, focus, lang }) {
  const shown = PARTS.filter((p) => p.stage <= stage);
  const byKey = Object.fromEntries(shown.map((p) => [p.key, p]));
  const rented = stage >= 8;
  return (
    <svg className="dg-svg hg" viewBox="0 0 740 430" role="img" aria-label={lang === "zh" ? `第 ${stage} 步时的 harness` : `The harness at step ${stage}`}>
      {rented && (
        <g>
          <rect x="24" y="24" width="436" height="398" rx="20" className="hg-cloud" />
          <text x="40" y="414" className="sub">{L({ en: "rented: Claude Managed Agents runs the loop, history, cache, compaction", zh: "租用：Claude Managed Agents 运行循环、历史、缓存与压缩" }, lang)}</text>
        </g>
      )}
      {EDGES.filter(([a, b]) => byKey[a] && byKey[b]).map(([a, b, st]) => {
        const [x1, y1] = center(byKey[a]);
        const [x2, y2] = center(byKey[b]);
        const on = focus === a || focus === b;
        return <line key={a + b} x1={x1} y1={y1} x2={x2} y2={y2} className={`dg-edge ${on ? "on" : ""} ${st === stage ? "fresh" : ""}`} />;
      })}
      {shown.map((p) => {
        const on = focus === p.key || (focus === "managed" && rented && ["loop", "messages", "context", "cache", "compact"].includes(p.key));
        const fresh = p.stage === stage;
        return (
          <g key={p.key} className={`hg-part ${fresh ? "fresh" : ""}`}>
            <rect x={p.x} y={p.y} width={p.w} height={p.h} rx="12" className={`dg-box ${on ? "on" : ""}`} />
            <text x={p.x + p.w / 2} y={p.y + (p.sub ? p.h / 2 - 3 : p.h / 2 + 5)} textAnchor="middle" className="lab">{L(p.label, lang)}</text>
            {p.sub && <text x={p.x + p.w / 2} y={p.y + p.h / 2 + 15} textAnchor="middle" className="sub">{L(p.sub, lang)}</text>}
            {fresh && stage > 0 && <circle cx={p.x + p.w - 8} cy={p.y + 8} r="5" className="hg-new" />}
          </g>
        );
      })}
    </svg>
  );
}
