# AI Intuitive Quest

How Claude works, first-hand, and how to build the same way. Bilingual (English / 中文), one for one.

## Content
All content lives in `content/` as Markdown pairs:
- `name.md` (English) and `name.zh.md` (中文), with matching sections.
- `content/capability-map*.md`: the 11 building blocks.
- `content/journal/NNN-slug*.md`: field journal entries from real tasks.

Adding a journal entry = adding a new `.md` + `.zh.md` pair. The site picks it up on the next build.

## Run locally
```
npm install
npm run dev
```
Open http://localhost:3000 (redirects to /en).

## Deploy
Push to GitHub and import the repo in Vercel (framework: Next.js, no settings needed).
