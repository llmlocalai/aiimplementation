"use client";
// Scaffolding that Anthropic's own harnesses carried, and the model generation at which it was removed.
// Each row is sourced; the "remaining" count is this site's own reading of those sources.
import { useState } from "react";
import { L } from "../util";

const GENS = [
  { id: 0, t: { en: "Sonnet 4.5", zh: "Sonnet 4.5" }, d: "2025" },
  { id: 1, t: { en: "Opus 4.5", zh: "Opus 4.5" }, d: "2025-11" },
  { id: 2, t: { en: "Opus 4.6", zh: "Opus 4.6" }, d: "2026-02" },
  { id: 3, t: { en: "Claude 5", zh: "Claude 5" }, d: "2026-07" },
  { id: 4, t: { en: "Opus 5.5", zh: "Opus 5.5" }, d: "2026-12" },
];

// gone: index of the generation where it was removed (Infinity = still kept)
const ITEMS = [
  { gone: 1, t: { en: "Context resets between sessions", zh: "会话之间重置上下文" }, n: { en: "Sonnet 4.5 showed \"context anxiety\" near a full window; with Opus 4.5, automatic compaction was enough.", zh: "Sonnet 4.5 在窗口快满时出现“上下文焦虑”；到 Opus 4.5，自动压缩就够了。" }, src: "harness design · 2026-03-24" },
  { gone: 2, t: { en: "Sprint-by-sprint decomposition", zh: "按冲刺拆分任务" }, n: { en: "Opus 4.6 held a whole build without being cut into sprints, so the sprint structure was removed.", zh: "Opus 4.6 不用拆成冲刺也能完成整个构建，于是冲刺结构被移除。" }, src: "harness design · 2026-03-24" },
  { gone: 2, t: { en: "Evaluator after every sprint", zh: "每个冲刺后都评估" }, n: { en: "Moved to one final pass, worth it only for tasks at the edge of what the model can do.", zh: "改为最后一次性评估，只对模型能力边缘的任务才值得。" }, src: "harness design · 2026-03-24" },
  { gone: 3, t: { en: "Most of Claude Code's system prompt", zh: "Claude Code 系统提示词的大部分" }, n: { en: "Over 80% removed for Claude 5 models with no measurable loss on coding evals.", zh: "为 Claude 5 代模型删掉了 80% 以上，编码评测没有可测量的下降。" }, src: "claude.dev · 2026-07-24" },
  { gone: 3, t: { en: "Verify and review rules inline in the prompt", zh: "写在提示词里的验证和审查规则" }, n: { en: "Moved into skills that load only when needed (progressive disclosure).", zh: "移入按需加载的技能（渐进式披露）。" }, src: "claude.dev · 2026-07-24" },
  { gone: 4, t: { en: "A reviewer on every tool call", zh: "每次工具调用都审查" }, n: { en: "+89% cost per ticket, no accuracy gain. Replaced by one completion check at the end.", zh: "单张工单成本 +89%，准确率没有提升。改为结尾一次完成检查。" }, src: "claude.dev · 2026-12-08" },
  { gone: 4, t: { en: "Mandatory delegation to subagents", zh: "强制委派给子智能体" }, n: { en: "+55% cost per ticket, no accuracy gain.", zh: "单张工单成本 +55%，准确率没有提升。" }, src: "claude.dev · 2026-12-08" },
  { gone: Infinity, t: { en: "A planner that writes the spec", zh: "先写规格的规划者" }, n: { en: "Kept: without it the generator under-scoped the app.", zh: "保留：没有它，生成者会把应用做小。" }, src: "harness design · 2026-03-24" },
  { gone: Infinity, t: { en: "One real completion check", zh: "一次真实的完成检查" }, n: { en: "Kept: tests, a screenshot or /goal at the end. Evidence still decides done.", zh: "保留：结尾的测试、截图或 /goal。“完成”仍由证据决定。" }, src: "claude.dev · 2026-11-16" },
];

export default function ShrinkingHarness({ lang }) {
  const [g, setG] = useState(0);
  const [sel, setSel] = useState(3);
  const zh = lang === "zh";
  const kept = ITEMS.filter((it) => it.gone > g).length;
  return (
    <div className="dg" style={{ "--c": "var(--c7)" }}>
      <div className="dg-head">
        <div>
          <h3>{zh ? "随着模型变强，harness 在变小" : "As the model improves, the harness shrinks"}</h3>
          <p>{zh ? "选择一代模型，看 Anthropic 自己的 harness 里还剩哪些脚手架。每一行都有来源；“剩余数量”是本站根据这些来源的推算。" : "Pick a model generation and see which scaffolding Anthropic's own harnesses still carried. Every row is sourced; the remaining count is this site's own reading of those sources."}</p>
        </div>
      </div>
      <div className="opts" style={{ marginBottom: 14 }}>
        {GENS.map((x) => <button key={x.id} className={`optbtn ${x.id === g ? "on" : ""}`} onClick={() => setG(x.id)}>{L(x.t, lang)} <span className="dim tiny">{x.d}</span></button>)}
      </div>
      <div className="split">
        <div className="notes-list">
          {ITEMS.map((it, k) => {
            const gone = it.gone <= g;
            return (
              <button key={k} className={`note-item ${gone ? "gone" : ""}`} onClick={() => setSel(k)} style={{ cursor: "pointer", textAlign: "left", borderColor: sel === k ? "var(--c)" : undefined, color: "var(--text)" }}>
                <span className="tag2" style={{ color: gone ? "var(--bad)" : "var(--ok)", border: `1px solid ${gone ? "var(--bad)" : "var(--ok)"}` }}>{gone ? (zh ? "已移除" : "removed") : (zh ? "保留" : "kept")}</span>
                <span style={{ flex: 1 }}>{L(it.t, lang)}</span>
              </button>
            );
          })}
        </div>
        <div>
          <div className="card" style={{ padding: 16 }}>
            <div className="eyebrow">{zh ? "剩余脚手架" : "Scaffolding remaining"} · <span style={{ color: "var(--warn)" }}>{zh ? "本站推算" : "our reading"}</span></div>
            <div className="row" style={{ marginTop: 8, alignItems: "baseline" }}>
              <b style={{ fontFamily: "var(--display)", fontSize: "2.4rem", color: "var(--c)" }}>{kept}</b><span className="muted">/ {ITEMS.length}</span>
            </div>
            <div className="meter"><i style={{ width: `${(kept / ITEMS.length) * 100}%`, background: "var(--c)" }} /></div>
          </div>
          <div className="dg-note">
            <b>{L(ITEMS[sel].t, lang)}</b> · {L(ITEMS[sel].n, lang)} <span className="tiny dim mono">({ITEMS[sel].src})</span>
          </div>
          <p className="small muted" style={{ marginTop: 10 }}>{zh ? "规律：每一行脚手架都曾经是在弥补某个模型弱点。弱点消失后，它就只剩成本。最后保留下来的，是那些提供外部信号的部分：规格和真实检查。" : "The pattern: every row was once a patch for a model weakness. When the weakness goes away, only the cost remains. What survives is the part that supplies an outside signal: the spec and the real check."}</p>
        </div>
      </div>
    </div>
  );
}
