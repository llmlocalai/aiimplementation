"use client";
// The anatomy of a tool call as a sequence: harness, model and tools, with the real message shapes.
import { useState } from "react";
import { L, useStepper, StepControls, Dots } from "./util";

const LANES = [
  { id: "h", x: 90, en: "Harness", zh: "Harness" },
  { id: "m", x: 300, en: "Model", zh: "模型" },
  { id: "t", x: 510, en: "Tools", zh: "工具" },
];
const X = { h: 90, m: 300, t: 510 };

const STEPS = [
  { from: "h", to: "m", label: { en: "request: system + tools + messages", zh: "请求：系统提示 + 工具 + 消息" },
    code: `{\n  "tools": [\n    { "name": "Grep",\n      "description": "Search file contents with a regex...",\n      "input_schema": { "type": "object",\n        "properties": { "pattern": { "type": "string" } } } },\n    { "name": "Read", ... }, { "name": "Bash", ... }\n  ],\n  "messages": [ { "role": "user",\n    "content": "Why is the checkout total wrong?" } ]\n}`,
    note: { en: "Every tool is just a name, a description and a JSON schema placed in the request. The description is a prompt: it is the only thing that tells the model when this tool is the right one.", zh: "每个工具只是放在请求里的名称、描述和 JSON schema。描述本身就是提示词：它是告诉模型何时该用这个工具的唯一信息。" } },
  { from: "m", to: "h", label: { en: "response: tool_use ×2, stop_reason tool_use", zh: "响应：tool_use ×2，stop_reason 为 tool_use" },
    code: `{\n  "stop_reason": "tool_use",\n  "content": [\n    { "type": "text", "text": "Let me find where tax is applied." },\n    { "type": "tool_use", "id": "toolu_01",\n      "name": "Grep", "input": { "pattern": "applyTax" } },\n    { "type": "tool_use", "id": "toolu_02",\n      "name": "Read", "input": { "file_path": "src/cart/total.ts" } }\n  ]\n}`,
    note: { en: "The model writes structured intent, not actions. Two independent calls in one response run in parallel. The model has no access to your disk; it only ever sees what comes back.", zh: "模型写出的是结构化的意图，不是动作。一次响应里两个独立调用会并行执行。模型无法访问你的磁盘，它只能看到返回的内容。" } },
  { from: "h", to: "t", label: { en: "permission check, then execute", zh: "先检查权限，再执行" },
    code: `PreToolUse hooks     → may block (exit 2)\npermission rules     → deny › ask › allow\nmode / classifier    → manual, auto, plan…\nexecute Grep, Read   → in parallel`,
    note: { en: "Between intent and execution sits everything you control: hooks, permission rules, the permission mode. This is why the same model can be safe in one setup and dangerous in another.", zh: "在意图和执行之间，是一切由你掌控的东西：钩子、权限规则、权限模式。这就是为什么同一个模型在一种配置下安全、在另一种配置下危险。" } },
  { from: "t", to: "h", label: { en: "raw output (large output saved to disk)", zh: "原始输出（过大的输出写入磁盘）" },
    code: `src/cart/total.ts:42:  return round(subtotal - discount)\n\n// Read returned 180 lines (~2,400 tokens).\n// Since 2.1.2, outputs too large for context are\n// persisted to a file and referenced, not truncated.`,
    note: { en: "Tool output is the largest and least controlled input to the model. Good tools return high-signal, token-efficient results; huge outputs go to a file the model can page through.", zh: "工具输出是模型最大、也最不受控的输入。好的工具返回高信号、省 token 的结果；巨大的输出会写入文件，让模型分页读取。" } },
  { from: "h", to: "m", label: { en: "tool_result blocks appended, call again", zh: "追加 tool_result 块，再次调用" },
    code: `{ "role": "user", "content": [\n  { "type": "tool_result", "tool_use_id": "toolu_01",\n    "content": "src/cart/total.ts:42: return round(...)" },\n  { "type": "tool_result", "tool_use_id": "toolu_02",\n    "content": "1  import { tax } from './tax'\\n..." }\n] }`,
    note: { en: "Results return as a user turn, matched by tool_use_id. An error is also just a result: \"command not found\" goes back in the same way, and the model adapts.", zh: "结果以 user 回合返回，用 tool_use_id 一一对应。错误也只是一种结果：“command not found”以同样方式返回，模型随之调整。" } },
  { from: "m", to: "h", label: { en: "answer, stop_reason end_turn", zh: "回答，stop_reason 为 end_turn" },
    code: `{\n  "stop_reason": "end_turn",\n  "content": [ { "type": "text",\n    "text": "Tax is never added after the discount (total.ts:42)." } ]\n}`,
    note: { en: "No tool_use means the turn is over. The loop is nothing more than this exchange repeated until the model stops asking for tools.", zh: "没有 tool_use 就意味着这一回合结束。循环不过是把这个交换重复下去，直到模型不再请求工具。" } },
];

