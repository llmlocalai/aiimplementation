# Self-audit checklist

Every build of this site grades the version before it. Follow this list at the start and end of each build. The audit log is `content/self-audit/audits.json` and is shown at `/en/improve/audit`.

## Before you change anything

1. Read the newest entry in `content/self-audit/audits.json`, including ds's `verdict`.
2. Read ds's latest messages and the project memory in `~/.claude/projects/<this repo>/memory/`.
3. Run `npm run audit -- --metrics` and note the warnings.
4. Open the live site at 390 px and 1300 px wide, in EN and ZH. Write down what is weak, as you would if you were ds.

## Grade the previous version (0 to 10 each)

| Criterion | 10 means |
|---|---|
| depth | Every page explains the mechanism, why it was designed that way, how it fails, and what changed, with dates |
| intuition | Every concept has a diagram you can operate, and the diagram teaches something the text can't |
| ui | Reads well on a phone and a laptop, in both themes, with no layout breaks |
| bilingual | Every EN field has a complete ZH translation, one for one |
| sourcing | Every number links to a public, dated source; derived figures are marked as our reading |
| yours | Every page ends in steps for ds's actual repos, built on facts checked on ds's machine |

The scores are the builder's judgment. ds's verdict outranks them, so write it in `verdict`.

## After the changes

1. Run `npm run audit -- --append`. It adds a draft entry with the next version number and the current metrics.
2. Fill in `title`, `weak` (what was weak in the previous version), `changed`, `next` and `scores`, in EN and ZH.
3. Run `npm run build`. The audit runs inside it, and errors stop the build.
4. Screenshot the changed pages and ask ds before pushing.
5. Once pushed, put the short commit hash in `commit`.

## Rules

- Never edit or delete an old entry. The value is in the trend.
- A change may not edit the check that judges it in the same commit, without saying so in `changed`.
- If the same weakness shows up in two entries, turn it into a check in `scripts/self-audit.mjs`, a rule in a project CLAUDE.md, or a memory note.
