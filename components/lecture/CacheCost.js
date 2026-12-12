"use client";
// What a growing agent conversation costs, with and without prompt caching and compaction.
// Prices per million tokens from the Claude pricing page (checked 2026-12-12). Haiku 5.5 prompts over
// 100K tokens bill at 5x, as in the workshop's cost(). The conversation shape is a simple model, labelled as ours.
import { useMemo, useState } from "react";
import { L } from "../diagrams/util";

const MODELS = {
  haiku: { name: "Haiku 5.5", in: 0.1, out: 0.5, write: 0.125, read: 0.01, long: 5 },
  sonnet: { name: "Sonnet 5.5", in: 2, out: 10, write: 2.5, read: 0.1, long: 1 },
  opus: { name: "Opus 5.5", in: 4, out: 20, write: 5, read: 0.2, long: 1 },
};

const T = {
  title: { en: "The bill of one agent run", zh: "一次智能体运行的账单" },
  sub: { en: "Every call resends the whole history. Caching bills the repeated prefix at a tenth of the price or less; compaction shrinks the history once it passes a trigger.", zh: "每次调用都会重发全部历史。缓存让重复的前缀按十分之一甚至更低的价格计费；压缩在历史超过阈值后把它缩小。" },
  prefix: { en: "system + tools (tokens)", zh: "系统提示 + 工具（token）" },
  grow: { en: "added per step (tool result + reply)", zh: "每步新增（工具结果 + 回复）" },
  steps: { en: "steps", zh: "步数" },
  cache: { en: "prompt caching", zh: "提示缓存" },
  compact: { en: "compact at 90k", zh: "9 万时压缩" },
  plain: { en: "no caching", zh: "不缓存" },
  yours: { en: "your settings", zh: "你的设置" },
  last: { en: "last prompt", zh: "最后一次 prompt" },
  own: { en: "Our model of a run: fixed growth per step, 400 output tokens per step, a 5k-token summary after compaction.", zh: "本站的运行模型：每步固定增长、每步输出 400 token、压缩后保留 5 千 token 摘要。" },
};

const OUT = 400;
const SUMMARY = 5000;

function simulate({ model, prefix, grow, steps, cache, compact }) {
  const pr = MODELS[model];
  const mtok = (t) => t / 1e6;
  let history = 0;
  let prevPrompt = 0;
  let plainTotal = 0;
  let total = 0;
  const plain = [];
  const mine = [];
  let lastPrompt = 0;
  for (let s = 0; s < steps; s += 1) {
    let prompt = prefix + history;
    let compacted = false;
    if (compact && prompt > 90000) { history = SUMMARY; prompt = prefix + history; compacted = true; }
    const mult = prompt > 100000 ? pr.long : 1;
    // No caching and no compaction: the baseline.
    const plainPrompt = prefix + s * (grow + OUT);
    const plainMult = plainPrompt > 100000 ? pr.long : 1;
    plainTotal += (mtok(plainPrompt) * pr.in + mtok(OUT) * pr.out) * plainMult;
    plain.push(plainTotal);
    let cost;
    if (!cache) cost = mtok(prompt) * pr.in;
    else if (s === 0 || compacted) cost = mtok(prompt) * pr.write;
    else cost = mtok(Math.min(prevPrompt, prompt)) * pr.read + mtok(Math.max(0, prompt - prevPrompt)) * pr.write;
    total += (cost + mtok(OUT) * pr.out) * mult;
    mine.push(total);
    prevPrompt = prompt;
    lastPrompt = prompt;
    history += grow + OUT;
  }
  return { plain, mine, plainTotal, total, lastPrompt };
}

const money = (x) => (x < 1 ? `$${x.toFixed(4)}` : `$${x.toFixed(2)}`);

function Chart({ a, b }) {
  const W = 560; const H = 200; const pad = 34;
  const max = Math.max(...a, ...b, 1e-9);
  const pts = (arr) => arr.map((v, i) => `${pad + (i / Math.max(1, arr.length - 1)) * (W - pad - 8)},${H - pad - (v / max) * (H - pad - 10)}`).join(" ");
  return (
    <svg className="dg-svg chart-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="cumulative cost">
      <line x1={pad} y1={H - pad} x2={W - 8} y2={H - pad} className="dg-edge" />
      <line x1={pad} y1={10} x2={pad} y2={H - pad} className="dg-edge" />
      <polyline points={pts(a)} fill="none" stroke="var(--bad)" strokeWidth="2.4" />
      <polyline points={pts(b)} fill="none" stroke="var(--ok)" strokeWidth="2.4" />
      <text x={pad + 4} y={20} className="sub">{money(max)}</text>
      <text x={W - 10} y={H - pad + 16} textAnchor="end" className="sub">{a.length}</text>
    </svg>
  );
}

export default function CacheCost({ lang }) {
  const [model, setModel] = useState("haiku");
  const [prefix, setPrefix] = useState(8000);
  const [grow, setGrow] = useState(2000);
  const [steps, setSteps] = useState(40);
  const [cache, setCache] = useState(true);
  const [compact, setCompact] = useState(true);
  const r = useMemo(() => simulate({ model, prefix, grow, steps, cache, compact }), [model, prefix, grow, steps, cache, compact]);
  return (
    <div className="dg">
      <div className="dg-head">
        <div><h3>{L(T.title, lang)}</h3><p>{L(T.sub, lang)}</p></div>
        <div className="opts">
          {Object.entries(MODELS).map(([k, v]) => (
            <button key={k} className={`optbtn ${model === k ? "on" : ""}`} onClick={() => setModel(k)}>{v.name}</button>
          ))}
        </div>
      </div>
      <div className="split">
        <div className="sliders">
          <label className="sl"><span>{L(T.prefix, lang)}</span><input type="range" min="1000" max="40000" step="1000" value={prefix} onChange={(e) => setPrefix(Number(e.target.value))} /><b className="mono">{prefix.toLocaleString()}</b></label>
          <label className="sl"><span>{L(T.grow, lang)}</span><input type="range" min="200" max="12000" step="200" value={grow} onChange={(e) => setGrow(Number(e.target.value))} /><b className="mono">{grow.toLocaleString()}</b></label>
          <label className="sl"><span>{L(T.steps, lang)}</span><input type="range" min="5" max="200" step="5" value={steps} onChange={(e) => setSteps(Number(e.target.value))} /><b className="mono">{steps}</b></label>
          <div className="opts" style={{ marginTop: 8 }}>
            <button className={`optbtn ${cache ? "on" : ""}`} onClick={() => setCache((v) => !v)}>{cache ? "✓" : "○"} {L(T.cache, lang)}</button>
            <button className={`optbtn ${compact ? "on" : ""}`} onClick={() => setCompact((v) => !v)}>{compact ? "✓" : "○"} {L(T.compact, lang)}</button>
          </div>
        </div>
        <div>
          <Chart a={r.plain} b={r.mine} />
          <div className="legend">
            <span><i style={{ background: "var(--bad)" }} />{L(T.plain, lang)}: <b className="mono">{money(r.plainTotal)}</b></span>
            <span><i style={{ background: "var(--ok)" }} />{L(T.yours, lang)}: <b className="mono">{money(r.total)}</b></span>
            <span>{L(T.last, lang)}: <b className="mono">{Math.round(r.lastPrompt).toLocaleString()}</b></span>
          </div>
        </div>
      </div>
      <p className="tiny dim" style={{ marginTop: 10 }}>{L(T.own, lang)}</p>
    </div>
  );
}
