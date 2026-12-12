"use client";
// ds's recursive-improvement setup as a checklist, pre-filled with what was found on ds's machine on
// 2026-12-12. Ticking items moves the maturity level; the starting state is real, the levels are our reading.
import { useState } from "react";
import { L } from "../util";

const ITEMS = [
  { lv: 1, found: "partial", t: { en: "CLAUDE.md in every active repo", zh: "每个常用仓库都有 CLAUDE.md" }, s: { en: "Found: 6 of 72 folders in ~/git. None in aiimplementation, palantirtutuor, brainbank, ccdvp-quest.", zh: "现状：~/git 下 72 个文件夹中只有 6 个有。aiimplementation、palantirtutuor、brainbank、ccdvp-quest 都没有。" } },
  { lv: 1, found: "yes", t: { en: "Global rules in ~/.claude/rules", zh: "~/.claude/rules 下的全局规则" }, s: { en: "Found: 8 rule files. Some name Claude 4.5 models and use heavy MUST/NEVER emphasis, which prompt-audit flags.", zh: "现状：8 个规则文件。有些仍写着 4.5 代模型，并大量使用“务必/绝不”式强调，prompt-audit 会标记这些。" } },
  { lv: 2, found: "partial", t: { en: "Auto memory that holds your feedback", zh: "能记住你反馈的自动记忆" }, s: { en: "Found: aiimplementation's memory folder was empty until today's first note, after two rounds of \"go deeper\".", zh: "现状：在两轮“要更深”的反馈之后，aiimplementation 的记忆文件夹直到今天才有第一条笔记。" } },
  { lv: 2, found: "no", t: { en: "A learning hook that actually runs", zh: "真正在运行的学习钩子" }, s: { en: "Found: the continuous-learning Stop hook sits in ~/.claude/hooks/hooks.json, but ~/.claude/settings.json has no hooks, so ~/.claude/skills/learned/ was never created.", zh: "现状：continuous-learning 的 Stop 钩子写在 ~/.claude/hooks/hooks.json 里，但 ~/.claude/settings.json 没有任何 hooks，所以 ~/.claude/skills/learned/ 从未被创建。" } },
  { lv: 3, found: "partial", t: { en: "A verify skill or Stop hook per site", zh: "每个网站都有 verify 技能或 Stop 钩子" }, s: { en: "Found: palantirtutuor runs validate.mjs before every build. This site now runs npm run audit in its build.", zh: "现状：palantirtutuor 每次构建前都运行 validate.mjs。本站现在也在构建中运行 npm run audit。" } },
  { lv: 3, found: "no", t: { en: "Skills scored with evals before you trust a rewrite", zh: "改写技能后先用评测打分再信任" }, s: { en: "Not found: no eval sets next to the skills in ~/.claude/skills.", zh: "未发现：~/.claude/skills 里的技能旁边没有评测集。" } },
  { lv: 4, found: "no", t: { en: "Monthly /doctor prompt-audit and harness-audit", zh: "每月运行 /doctor prompt-audit 和 harness-audit" }, s: { en: "Installed: Claude Code 2.1.332. prompt-audit works now; harness-audit needs 2.1.335 or later.", zh: "已安装 Claude Code 2.1.332。prompt-audit 现在就能用；harness-audit 需要 2.1.335 或更高版本。" } },
  { lv: 4, found: "partial", t: { en: "An append-only self-audit log", zh: "只追加不删除的自我审计记录" }, s: { en: "Started today: this site's /improve/audit page, v1 to v3.", zh: "今天开始：本站的 /improve/audit 页面，从 v1 到 v3。" } },
  { lv: 5, found: "no", t: { en: "A scheduled weekly review that ends in a diff you approve", zh: "每周定时复盘，产出一份由你批准的改动" }, s: { en: "Not set up yet. /loop or a scheduled task can run it; you stay the final grader.", zh: "尚未设置。可以用 /loop 或定时任务来跑；最终评分者仍然是你。" } },
];

const LEVELS = [
  { en: "Level 0 · nothing persists", zh: "0 级 · 什么都留不下" },
  { en: "Level 1 · written instructions", zh: "1 级 · 写下来的指令" },
  { en: "Level 2 · it remembers feedback", zh: "2 级 · 能记住反馈" },
  { en: "Level 3 · it checks its own work", zh: "3 级 · 能检查自己的工作" },
  { en: "Level 4 · it audits its own setup", zh: "4 级 · 能审计自己的设置" },
  { en: "Level 5 · the loop runs on a schedule", zh: "5 级 · 循环按计划自动运行" },
];

export default function WeeklySetup({ lang }) {
  const [done, setDone] = useState(() => ITEMS.map((it) => it.found === "yes"));
  const zh = lang === "zh";
  const level = [1, 2, 3, 4, 5].reduce((acc, lv) => (acc === lv - 1 && ITEMS.filter((it) => it.lv === lv).every((it, _, arr) => done[ITEMS.indexOf(it)]) ? lv : acc), 0);
  const C = { yes: "var(--ok)", partial: "var(--warn)", no: "var(--bad)" };
  const T = { yes: { en: "in place", zh: "已就位" }, partial: { en: "partial", zh: "部分" }, no: { en: "missing", zh: "缺失" } };
  return (
    <div className="dg" style={{ "--c": "var(--c4)" }}>
      <div className="dg-head">
        <div>
          <h3>{zh ? "你的设置：2026-12-12 在你电脑上发现的现状" : "Your setup, as found on your machine on 2026-12-12"}</h3>
          <p>{zh ? "标签是真实检查的结果。勾选你已经完成的项目，看成熟度如何变化。一个级别要等它的所有项目都完成才算达到。" : "The tags are what a real check found. Tick what you have finished and watch the level move. A level counts only when all of its items are done."}</p>
        </div>
        <button className="btn sm ghost" onClick={() => setDone(ITEMS.map((it) => it.found === "yes"))}>↺</button>
      </div>
      <div className="split">
        <div className="ladder">
          {ITEMS.map((it, k) => (
            <button key={k} className={done[k] ? "on" : ""} onClick={() => setDone(done.map((d, j) => (j === k ? !d : d)))}>
              <span className="lv">{done[k] ? "✓" : it.lv}</span>
              <span><b>{L(it.t, lang)}</b><small>{L(it.s, lang)}</small></span>
              <span className="chip" style={{ color: C[it.found], borderColor: C[it.found] }}>{L(T[it.found], lang)}</span>
            </button>
          ))}
        </div>
        <div>
          <div className="card" style={{ padding: 18 }}>
            <div className="eyebrow">{zh ? "成熟度" : "Maturity"} · <span style={{ color: "var(--warn)" }}>{zh ? "本站划分" : "our reading"}</span></div>
            <b style={{ display: "block", fontFamily: "var(--display)", fontSize: "1.5rem", margin: "8px 0", color: "var(--c)" }}>{L(LEVELS[level], lang)}</b>
            <div className="meter"><i style={{ width: `${(level / 5) * 100}%`, background: "var(--c)" }} /></div>
          </div>
          <div className="dg-note">
            {zh
              ? "最便宜的一步是 2 级那条“缺失”：钩子已经写好了，只是放在了 Claude Code 不读取的文件里。把它审阅后移进 settings.json，你写好的学习循环才第一次真正运行。"
              : "The cheapest move is the level-2 item marked missing: the hook is already written, it just lives in a file Claude Code does not read. Review it and move it into settings.json, and the learning loop you already wrote runs for the first time."}
          </div>
        </div>
      </div>
    </div>
  );
}