const DEFERRED = {
  en: "Tool search: with many MCP tools, only names load. The model calls ToolSearch to fetch a full definition when it needs one. Since 2.1.7 this turns on automatically when tool descriptions exceed 10% of the context window.",
  zh: "工具搜索：MCP 工具很多时只加载名称。模型需要时调用 ToolSearch 取回完整定义。自 2.1.7 起，当工具描述超过上下文窗口的 10% 时会自动开启。",
};

export default function ToolCallAnatomy({ lang }) {
  const st = useStepper(STEPS.length, 3600);
  const [deferred, setDeferred] = useState(false);
  const cur = STEPS[st.i];
  const y0 = 70; const gap = 48;
  return (
    <div className="dg" style={{ "--c": "var(--c2)" }}>
      <div className="dg-head">
        <div>
          <h3>{lang === "zh" ? "一次工具调用的解剖" : "Anatomy of a tool call"}</h3>
          <p>{lang === "zh" ? "真实的消息结构：工具定义、tool_use、权限检查、tool_result。" : "The real message shapes: definitions, tool_use, the permission check, tool_result."}</p>
        </div>
        <StepControls st={st} count={STEPS.length} lang={lang} />
      </div>
      <div className="split">
        <div className="lane-scroll">
          <svg viewBox="0 0 600 380" className="dg-svg" role="img" aria-label="Tool call sequence">
            <defs><marker id="tc-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--c2)" /></marker></defs>
            {LANES.map((ln) => (
              <g key={ln.id}>
                <rect x={ln.x - 64} y="14" width="128" height="34" rx="10" className="dg-box" />
                <text x={ln.x} y="36" textAnchor="middle" className="lab">{L(ln, lang)}</text>
                <line x1={ln.x} y1="48" x2={ln.x} y2="370" stroke="var(--border-strong)" strokeDasharray="4 5" />
              </g>
            ))}
            {STEPS.map((s, k) => {
              const y = y0 + k * gap + 14;
              const on = k === st.i; const past = k < st.i;
              return (
                <g key={k} opacity={on ? 1 : past ? 0.55 : 0.18} style={{ cursor: "pointer" }} onClick={() => st.go(k)}>
                  <line x1={X[s.from]} y1={y} x2={X[s.to] + (X[s.to] > X[s.from] ? -6 : 6)} y2={y} stroke={on ? "var(--c2)" : "var(--text-3)"} strokeWidth={on ? 2.6 : 1.6} markerEnd="url(#tc-a)" className={on ? "dg-edge on" : ""} />
                  <text x={(X[s.from] + X[s.to]) / 2} y={y - 8} textAnchor="middle" className="sub" style={{ fill: on ? "var(--text)" : undefined, paintOrder: "stroke", stroke: "var(--bg-2)", strokeWidth: 4 }}>{L(s.label, lang)}</text>
                </g>
              );
            })}
          </svg>
        </div>
        <div className="codebox" style={{ marginTop: 0 }}>
          <div className="codebox-bar"><span>{st.i === 2 ? "harness" : st.i === 3 ? "tool output" : "messages API"}</span></div>
          <pre style={{ minHeight: 250 }}>{cur.code}</pre>
        </div>
      </div>
      <div className="dg-note">{L(cur.note, lang)}</div>
      <div className="row between" style={{ marginTop: 10 }}>
        <Dots st={st} count={STEPS.length} />
        <button className={`optbtn ${deferred ? "on" : ""}`} onClick={() => setDeferred((d) => !d)}>
          {lang === "zh" ? "200 个工具时会怎样？" : "What if there are 200 tools?"}
        </button>
      </div>
      {deferred && <div className="dg-note" style={{ minHeight: 0 }}>{L(DEFERRED, lang)}</div>}
    </div>
  );
}
