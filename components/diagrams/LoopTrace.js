"use client";
// One real-shaped session, turn by turn: what the model emits, what the harness runs, and how context grows.
import { L, useStepper, StepControls, Dots, fmt } from "./util";

const K = { you: "var(--accent)", model: "var(--brand)", tool: "var(--c4)", text: "var(--c3)", hook: "var(--warn)" };
const PH = {
  gather: { en: "Gather context", zh: "收集上下文" },
  act: { en: "Take action", zh: "采取行动" },
  verify: { en: "Verify", zh: "验证" },
  done: { en: "Done", zh: "完成" },
};

const STEPS = [
  { ph: "gather", k: "you", tag: "user", tok: 7400, call: 0,
    msg: { en: "Fix the failing checkout test.", zh: "修复失败的 checkout 测试。" },
    note: { en: "Before your words arrive, the request already holds the system prompt, tool definitions, CLAUDE.md and memory (about 7,400 tokens here). Your prompt is appended, and the harness makes the first API call.", zh: "在你的话到达之前，请求里已经有系统提示词、工具定义、CLAUDE.md 和记忆（这里约 7,400 token）。你的提示被追加进去，harness 发起第一次 API 调用。" } },
  { ph: "gather", k: "model", tag: "tool_use", tok: 60, call: 1,
    msg: { en: "Bash · npm test -- checkout", zh: "Bash · npm test -- checkout" },
    note: { en: "The model does not run anything. It returns a tool_use block and stops (stop_reason: tool_use). It chose to look before touching code, because nothing in context says what is broken yet.", zh: "模型自己不执行任何东西。它返回一个 tool_use 块然后停下（stop_reason: tool_use）。它选择先看再改代码，因为上下文里还没有任何信息说明哪里坏了。" } },
  { ph: "gather", k: "tool", tag: "tool_result", tok: 900, call: 1,
    msg: { en: "FAIL checkout.spec · expected total 108.00, received 100.00", zh: "FAIL checkout.spec · 期望总额 108.00，实际 100.00" },
    note: { en: "The harness checks permissions, runs the command and appends the output as a tool_result. Then it sends the whole conversation back to the model. Every turn re-reads everything above.", zh: "harness 检查权限、执行命令，把输出作为 tool_result 追加进去，然后把整段对话重新发给模型。每一轮都会重新读取上面的全部内容。" } },
  { ph: "gather", k: "model", tag: "tool_use ×2", tok: 80, call: 2,
    msg: { en: "Grep · applyTax   +   Read · src/cart/total.ts", zh: "Grep · applyTax   +   Read · src/cart/total.ts" },
    note: { en: "Two independent lookups in one response: parallel tool calls. The 8.00 gap looks like missing tax, so the model searches for the tax code and reads the file that computes the total.", zh: "一次响应里两个互不依赖的查找：并行工具调用。差额 8.00 像是漏算了税，所以模型搜索税费代码并读取计算总额的文件。" } },
  { ph: "gather", k: "tool", tag: "tool_result ×2", tok: 2600, call: 2,
    msg: { en: "total.ts:42 · return round(subtotal - discount)  // tax never added", zh: "total.ts:42 · return round(subtotal - discount)  // 从未加税" },
    note: { en: "File reads are the biggest context cost in most sessions. This one file added about 2,400 tokens that every later turn pays to re-read.", zh: "在大多数会话里，读文件是最大的上下文开销。这一个文件就增加了约 2,400 token，之后每一轮都要为重读它付费。" } },
  { ph: "act", k: "model", tag: "tool_use", tok: 220, call: 3,
    msg: { en: "Edit · total.ts: return round(subtotal - discount + tax(subtotal - discount))", zh: "Edit · total.ts：return round(subtotal - discount + tax(subtotal - discount))" },
    note: { en: "Only now does it act, and the action is small. With interleaved thinking the model reasons between tool calls, so the edit is informed by both results.", zh: "直到这时它才行动，而且动作很小。有了交错思考（interleaved thinking），模型在工具调用之间推理，所以这次编辑同时参考了两个结果。" } },
  { ph: "act", k: "hook", tag: "hook", tok: 120, call: 3,
    msg: { en: "PostToolUse hook · prettier --write total.ts ✓", zh: "PostToolUse 钩子 · prettier --write total.ts ✓" },
    note: { en: "A hook you configured ran after the edit. The model did not decide this; the harness guarantees it at a fixed point in the loop.", zh: "你配置的钩子在编辑之后运行。这不是模型决定的；harness 在循环的固定节点保证它执行。" } },
  { ph: "verify", k: "model", tag: "tool_use", tok: 50, call: 4,
    msg: { en: "Bash · npm test", zh: "Bash · npm test" },
    note: { en: "Verify is a phase, not a promise. The model runs the full suite, not just the one test, because the change touches every order total.", zh: "验证是一个阶段，而不是一句承诺。模型运行完整的测试套件而不只是那一个测试，因为这次改动影响所有订单总额。" } },
  { ph: "verify", k: "tool", tag: "tool_result", tok: 1200, call: 4,
    msg: { en: "PASS · 42 tests, 0 failures", zh: "PASS · 42 个测试，0 失败" },
    note: { en: "Evidence comes back from the world, not from the model's opinion of its own work. This is the signal that ends the loop honestly.", zh: "证据来自真实环境，而不是模型对自己工作的评价。这才是诚实地结束循环的信号。" } },
  { ph: "done", k: "text", tag: "text · end_turn", tok: 300, call: 5,
    msg: { en: "Fixed: tax was never added after the discount. All 42 tests pass.", zh: "已修复：折扣后从未加税。42 个测试全部通过。" },
    note: { en: "The model answers without a tool call (stop_reason: end_turn), so the harness stops looping. Five model calls, four tool rounds, about 13,000 tokens. You could have pressed Esc or typed a correction at any point.", zh: "模型这次没有调用工具（stop_reason: end_turn），于是 harness 停止循环。共 5 次模型调用、4 轮工具、约 13,000 token。期间你随时可以按 Esc 或输入纠正。" } },
];

