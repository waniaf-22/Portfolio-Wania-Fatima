# Wania Fatima — Portfolio

A "developer's notebook" portfolio: lined paper, pixel headings, sticky notes, a hanging ID badge,
clipboard case files for projects, an interactive terminal, a stop-motion flipbook and a
"midnight notebook" dark mode.

Live: https://portfolio-wania-fatima.vercel.app

## Run locally

```sh
npm install
npm run dev
```

## Adding content

Most extra sections stay hidden until they have content, so the live site never shows empty boxes.

| What | Where | Shows up |
| --- | --- | --- |
| Project screenshots, "tricky part", "what I learned" | `src/components/ProjectsSection.tsx` (optional fields on each project, see the comment on `interface Project`) | inside that project's case file |
| Wins (hackathons, certificates, awards) | `src/content/wins.ts` | "Wins" section after School |
| Quotes from teammates / professors | `src/content/quotes.ts` | "Notes from people" section |
| Dev log posts | `src/content/devlog.ts` | `/log` page + "Log" tab in the navbar |

## Analytics

Uses Vercel Web Analytics (no cookies). Enable it once in Vercel → Project → **Analytics**.
