-- ════════════════════════════════════════════════════════════════════
-- Portfolio guestbook + project ratings
-- Run once in Supabase: Dashboard → SQL Editor → paste → Run.
-- ════════════════════════════════════════════════════════════════════

-- ─── Guestbook ───────────────────────────────────────────────────────
-- Notes are hidden until you approve them (spam protection):
--   Table Editor → guestbook → set "approved" to true on the ones you like.
create table if not exists public.guestbook (
  id          bigint generated always as identity primary key,
  name        text not null check (char_length(name) between 1 and 40),
  message     text not null check (char_length(message) between 1 and 280),
  approved    boolean not null default false,
  created_at  timestamptz not null default now()
);

alter table public.guestbook enable row level security;

-- anyone may leave a note (but can't approve it themselves)
drop policy if exists "guestbook insert" on public.guestbook;
create policy "guestbook insert" on public.guestbook
  for insert to anon
  with check (approved = false);

-- visitors only ever see approved notes
drop policy if exists "guestbook read approved" on public.guestbook;
create policy "guestbook read approved" on public.guestbook
  for select to anon
  using (approved = true);

-- ─── Project ratings ────────────────────────────────────────────────
create table if not exists public.project_ratings (
  id          bigint generated always as identity primary key,
  project     text not null check (char_length(project) between 1 and 80),
  stars       smallint not null check (stars between 1 and 5),
  created_at  timestamptz not null default now()
);

alter table public.project_ratings enable row level security;

-- anyone may add a rating; individual rows are never readable
drop policy if exists "ratings insert" on public.project_ratings;
create policy "ratings insert" on public.project_ratings
  for insert to anon
  with check (true);

-- public, aggregated view: average + vote count per project
create or replace view public.project_rating_summary as
  select project,
         round(avg(stars)::numeric, 1)::float as average,
         count(*)::int                        as votes
  from public.project_ratings
  group by project;

grant select on public.project_rating_summary to anon;
