---
title: "Production playbook: from a real problem to shipped work"
---

# Production playbook

**The aha.** Building blocks are parts. This is the assembly line. It combines Anthropic's planner, generator and evaluator pattern with the community's most-used production loops (gstack, claude-code-best-practice). At each stage: what you do, what you say to Claude, and which blocks are working.

## The seven stages

### 1. Frame the problem
**You:** describe the outcome, not the solution. Let Claude push back on the framing.
**Say:** "Here's the problem and who it's for. Challenge my framing, then write a one-page design doc: goal, users, what done looks like, what's out of scope."
**Blocks:** 9 Judgment over rules, 11 Work in the open.

### 2. Plan and review the plan
**You:** read the plan, and decide only the real trade-offs.
**Say:** "Turn the design doc into steps, each with how it will be verified. Then review the plan as an engineer, a designer and a security reviewer, and ask me only the calls that need my taste."
**Blocks:** 1 Loop (define the stop condition), 7 Verification.

### 3. Set up the context
**You:** decide what Claude must know up front and what it can look up.
**Say:** "Write a short CLAUDE.md: what this repo is, the gotchas, how to run tests. Put everything else in files you load when needed."
**Blocks:** 3 Load on demand, 5 Memory, 4 Skills.

### 4. Build, in parallel where the work is independent
**You:** say how big to go. Independent parts can fan out; one giant task can't.
**Say:** "Split this into independent tasks. Run them in parallel with separate worktrees, and merge only what passes tests."
**Blocks:** 6 Fleets, 2 Tools.
**Field evidence:** Anthropic's 16 parallel Claudes only worked while failing tests were independent. When everyone hit the same kernel bug, they overwrote each other until the task was split using a known-good oracle.

### 5. Check with someone who didn't build it
**You:** read the findings, approve the risky fixes.
**Say:** "Review this as a separate reviewer. Auto-fix the obvious, ask me about anything risky. Then test it like a user would, in a real browser."
**Blocks:** 7 Verification, 8 Guardrails.

### 6. Ship with a record
**You:** approve the irreversible step.
**Say:** "Open a PR that lists what was checked, the test count before and after, and what's still unverified."
**Blocks:** 8 Guardrails, 11 Work in the open.

### 7. Capture what you learned
**You:** confirm the lesson.
**Say:** "Write one line on what worked and what didn't, and save it where the next session will read it. If this is the third time we've learned it, turn it into a skill."
**Blocks:** 10 Self-improvement, 5 Memory.

## Sizing the fleet
| Work looks like | Use |
|---|---|
| One clear change | A single agent, no subagents |
| A big search where you only need the answer | One subagent, to keep the main context clean |
| Many independent pieces | Parallel agents in worktrees, tests as the judge |
| A long project with phases | Planner → builders → separate evaluator, coordinated through files |
| Tens to hundreds of tasks | Dynamic workflows, with a coordinator holding the goal |

## Remove scaffolding as models improve
Every part of this playbook encodes an assumption about what Claude can't do alone. When a new model ships, rerun a past project with one stage removed. If quality holds, drop it. Anthropic did exactly this: sprints went away with Opus 4.6, and the evaluator moved to a single final pass.