const POS = { gather: [180, 62], act: [292, 250], verify: [68, 250] };

function Ring({ ph, lang }) {
  const arc = (a, b) => {
    const r = 118; const cx = 180; const cy = 180;
    const p = (d) => [cx + r * Math.cos((d - 90) * Math.PI / 180), cy + r * Math.sin((d - 90) * Math.PI / 180)];
    const [x1, y1] = p(a); const [x2, y2] = p(b);
    return `M${x1},${y1} A${r},${r} 0 0 1 ${x2},${y2}`;
  };
  const seg = [["gather", 18, 102], ["act", 138, 222], ["verify", 258, 342]];
  return (
    <svg viewBox="0 0 360 360" className="dg-svg" role="img" aria-label="Gather, act, verify loop">
      <defs><marker id="lt-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--text-3)" /></marker></defs>
      <circle cx="180" cy="180" r="150" fill="none" stroke="var(--border)" strokeDasharray="2 6" />
      <text x="180" y="22" textAnchor="middle" className="sub mono">{lang === "zh" ? "HARNESS（工具 · 权限 · 上下文）" : "HARNESS (tools · permissions · context)"}</text>
      {seg.map(([k, a, b]) => (
        <path key={k} d={arc(a, b)} className={`dg-edge ${ph === k ? "on" : ""}`} markerEnd="url(#lt-a)" />
      ))}
      <circle cx="180" cy="180" r="50" className={`dg-box ${ph === "done" ? "on" : ""}`} />
      <text x="180" y="176" textAnchor="middle" className="lab">{lang === "zh" ? "模型" : "Model"}</text>
      <text x="180" y="194" textAnchor="middle" className="sub">{lang === "zh" ? "决定下一步" : "decides next step"}</text>
      {Object.entries(POS).map(([k, [x, y]]) => (
        <g key={k}>
          <rect x={x - 62} y={y - 20} width="124" height="40" rx="12" className={`dg-box ${ph === k ? "on" : ""}`} />
          <text x={x} y={y + 5} textAnchor="middle" className="lab">{L(PH[k], lang)}</text>
        </g>
      ))}
    </svg>
  );
}

export default function LoopTrace({ lang }) {
  const st = useStepper(STEPS.length, 3200);
  const cur = STEPS[st.i];
  const shown = STEPS.slice(0, st.i + 1);
  const total = shown.reduce((a, s) => a + s.tok, 0);
  return (
    <div className="dg" style={{ "--c": "var(--c1)" }}>
      <div className="dg-head">
        <div>
          <h3>{lang === "zh" ? "一次真实形态的会话，一轮一轮地看" : "One session, turn by turn"}</h3>
          <p>{lang === "zh" ? "“修复失败的测试”在循环里实际发生了什么：模型输出什么、harness 执行什么、上下文如何增长。" : "What “fix the failing test” really is inside the loop: what the model emits, what the harness runs, how context grows."}</p>
        </div>
        <StepControls st={st} count={STEPS.length} lang={lang} />
      </div>
      <div className="split">
        <div>
          <Ring ph={cur.ph} lang={lang} />
        </div>
        <div>
          <div className="row between tiny mono" style={{ marginBottom: 6 }}>
            <span className="dim">{lang === "zh" ? "上下文" : "Context"}: <b style={{ color: "var(--text)" }}>{fmt(total)}</b> tokens</span>
            <span className="dim">{lang === "zh" ? "模型调用" : "Model calls"}: <b style={{ color: "var(--text)" }}>{cur.call}</b></span>
          </div>
          <div className="meter" style={{ marginBottom: 12 }}>
            <i style={{ width: `${Math.min(100, (total / 14000) * 100)}%`, background: "linear-gradient(90deg, var(--c1), var(--c3))" }} />
          </div>
          <div className="msgs">
            {shown.slice(-6).map((s, k, arr) => (
              <div key={`${st.i}-${k}`} className={`msg ${k === arr.length - 1 ? "new" : ""}`} style={{ "--k": K[s.k] }}>
                <b>{s.tag}</b>{L(s.msg, lang)}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="dg-note"><b>{L(PH[cur.ph], lang)}.</b> {L(cur.note, lang)}</div>
      <Dots st={st} count={STEPS.length} />
    </div>
  );
}
