# Wania Fatima — Portfolio

A "developer's notebook" portfolio: lined paper, pixel headings, sticky notes, a hanging ID badge,
clipboard case files for projects, an interactive terminal, lamp mode, a hidden mini Tetris
(try ↑ ↑ ↓ ↓ ← → ← → B A) and a draggable playground.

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

## Guestbook + project ratings (optional)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste `supabase/schema.sql`, and click **Run**.
3. Copy the project URL and the `anon` public key (**Project Settings → API**) into:
   - `.env.local` for local dev, and
   - Vercel → Project → **Settings → Environment Variables** for the live site:
   ```
   VITE_SUPABASE_URL=https://<your-project>.supabase.co
   VITE_SUPABASE_ANON_KEY=<anon public key>
   ```
4. Redeploy. Guestbook notes stay hidden until you approve them in **Table Editor → guestbook → approved**.

## Analytics

Uses Vercel Web Analytics (no cookies). Enable it once in Vercel → Project → **Analytics**.
