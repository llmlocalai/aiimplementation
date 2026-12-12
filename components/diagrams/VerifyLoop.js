"use client";
// Two halves: the honest verify loop (run checks, fix, three rounds, then a human),
// and what extra "verification structure" costs, from Anthropic's support-desk benchmark.
import { useState } from "react";
import { L } from "./util";

const COST = [
  { k: { en: "\"Double-check\" ritual", zh: "“再检查一遍”仪式" }, base: 1.59, with: 1.95 },
  { k: { en: "Reviewer on every tool call", zh: "每次工具调用都审查" }, base: 1.81, with: 3.42 },
  { k: { en: "Mandatory delegation", zh: "强制委派" }, base: 1.63, with: 2.52 },
  { k: { en: "\"Be extra careful\" booster", zh: "“格外小心”强调语" }, base: 1.59, with: 1.77 },
];

const STAGES = [
  { en: "Change", zh: "改动" },
  { en: "Run the real check", zh: "运行真实检查" },
  { en: "Read the failure", zh: "阅读失败信息" },
  { en: "Fix", zh: "修复" },
];

export default function VerifyLoop({ lang }) {
  const [round, setRound] = useState(0);
  const [pass, setPass] = useState(false);
  const fail = () => { setPass(false); setRound((r) => Math.min(4, r + 1)); };
  const reset = () => { setRound(0); setPass(false); };
  const human = round >= 4;
  const max = 3.6;
  return (
    <div className="dg" style={{ "--c": "var(--c7)" }}>
      <div className="dg-head">
        <div>
          <h3>{lang === "zh" ? "验证循环：证据，不是仪式" : "The verify loop: evidence, not rituals"}</h3>
          <p>{lang === "zh" ? "模拟 Claude Code 团队的做法：检查失败就修，三轮后仍失败就交给人。" : "How the Claude Code team runs it: a failing check gets fixed, and after three rounds a human is pulled in."}</p>
        </div>
        <div className="dg-ctrl">
          <button className="btn sm" onClick={fail} disabled={pass || human}>{lang === "zh" ? "检查失败 ✕" : "Check fails ✕"}</button>
          <button className="btn sm primary" onClick={() => setPass(true)} disabled={pass || human}>{lang === "zh" ? "检查通过 ✓" : "Check passes ✓"}</button>
          <button className="btn sm ghost" onClick={reset}>↺</button>
        </div>
      </div>
      <div className="row" style={{ gap: 8, alignItems: "stretch" }}>
        {STAGES.map((s, k) => (
          <div key={k} className="card" style={{ flex: "1 1 120px", padding: 12, textAlign: "center", borderColor: !pass && !human && round > 0 && k >= 1 ? "color-mix(in srgb, var(--c7) 55%, var(--border))" : undefined }}>
            <div className="tiny mono dim">{k + 1}</div><b className="small">{L(s, lang)}</b>
          </div>
        ))}
        <div className="card" style={{ flex: "1 1 120px", padding: 12, textAlign: "center", borderColor: pass ? "var(--ok)" : human ? "var(--warn)" : undefined, background: pass ? "color-mix(in srgb, var(--ok) 12%, transparent)" : human ? "color-mix(in srgb, var(--warn) 12%, transparent)" : undefined }}>
          <div className="tiny mono dim">→</div>
          <b className="small">{pass ? (lang === "zh" ? "完成，附证据" : "Done, with evidence") : human ? (lang === "zh" ? "请人类介入" : "Bring in a human") : (lang === "zh" ? "未完成" : "Not done")}</b>
        </div>
      </div>
      <div className="row" style={{ marginTop: 10, gap: 6 }}>
        {[1, 2, 3].map((r) => <span key={r} className="chip" style={{ borderColor: round >= r ? "var(--bad)" : undefined, color: round >= r ? "var(--bad)" : undefined }}>{lang === "zh" ? `第 ${r} 轮` : `Round ${r}`}{round >= r ? " ✕" : ""}</span>)}
      </div>
      <div className="dg-note">
        {pass
          ? (lang === "zh" ? "通过的是真实检查（端到端测试、截图、构建），而不是模型说“我检查过了”。完成条件由证据定义。" : "What passed is a real check (an E2E run, a screenshot, a build), not the model saying \"I checked\". Done is defined by evidence.")
          : human
            ? (lang === "zh" ? "三轮后仍失败：Claude 停下来请人。失败的检查是决定“哪里需要人”的方式之一，而不是让它无限重试，或者把检查改到通过为止。" : "Still failing after three rounds: Claude stops and brings in a person. Failures decide where human attention goes, instead of endless retries or editing the check until it passes.")
            : (lang === "zh" ? "点击“检查失败”看循环如何推进。规则：改动不能修改评判它的检查；不稳定的测试会训练智能体去重跑而不是去修。" : "Click \"Check fails\" to see the loop advance. Rules: a change may not edit the check that judges it, and flaky tests train the agent to rerun instead of fix.")}
      </div>
      <div style={{ marginTop: 22 }}>
        <b>{lang === "zh" ? "多余的“验证结构”有什么代价？每张工单的成本（美分）" : "What extra \"verification structure\" costs: cents per ticket"}</b>
        <p className="small muted" style={{ margin: "4px 0 12px" }}>{lang === "zh" ? "来自 Anthropic 的客服工单基准（Opus 5.5），这些做法都没有提高准确率。" : "From Anthropic's support-desk benchmark (Opus 5.5). None of these improved accuracy."}</p>
        <div className="bars">
          {COST.map((c) => (
            <div key={c.k.en} style={{ display: "grid", gap: 4 }}>
              <div className="small"><b>{L(c.k, lang)}</b> <span className="mono" style={{ color: "var(--bad)" }}>+{Math.round((c.with / c.base - 1) * 100)}%</span></div>
              <div className="bar-row" style={{ "--c": "var(--text-3)" }}><span className="tiny dim">{lang === "zh" ? "不加" : "without"}</span><span className="track"><i style={{ width: `${(c.base / max) * 100}%` }} /></span><span className="v tiny">{c.base.toFixed(2)}¢</span></div>
              <div className="bar-row" style={{ "--c": "var(--bad)" }}><span className="tiny dim">{lang === "zh" ? "加上" : "with"}</span><span className="track"><i style={{ width: `${(c.with / max) * 100}%` }} /></span><span className="v tiny">{c.with.toFixed(2)}¢</span></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
