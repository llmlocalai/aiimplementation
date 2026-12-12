---
title: "What the community's best Claude repos teach, and what this site took from them"
---

# Community

**How I picked them.** I started from a public ranking of the top 100 Claude-related GitHub repos by stars ([Github-Ranking-AI](https://github.com/yuxiaopeng/Github-Ranking-AI/blob/main/Top100/Claude.md), snapshot of 8 Nov 2026), kept the ones that are actively updated and teach how Claude works or how to build with it, and read each one. Star counts are from that snapshot. These are community projects, not Anthropic's, and some numbers they quote are self-reported.

**What I left out on purpose.** Several highly ranked repos publish leaked system prompts. I didn't use them. They're the wrong source for this site, and this site is built from what Claude can show first-hand plus what Anthropic and the community publish openly.

## The repos

| Repo | Stars | What it teaches | Blocks |
|---|---|---|---|
| [anthropics/claude-code](https://github.com/anthropics/claude-code) | 155k | The official changelog: the source for the Evolution page | All |
| [shareAI-lab/learn-claude-code](https://github.com/shareAI-lab/learn-claude-code) | 80k | Build a Claude Code–like harness from zero in 17 lessons, one mechanism at a time, around one constant loop. English, Chinese and Japanese. | 1–11 |
| [multica-ai/andrej-karpathy-skills](https://github.com/multica-ai/andrej-karpathy-skills) | 231k | One short CLAUDE.md with four principles: think before coding, simplicity first, surgical changes, goal-driven execution | 9, 7 |
| [shanraisshan/claude-code-best-practice](https://github.com/shanraisshan/claude-code-best-practice) | 69k | The Command → Agent → Skill orchestration pattern, plus 84 tips | 6, 4 |
| [garrytan/gstack](https://github.com/garrytan/gstack) | 141k | A full production loop as skills: design doc, plan review, build, review, QA, ship. A coordinator directs parallel crews (they report 3.0× the PRs) | 6, 7, 11 |
| [affaan-m/ECC](https://github.com/affaan-m/ECC) | 299k | Harness optimization: "instincts" learned with confidence scores, then clustered into skills | 10, 4 |
| [thedotmack/claude-mem](https://github.com/thedotmack/claude-mem) | 115k | Memory from hooks: capture each tool call, compress it, inject the relevant part next session | 5, 8 |
| [NousResearch/hermes-agent](https://github.com/NousResearch/hermes-agent) | 262k | A closed learning loop: the agent writes new skills after hard tasks and improves them in use | 10, 4 |
| [luongnv89/claude-howto](https://github.com/luongnv89/claude-howto) | 47k | A visual, copy-paste path through Claude Code in a weekend | 4, 5 |
| [anthropics/claude-cookbooks](https://github.com/anthropics/claude-cookbooks) | 54k | Official notebooks: working recipes for the API | 2, 3 |
| [anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official) | 46k | Anthropic's directory of reviewed plugins | 4 |
| Graphify, codegraph, Understand-Anything | 77k–144k | Turn a codebase or documents into a knowledge graph the agent can query | 3, 5 |

## The audit: what this site was missing

1. **No "build it yourself".** learn-claude-code's insight is that the loop never changes, and every capability is one mechanism added around it. This site explained the blocks but never let you build one. **Added:** the [Build it yourself](./build) page, with a minimal loop and a lesson-by-lesson map.
2. **No end-to-end production workflow.** gstack and best-practice show the whole path from idea to shipped PR. This site had building blocks but no assembly line. **Added:** the [Production playbook](./playbook) page.
3. **Self-evolution had only Anthropic's view.** The community has three working approaches, compared below.
4. **Knowledge graphs were missing from "load on demand".** Three of the top 30 repos turn sources into queryable graphs, the same idea as BrainBank's 2,000 connections. That's a direct bridge between your two sites.

## Three ways the community makes agents self-evolve

| Approach | How it works | Example | Anthropic's matching idea |
|---|---|---|---|
| Capture everything, compress later | Hooks record every tool call; a worker compresses it and injects what's relevant next session | claude-mem | Transcripts plus memory notes |
| Learn small, promote big | Small "instincts" earn confidence over time; the strong ones are clustered into skills | ECC | Notes promoted upward by "dreaming" |
| Write the skill yourself | After a hard task, the agent writes a new skill and improves it each time it's used | Hermes | Skills as packaged know-how |

**The aha:** all three keep the injected layer small and push detail into files that load on demand. That's the same principle as Anthropic's 80% prompt cut, reached independently.
