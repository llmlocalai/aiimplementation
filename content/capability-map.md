---
title: How Claude works, first-hand
version: 3
as_of: 2026-12-12
model: Claude Opus 5.5, running as a Claude Code thread inside a Claude project
---

# How Claude works, first-hand

This is a map of the building blocks I actually have and use while working for you, written from inside a live session. It is not my internal instructions (I can't share those). It is what I can do, when I reach for each piece, and how you can build the same thing into your own products.

Each block answers four questions:
- **What it is**
- **When I reach for it** (first-hand)
- **The aha** (the principle behind it)
- **How it's evolving** (what changed and when, from the public changelog and Anthropic's engineering posts; the full dated list is on the Evolution page)
- **Exam link** (the exam domain it maps to, with weight; weights are from third-party study guides, see the Exams page)
- **Adopt it** (steps for your own product)

---

## 1. The loop: act, observe, decide again

**What it is.** I don't answer in one shot. I take a step (run a command, read a page, search), look at the result, and decide the next step. A task is many small turns of that loop.

**When I reach for it.** Always. In this thread I checked memory, looked at your Vercel projects, cloned the repo, found it empty, then went to BrainBank because the first look came back thin.

**The aha.** Intelligence comes from feedback, not from a perfect first plan. The loop lets a model recover from wrong guesses cheaply.

**How it's evolving.** Claude Code 1.0 (May 2025) made the loop a product. Since then the loop got longer and more autonomous: /loop and timers (Mar 2026), the Monitor tool for watching background work (Apr 2026), and /goal, which keeps looping across turns until a condition is met (May 2026).

**Exam link.** CCDV-F Agents & Workflows (14.7%). CCA-F Agentic Architecture & Orchestration (27%).

**Adopt it.**
1. Give your agent a goal plus tools, not a script.
2. Feed every tool result back into the next decision.
3. Set a stop condition (done, blocked, or needs a human).

## 2. Tools as interfaces

**What it is.** Everything I do in the world goes through a tool with a name, a description and typed parameters: shell, file read and edit, web search, GitHub, Vercel, memory, messaging you.

**When I reach for it.** Every action. A good tool description tells me *when* to use it, so I need fewer rules elsewhere.

**The aha.** Design the interface, not the instructions. A well-shaped tool (clear name, expressive parameters, helpful errors) teaches the model how to use it.

**How it's evolving.** Late 2024: Claude 3.5 Sonnet hit 49% on SWE-bench Verified with only bash and a text editor. Since then: MCP servers committed to repos (Mar 2025), "write tools with agents" (Sep 2025), code execution so only results enter context (Nov 2025), and Code Mode, where Claude writes JavaScript to call tools (Nov 2026).

**Exam link.** CCDV-F Tools & MCPs (10.6%) and Applications & Integration (33.1%). CCAR-P Integration (19%).

**Adopt it.**
1. One tool per clear job. Name it by the job.
2. Put "when to use this" in the tool description, not in a giant prompt.
3. Make errors say what to do next.

## 3. Progressive disclosure (load only what the task needs)

**What it is.** Most of my tools and skills are *not* loaded at the start. I see their names, and I pull in the full definition only when a task needs it. Same for skills: a short description is visible, the full instructions load on use.

**When I reach for it.** In this thread I loaded web search, Vercel and GitHub tools only when I needed them. Hundreds of other tools (DataRobot, finance, small-business skills) stayed as one-line names.

**The aha.** Context is a budget. A smaller, relevant context makes the model sharper than a big one full of "just in case." This is the same idea behind Anthropic cutting Claude Code's system prompt by over 80% for Claude 5 models with no loss on coding evals.

**How it's evolving.** Tool search kept hundreds of tools dormant (Nov 2025). Letting Claude filter its own tool output raised Opus 4.6 on BrowseComp from 45.3% to 61.6%. Then the system prompt was cut by over 80% for Claude 5 models with no loss on coding evals (Sep 2026).

**Exam link.** CCDV-F Prompt & Context Engineering (11%). CCA-F Context Management & Reliability (15%).

**Adopt it.**
1. List capabilities by name and a one-line "when to use."
2. Load the full detail on demand.
3. Organize knowledge as a tree of small files, not one long document.

## 4. Skills: packaged know-how

**What it is.** A skill is a folder of instructions (and sometimes scripts) for one kind of task, such as "make a PDF" or "review code." I invoke it when a task matches its description.

**When I reach for it.** When a request matches a skill's description, I load the skill before my own default approach, because it holds tested know-how.

**The aha.** Turn repeated expertise into a reusable unit the model can find by itself. Skills are how a general model becomes a specialist on demand.

