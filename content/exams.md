---
title: What the Claude certification exams test, mapped to the building blocks
---

# Exams

**Read this first.** Anthropic announced four role-based certifications ([announcement](https://claude.com/blog/four-role-based-claude-certifications)), but the domain weights below come from third-party study guides ([guide 1](https://claudearchitectcertification.com/blog/what-each-claude-certification-actually-tests-domain-by-domain.md), [guide 2](https://www.educative.io/courses/claude-certified-architect-professional-exam/what-this-exam-tests)), not from Anthropic directly. The two guides agree on CCAR-P. They describe exams taken before 7 December 2026; CCAR-P and CCDV-F change their domain names and weights after that date. The block mapping in the right column is mine.

## CCDV-F: Claude Certified Developer, Foundations

| Domain | Weight | Building blocks |
|---|---|---|
| Applications & Integration | 33.1% | 2 Tools, 1 Loop |
| Model Selection & Optimization | 16.8% | 3 Load on demand, 9 Judgment over rules |
| Agents & Workflows | 14.7% | 1 Loop, 6 Fleets |
| Prompt & Context Engineering | 11.0% | 3 Load on demand, 9 Judgment over rules, 4 Skills |
| Tools & MCPs | 10.6% | 2 Tools |
| Security & Safety | 8.1% | 8 Guardrails |
| Claude Code | 3.1% | All |
| Evaluation, Testing & Debugging | 2.6% | 7 Verification |

**What this says:** the developer exam is mostly about connecting Claude to real systems (tools, integration, model choice), not about prompt tricks.

## CCAR-P: Claude Certified Architect, Professional

| Domain | Weight | Building blocks |
|---|---|---|
| Integration | 19% | 2 Tools, 6 Fleets |
| Solution Design & Architecture | 17% | 1 Loop, 6 Fleets, 3 Load on demand |
| Evaluation, Testing & Optimization | 16% | 7 Verification, 10 Self-improvement |
| Governance, Safety & Risk | 14% | 8 Guardrails |
| Stakeholder Communication & Lifecycle | 14% | 11 Work in the open |
| Claude Models, Prompting & Context Engineering | 13% | 3 Load on demand, 9 Judgment over rules, 5 Memory |
| Developer Productivity & Operational Enablement | 7% | 4 Skills, 10 Self-improvement |

**What this says:** at the architect level, about 44% of the exam is evaluation, governance and stakeholder lifecycle. That's checking the work, guarding it, and keeping people in the loop, not just building it.

## CCA-F: Claude Certified Architect, Foundations

| Domain | Weight | Building blocks |
|---|---|---|
| Agentic Architecture & Orchestration | 27% | 1 Loop, 6 Fleets |
| Claude Code Configuration & Workflows | 20% | 4 Skills, 5 Memory, 8 Guardrails |
| Prompt Engineering & Structured Output | 20% | 9 Judgment over rules, 2 Tools |
| Tool Design & MCP Integration | 18% | 2 Tools |
| Context Management & Reliability | 15% | 3 Load on demand, 5 Memory, 7 Verification |

## How to use this
Pick the exam closest to your role. Its heaviest domains tell you which building blocks to master first. The [Evolution](./evolution) page shows how each of those blocks has changed, so you study the current version, not last year's.
