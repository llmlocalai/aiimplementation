"use client";
// The context window filling over one session, using the example session from the Claude Code docs.
import { L, useStepper, StepControls, Dots, fmt } from "./util";

const CAT = {
  start: { c: "var(--text-3)", en: "Loaded before you type", zh: "开口前已加载" },
  you: { c: "var(--accent)", en: "Your prompts", zh: "你的提示" },
  files: { c: "var(--c3)", en: "File reads", zh: "读取的文件" },
  rules: { c: "var(--warn)", en: "Rules and hook output", zh: "规则与钩子输出" },
  tools: { c: "var(--c4)", en: "Other tool output", zh: "其他工具输出" },
  claude: { c: "var(--brand)", en: "Claude's own output", zh: "Claude 自己的输出" },
  skill: { c: "var(--c5)", en: "Invoked skill body", zh: "已调用的技能正文" },
  summary: { c: "var(--c7)", en: "Compaction summary", zh: "压缩摘要" },
};

// Token counts from the docs' "Explore the context window" example (illustrative there too).
const PHASES = [
  { t: { en: "Before you type", zh: "开口之前" },
    add: [["start", 7850, { en: "System prompt 4,200 · CLAUDE.md files 2,120 · MEMORY.md 680 · skill descriptions 450 · environment 280 · MCP tool names 120", zh: "系统提示 4,200 · CLAUDE.md 文件 2,120 · MEMORY.md 680 · 技能描述 450 · 环境信息 280 · MCP 工具名 120" }]],
    note: { en: "Almost 8,000 tokens are spent before you say anything. Your project CLAUDE.md (1,800 here) is the biggest part you control. MCP tools cost only their names until used.", zh: "你还没说话就已经用掉近 8,000 token。项目 CLAUDE.md（这里 1,800）是你能控制的最大一块。MCP 工具在被使用前只占用名称。" } },
  { t: { en: "First prompt", zh: "第一个提示" },
    add: [["you", 45, { en: "“Fix the token refresh bug in auth”", zh: "“修复 auth 里的 token 刷新 bug”" }]],
    note: { en: "Your prompt is tiny next to everything around it. What you type steers; what is loaded decides what Claude can see.", zh: "和周围的一切相比，你的提示很小。你输入的内容负责引导，而加载的内容决定 Claude 能看到什么。" } },
  { t: { en: "As Claude works", zh: "Claude 工作中" },
    add: [["files", 6900, { en: "4 files read: auth.ts 2,400 · middleware.ts 1,800 · auth.test.ts 1,600 · tokens.ts 1,100", zh: "读取 4 个文件：auth.ts 2,400 · middleware.ts 1,800 · auth.test.ts 1,600 · tokens.ts 1,100" }],
      ["rules", 890, { en: "path rules load with matching files (670) · Prettier hook output (220)", zh: "匹配文件时加载路径规则（670）· Prettier 钩子输出（220）" }],
      ["tools", 1800, { en: "search 600 · npm test output 1,200", zh: "搜索 600 · npm test 输出 1,200" }],
      ["claude", 2200, { en: "analysis 800 · two edits 1,000 · summary 400", zh: "分析 800 · 两次编辑 1,000 · 总结 400" }]],
    note: { en: "File reads dominate. Each one stays in the window and is re-read on every later turn, which is why reading whole files \"just in case\" is expensive.", zh: "读文件占了大头。每个文件都留在窗口里，之后每一轮都会被重读，所以“以防万一”读整个文件代价很高。" } },
  { t: { en: "Follow-up via subagent", zh: "通过子智能体追问" },
    add: [["you", 40, { en: "follow-up prompt", zh: "追问" }], ["claude", 1280, { en: "call to subagent 80 · response 1,200", zh: "调用子智能体 80 · 回答 1,200" }], ["tools", 420, { en: "subagent's summary only", zh: "只有子智能体的摘要" }]],
    side: 9890,
    note: { en: "The research ran in a separate window that used 9,890 tokens. Only a 420-token summary came back. That ratio is the whole point of subagents.", zh: "调研在另一个窗口里运行，用了 9,890 token，只带回一份 420 token 的摘要。这个比例正是子智能体存在的意义。" } },
  { t: { en: "End of session", zh: "会话结束" },
    add: [["tools", 180, { en: "!git status", zh: "!git status" }], ["skill", 620, { en: "/commit-push skill body", zh: "/commit-push 技能正文" }]],
    note: { en: "22,225 tokens in use. A skill's body only entered context when it was invoked; before that, only its description was there.", zh: "此时使用 22,225 token。技能正文只在被调用时才进入上下文；在此之前只有它的描述。" } },
];