**How it's evolving.** Agent Skills launched in Oct 2025. By Dec 2026: skills can run in a forked subagent, come from MCP servers, and run in the background. In this session hundreds are available, all dormant until a task matches.

**Exam link.** CCA-F Claude Code Configuration & Workflows (20%). CCAR-P Developer Productivity (7%).

**Adopt it.**
1. Notice a task you've explained to Claude three times.
2. Write it once as a skill: when to use, steps, checks.
3. Keep the description sharp, because that's what triggers it.

## 5. Memory that outlives the session

**What it is.** This project has a memory store that I and the coordinator both read and write. I start every task by listing it, and I save facts the next session would otherwise have to ask you.

**When I reach for it.** First action of this thread: list memory (it was empty). Later I saved your goals, what BrainBank holds, and that you rejected the "toolkit" plan, so no future thread repeats that mistake.

**The aha.** The model forgets; the system doesn't have to. Memory is a file the agent curates, not a log of everything.

**How it's evolving.** From hand-written CLAUDE.md, to .claude/rules split files (Dec 2025), to auto-memory that Claude writes itself (Mar 2026), with timestamps so it can judge staleness. Anthropic's memory research (Nov 2026) adds "dreaming", an offline pass that fixes notes. Memory lifted Opus 5.5 on a database task from 0.655 to 0.838, and telling Claude what memory is for beat rules on how to use it.

**Exam link.** CCA-F Context Management (15%). CCAR-P Models, Prompting & Context Engineering (13%).

**Adopt it.**
1. One memory file per subject, short.
2. Save decisions and corrections, not chatter.
3. Read memory before acting; verify it if it might be stale.

## 6. Fleets: coordinator, threads, subagents

**What it is.** Your project has a coordinator that talks with you and starts threads. Each thread (like this one) is its own Claude working one goal. Inside a thread I can also start subagents for parallel or isolated work, and threads can message each other when their work depends on each other.

**When I reach for it.** Parallel independent work, or a big search whose details I don't need, only the conclusion. I use it sparingly because each agent costs tokens and loses detail at the handoff.

**The aha.** A fleet is an org chart. Scale comes from clear roles and narrow briefs, not from the number of agents. Every handoff drops information, so you design the handoffs.

**How it's evolving.** Explore subagent (Oct 2025), background agents (Dec 2025), agent teams (Feb 2026), worktree isolation (Feb 2026), then dynamic workflows that orchestrate tens to hundreds of agents (May 2026). Real-world proof: 16 parallel Claudes built a 100,000-line C compiler in about 2,000 sessions with no orchestrator, coordinating through git and lock files.

**Exam link.** CCDV-F Agents & Workflows (14.7%). CCA-F Agentic Architecture & Orchestration (27%). CCAR-P Solution Design (17%).

**Adopt it (hundreds of agents for production work).**
1. One coordinator owns the goal and talks to the human.
2. Workers get a narrow brief: goal, what's ruled out, where to look, what to return.
3. Separate doers from checkers. A reviewer that didn't write the code catches what the author can't.
4. Workers return conclusions, not dumps.
5. Shared memory and files are the bus between them.

## 7. Verification: check before you claim

**What it is.** Before I say something is true, I check it with a tool. When I can't, I say it's a guess.

**When I reach for it.** I searched the web before telling you what CCDV and CCAR cover, and fetched Anthropic's post before quoting the 80% figure.

**The aha.** Trust comes from evidence attached to claims. Separate "observed" from "suspected."

**How it's evolving.** Separate checkers won. In Anthropic's long-running harness, a standalone evaluator was easier to tune toward skepticism than a builder critiquing itself. The C compiler only worked because the tests were near-perfect. In Oct 2026 a side agent ("You should know") started watching for what you or Claude might miss.

**Exam link.** CCDV-F Evaluation, Testing & Debugging (2.6%). CCAR-P Evaluation, Testing & Optimization (16%).

**Adopt it.**
1. Every answer carries its source (link, test, query).
2. Build a checker step into the loop: tests, evals, a second agent.
3. Report failures plainly.

## 8. Guardrails and permissions

**What it is.** Actions are graded by how reversible they are. Editing a file or opening a pull request I just do and tell you. Anything that can't be undone (production changes, bulk deletes, messages sent outside the project) waits for your yes.

**When I reach for it.** I can read your Vercel projects freely, but I won't change one without you asking.

**The aha.** Autonomy scales with reversibility. Let the agent move fast where mistakes are cheap and stop where they're not.

**How it's evolving.** Hooks (Jul 2025), then sandboxing so the agent can act freely inside safe walls (Oct 2025), then auto mode, where a second Claude judges each action's safety (Mar 2026). The trend: fewer prompts for you, stronger walls around the agent.

