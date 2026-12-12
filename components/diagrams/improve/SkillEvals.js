"use client";
// A skill rewritten from its own failures, version by version. Each rewrite is scored on the cases it
// learned from AND on held-out cases it never saw, against a no-skill baseline. Numbers are illustrative.
import { useState } from "react";
import { L } from "../util";

const BASE = 52;
const VERS = [
  { v: "v1", train: 61, held: 58, trig: 70,
    fail: { en: "Skipped the Chinese page in 4 of 10 runs.", zh: "10 次运行里有 4 次漏掉了中文页面。" },
    edit: { en: "First draft: \"Screenshot the home page and a concept page.\"", zh: "初稿：“给首页和一个概念页截图。”" } },
  { v: "v2", train: 78, held: 74, trig: 72,
    fail: { en: "Missed failures that only show at 390 px wide.", zh: "漏掉了只在 390 px 宽度下出现的问题。" },
    edit: { en: "Added: both languages, explicitly, with a check that the ZH page has Chinese text.", zh: "新增：明确要求两种语言，并检查中文页确实有中文。" } },
  { v: "v3", train: 93, held: 71, trig: 73, overfit: true,
    fail: { en: "Held-out score fell: the rewrite hard-coded the three page names from the failing cases.", zh: "留出分数下降：这次改写把失败用例里的三个页面名写死了。" },
    edit: { en: "Added: \"Check /en/loop/the-loop, /zh/loop/memory and /en/how at 390 px.\"", zh: "新增：“在 390 px 下检查 /en/loop/the-loop、/zh/loop/memory 和 /en/how。”" } },
  { v: "v4", train: 90, held: 88, trig: 91,
    fail: { en: "None new. Description now says when to use it, so it triggers before commits.", zh: "没有新的失败。描述里写明了何时使用，所以会在提交前被触发。" },
    edit: { en: "Replaced the page list with a rule (every route, both widths) and rewrote the description.", zh: "用一条规则（每个路由、两种宽度）替换了页面清单，并重写了描述。" } },
];

function Bar({ label, v, c, note }) {
  return (
    <div className="bar-row" style={{ "--c": c }}>
      <span className="small">{label}</span>
      <span className="track"><i style={{ width: `${v}%` }} /></span>
      <span className="v small">{v}%{note}</span>
    </div>
  );
}

export default function SkillEvals({ lang }) {
  const [i, setI] = useState(0);
  const zh = lang === "zh";
  const cur = VERS[i];
  return (
    <div className="dg" style={{ "--c": "var(--c3)" }}>
      <div className="dg-head">
        <div>
          <h3>{zh ? "一个 verify 技能，从自己的失败中改写四次" : "A verify skill, rewritten four times from its own failures"}</h3>
          <p>{zh ? "每一版都用两组用例打分：它从中学习的失败用例，以及从未见过的留出用例。基线是不用技能。数字为示意。" : "Every version is scored on two sets: the failing cases it learned from, and held-out cases it never saw. The baseline is no skill at all. Numbers are illustrative."}</p>
        </div>
        <div className="dg-ctrl">
          <button className="btn sm" onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0}>←</button>
          <button className="btn sm primary" onClick={() => setI(Math.min(VERS.length - 1, i + 1))} disabled={i === VERS.length - 1}>{zh ? "跑评测并改写 →" : "Run evals and rewrite →"}</button>
        </div>
      </div>
      <div className="opts" style={{ marginBottom: 14 }}>
        {VERS.map((x, k) => <button key={x.v} className={`optbtn ${k === i ? "on" : ""}`} onClick={() => setI(k)}>{x.v}{x.overfit ? " ⚠" : ""}</button>)}
      </div>
      <div className="bars">
        <Bar label={zh ? "不用技能（基线）" : "No skill (baseline)"} v={BASE} c="var(--text-3)" />
        <Bar label={zh ? "学习用例" : "Cases it learned from"} v={cur.train} c="var(--c3)" />
        <Bar label={zh ? "留出用例" : "Held-out cases"} v={cur.held} c={cur.overfit ? "var(--bad)" : "var(--ok)"} note={i > 0 ? ` ${cur.held - VERS[i - 1].held >= 0 ? "▲" : "▼"}` : ""} />
        <Bar label={zh ? "该触发时触发" : "Triggers when it should"} v={cur.trig} c="var(--accent)" />
      </div>
      <div className="grid g2" style={{ marginTop: 14 }}>
        <div className="card" style={{ padding: 14 }}><div className="eyebrow" style={{ color: "var(--bad)" }}>{zh ? "暴露的失败" : "Failure it exposed"}</div><p className="small" style={{ margin: "6px 0 0" }}>{L(cur.fail, lang)}</p></div>
        <div className="card" style={{ padding: 14 }}><div className="eyebrow" style={{ color: "var(--ok)" }}>{zh ? "这一版的改动" : "What this version changed"}</div><p className="small" style={{ margin: "6px 0 0" }}>{L(cur.edit, lang)}</p></div>
      </div>
      <div className="dg-note">
        {cur.overfit
          ? (zh ? "v3 是最危险的一版：学习用例 93%，看起来是最好的成绩。但留出用例反而下降了，因为改写记住了答案，而不是学会了规则。只看学习用例的话，你会发布它。" : "v3 is the dangerous one: 93% on the cases it learned from looks like the best score yet. Held-out fell, because the rewrite memorized the answers instead of learning the rule. Judge it only on its training cases and you ship it.")
          : i === 3
            ? (zh ? "v4 在两组用例上都高，而且触发率从 73% 升到 91%：很多技能的问题不在内容，而在描述没写清楚什么时候该用它。" : "v4 is high on both sets, and triggering jumped from 73% to 91%: many skill problems are not in the body but in a description that never says when to use it.")
            : (zh ? "每次改写只针对一个被测出来的失败，然后在两组用例上重新打分。" : "Each rewrite targets one measured failure, then both sets are scored again.")}
      </div>
    </div>
  );
}