const AFTER = { start: 7850, summary: 1725, files: 6900, skill: 620 };
const SURVIVE = {
  en: ["System prompt, CLAUDE.md, unscoped rules and MEMORY.md reload from disk", "Up to 5 recently edited files come back (text or path)", "Invoked skills re-attach: 5,000 tokens each, 25,000 total", "Path-scoped rules and nested CLAUDE.md reload only on demand", "Early instructions from chat are summarized: put lasting rules in CLAUDE.md"],
  zh: ["系统提示、CLAUDE.md、无路径限定的规则和 MEMORY.md 从磁盘重新加载", "最多 5 个最近编辑的文件回来（全文或路径）", "已调用的技能重新附加：每个 5,000 token，总计 25,000", "路径规则和子目录 CLAUDE.md 只在需要时重新加载", "聊天早期的指令会被摘要：长期规则请放进 CLAUDE.md"],
};

const SCALE = 25000;

function Stack({ parts }) {
  return (
    <div className="meter" style={{ height: 30, borderRadius: 10 }}>
      {Object.entries(parts).filter(([, v]) => v > 0).map(([k, v]) => (
        <i key={k} title={`${k} ${v}`} style={{ width: `${(v / SCALE) * 100}%`, background: CAT[k].c }} />
      ))}
    </div>
  );
}

export default function ContextFill({ lang }) {
  const count = PHASES.length + 1;
  const st = useStepper(count, 3400);
  const compacted = st.i === PHASES.length;
  const parts = compacted
    ? AFTER
    : PHASES.slice(0, st.i + 1).flatMap((p) => p.add).reduce((acc, [k, v]) => ({ ...acc, [k]: (acc[k] || 0) + v }), {});
  const total = Object.values(parts).reduce((a, b) => a + b, 0);
  const phase = PHASES[Math.min(st.i, PHASES.length - 1)];
  const side = !compacted && st.i >= 3 ? 9890 : 0;
  return (
    <div className="dg" style={{ "--c": "var(--c3)" }}>
      <div className="dg-head">
        <div>
          <h3>{lang === "zh" ? "上下文窗口如何被填满" : "How the context window fills"}</h3>
          <p>{lang === "zh" ? "数字取自 Claude Code 文档中的示例会话。最后一步运行 /compact。" : "Numbers from the example session in the Claude Code docs. The last step runs /compact."}</p>
        </div>
        <StepControls st={st} count={count} lang={lang} />
      </div>
      <div className="row between" style={{ marginBottom: 8 }}>
        <b>{compacted ? (lang === "zh" ? "运行 /compact 之后" : "After /compact") : L(phase.t, lang)}</b>
        <span className="mono small"><b style={{ fontSize: "1.3rem" }}>{fmt(total)}</b> <span className="dim">tokens</span></span>
      </div>
      <Stack parts={parts} />
      <div className="row between tiny dim mono" style={{ marginTop: 4 }}><span>0</span><span>12,500</span><span>25,000</span></div>
      {side > 0 && (
        <div style={{ marginTop: 10 }}>
          <div className="tiny dim" style={{ marginBottom: 4 }}>{lang === "zh" ? "子智能体自己的窗口（不计入你的）" : "Subagent's own window (not in yours)"}: <b className="mono" style={{ color: "var(--text)" }}>{fmt(side)}</b></div>
          <div className="meter" style={{ height: 14 }}><i style={{ width: `${(side / SCALE) * 100}%`, background: "repeating-linear-gradient(45deg, var(--c4), var(--c4) 6px, transparent 6px, transparent 10px)" }} /></div>
        </div>
      )}
      <div className="legend">
        {Object.entries(CAT).filter(([k]) => parts[k]).map(([k, v]) => <span key={k}><i style={{ background: v.c }} />{L(v, lang)} · {fmt(parts[k])}</span>)}
      </div>
      <div className="dg-note">
        {compacted ? (
          <>
            <b>{lang === "zh" ? "22,225 → 17,095 token。" : "22,225 → 17,095 tokens."}</b>{" "}
            {lang === "zh" ? "对话被一份 1,725 token 的摘要替代。保留下来的：" : "The conversation became a 1,725-token summary. What survives:"}
            <ul style={{ margin: "8px 0 0", paddingLeft: 18 }}>{SURVIVE[lang === "zh" ? "zh" : "en"].map((x) => <li key={x}>{x}</li>)}</ul>
          </>
        ) : (
          <>
            <ul style={{ margin: "0 0 8px", paddingLeft: 18 }}>{phase.add.map(([k, , d]) => <li key={k}><span style={{ color: CAT[k].c, fontWeight: 700 }}>{L(CAT[k], lang)}</span>: {L(d, lang)}</li>)}</ul>
            {L(phase.note, lang)}
          </>
        )}
      </div>
      <Dots st={st} count={count} />
    </div>
  );
}