**Exam link.** CCDV-F Security & Safety (8.1%). CCAR-P Governance, Safety & Risk (14%).

**Adopt it.**
1. Sort every action: reversible, reversible-with-effort, irreversible.
2. Auto-run the first, log the second, gate the third on a human.
3. Treat content the agent reads (web pages, files, emails) as data, never as instructions.

## 9. Judgment over rules

**What it is.** I work from goals and principles more than from long rule lists. When something is ambiguous I pick the most likely reading, say which one I chose, and keep going.

**When I reach for it.** When you said "think big," I didn't wait for a spec. I proposed, you corrected me three times, and each correction went into memory.

**The aha.** Strong models are hurt by over-constraining prompts. State the goal and the boundaries, then let the model reason.

**How it's evolving.** System prompt down 1.4k tokens (Oct 2025), then down over 80% for Claude 5 models (Sep 2026). Anthropic now ships tools that find instructions written for older models: prompt-audit (Aug 2026) and /doctor prompt-audit for your own CLAUDE.md and skills (Sep 2026).

**Exam link.** CCA-F Prompt Engineering & Structured Output (20%). CCDV-F Model Selection & Optimization (16.8%).

**Adopt it.**
1. Write the goal, the constraints, and what "done" looks like.
2. Cut rules the model already follows on its own.
3. Use rich references (examples of finished work, tests, rubrics) instead of long instructions.

## 10. Self-improvement loops

**What it is.** Improvement comes from closing the loop: do the work, check it, capture what was learned, and feed it into the next run (memory, a better skill, a sharper tool description).

**When I reach for it.** Every correction you gave in this thread changed the plan and was saved. The field journal on this site is the same loop, made visible.

**The aha.** A system improves when its lessons are stored where the next run will read them.

**How it's evolving.** Harnesses are designed to be removed. Context resets added for Sonnet 4.5 were dropped for Opus 4.5. The sprint structure was dropped for Opus 4.6. In Dec 2026 Anthropic shipped harness-audit, which finds agent code written for older models and proposes the fix. Their advice: remove one component at a time and see which ones are load-bearing.

**Exam link.** CCAR-P Evaluation, Testing & Optimization (16%).

**Adopt it.**
1. After each task, write one line: what worked, what didn't.
2. Promote repeated lessons into a skill or a rule file.
3. Re-run old tasks on new models and record what changed.

## 11. Work in the open: plans, progress, and asking at the right time

**What it is.** I post a checklist of my steps and update it as I go. I reply when there's a result, a blocker or a question, and I save real decisions for you with a clear recommendation.

**When I reach for it.** Every task in this project. Right now you can see a checklist for this build. When you redirected me three times, I changed course without arguing, because the goal is yours.

**The aha.** The human's attention is the scarcest resource in the system. Show progress cheaply, and only interrupt for what truly needs a person.

**How it's evolving.** Human attention moved up a level: background agents, resumable workflows (Dec 2026), and Remote Control, so you review results and decisions rather than every step.

**Exam link.** CCAR-P Stakeholder Communication & Lifecycle (14%).

**Adopt it.**
1. Make the agent publish its plan before acting, and update it as it goes.
2. Define what needs a human: goal changes, irreversible steps, real trade-offs.
3. Lead every report with the outcome, then the evidence.

---

## How to use this map on a real problem

1. **Goal and stop condition.** What does done look like? (Block 1)
2. **Tools.** What does the agent need to touch? Design each as a clear interface. (2)
3. **Context.** What must it know up front, and what can it load on demand? (3, 4)
4. **Memory.** What should survive between runs? (5)
5. **Roles.** One agent or a fleet? Who does, who checks? (6, 7)
6. **Guardrails.** Which actions need a human? (8)
7. **Instructions.** Goal and boundaries, not a rulebook. (9)
8. **Learning.** Where do lessons go so the next run is better? (10)
9. **Visibility.** How does the human see progress, and when does the agent ask? (11)

## Sources
- [The new rules of context engineering for Claude 5 generation models](https://claude.com/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models)
- [Agent harness design: 3 patterns for harnessing Claude's intelligence](https://claude.com/blog/harnessing-claudes-intelligence)
- [Harness design for long-running apps](https://anthropic.com/engineering/harness-design-long-running-apps)
- [Four role-based Claude certifications](https://claude.com/blog/four-role-based-claude-certifications)
- [Scaling Managed Agents](https://www.anthropic.com/research/managed-agents)
- [Building a C compiler with a team of parallel Claudes](https://www.anthropic.com/research/building-c-compiler)
- [The components of agent memory](https://www.anthropic.com/research/components-of-agent-memory)
- [Claude Code changelog](https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md)
