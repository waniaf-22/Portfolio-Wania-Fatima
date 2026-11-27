/**
 * Minimal Supabase REST client (no SDK needed) for the guestbook and project ratings.
 *
 * The features switch on only when both env vars exist:
 *   VITE_SUPABASE_URL=https://<project>.supabase.co
 *   VITE_SUPABASE_ANON_KEY=<anon public key>
 * Locally put them in .env.local (git-ignored); on Vercel add them under Project → Settings → Environment Variables.
 * The anon key is meant to be public — Row Level Security in supabase/schema.sql is what protects the data.
 */
const URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabaseEnabled = Boolean(URL && KEY);

export async function sb<T = unknown>(path: string, init: RequestInit = {}): Promise<T> {
  if (!supabaseEnabled) throw new Error("Supabase is not configured");
  const res = await fetch(`${URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: KEY!,
      Authorization: `Bearer ${KEY}`,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}`);
  const text = await res.text();
  return (text ? JSON.parse(text) : null) as T;
}

/* ─── Guestbook ─── */
export type GuestNote = { id: number; name: string; message: string; created_at: string };

export const fetchGuestNotes = () =>
  sb<GuestNote[]>("guestbook?select=id,name,message,created_at&order=created_at.desc&limit=24");

export const addGuestNote = (name: string, message: string) =>
  sb("guestbook", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ name, message }) });

/* ─── Project ratings ─── */
export type RatingSummary = { project: string; average: number; votes: number };

export const fetchRatings = () => sb<RatingSummary[]>("project_rating_summary?select=project,average,votes");

export const addRating = (project: string, stars: number) =>
  sb("project_ratings", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ project, stars }) });
