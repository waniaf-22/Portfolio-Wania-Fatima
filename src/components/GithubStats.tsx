import { useEffect, useState } from "react";
import { GITHUB_USER } from "@/lib/events";

type Repo = { name: string; html_url: string; description: string | null; language: string | null; stargazers_count: number; pushed_at: string; fork: boolean };
type Data = { repos: number; followers: number; stars: number; langs: [string, number][]; recent: Repo[] };

const CACHE_KEY = "wf-gh-cache";
const CACHE_MS = 30 * 60 * 1000;

const LANG_COLORS: Record<string, string> = {
  Python: "var(--yellow)", TypeScript: "var(--sky)", JavaScript: "var(--peach)", "C++": "var(--pink)",
  C: "var(--lilac)", HTML: "var(--mint)", CSS: "var(--lilac)", "Jupyter Notebook": "var(--peach)",
};

const ago = (iso: string) => {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  if (s < 86400 * 30) return `${Math.round(s / 86400)}d ago`;
  if (s < 86400 * 365) return `${Math.round(s / (86400 * 30))}mo ago`;
  return `${Math.round(s / (86400 * 365))}y ago`;
};

/** Live numbers straight from the public GitHub API (cached for 30 min per visitor). */
const GithubStats = () => {
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    try {
      const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "null");
      if (cached && Date.now() - cached.t < CACHE_MS) { setData(cached.d); return; }
    } catch { /* ignore bad cache */ }

    const ctrl = new AbortController();
    Promise.all([
      fetch(`https://api.github.com/users/${GITHUB_USER}`, { signal: ctrl.signal }).then((r) => (r.ok ? r.json() : Promise.reject())),
      fetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=pushed`, { signal: ctrl.signal }).then((r) => (r.ok ? r.json() : Promise.reject())),
    ])
      .then(([user, repos]: [{ public_repos: number; followers: number }, Repo[]]) => {
        const own = repos.filter((r) => !r.fork);
        const counts: Record<string, number> = {};
        own.forEach((r) => { if (r.language) counts[r.language] = (counts[r.language] || 0) + 1; });
        const d: Data = {
          repos: user.public_repos,
          followers: user.followers,
          stars: own.reduce((n, r) => n + r.stargazers_count, 0),
          langs: Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5),
          recent: own.slice(0, 4),
        };
        setData(d);
        sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), d }));
      })
      .catch((e) => { if (e?.name !== "AbortError") setFailed(true); });
    return () => ctrl.abort();
  }, []);

  const profile = `https://github.com/${GITHUB_USER}`;

  if (failed) {
    return (
      <p className="font-hand text-[1.25rem] text-[var(--ink-2)] text-center mt-12">
        more experiments living on{" "}
        <a href={profile} target="_blank" rel="noopener noreferrer" className="squiggle text-[var(--ink)] no-underline">my GitHub</a> →
      </p>
    );
  }

  const total = data?.langs.reduce((n, [, c]) => n + c, 0) || 1;

  return (
    <div className="mt-16 grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] gap-6 items-stretch">
      {/* Stats card */}
      <div className="paper-card p-6 relative">
        <span className="tape striped -top-3 left-8 rotate-[-4deg]" />
        <div className="flex items-center justify-between mb-5">
          <span className="mono-label flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[var(--green)] animate-pulse" /> live from github
          </span>
          <a href={profile} target="_blank" rel="noopener noreferrer" className="mono-label no-underline text-[var(--ink)] border-b-[1.5px] border-[var(--ink)]">
            <i className="fa-brands fa-github" /> @{GITHUB_USER} ↗
          </a>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            ["repos", data?.repos],
            // stars until there are some; otherwise show how many languages I write in
            data && data.stars > 0 ? ["stars", data.stars] : ["languages", data?.langs.length],
            ["followers", data?.followers],
          ].map(([k, v]) => (
            <div key={k as string} className="border-[1.5px] border-[var(--ink)] rounded-[3px] bg-[var(--surface)] px-3 py-2">
              <div className="font-pixel text-[2.2rem] leading-none">{v ?? "··"}</div>
              <div className="mono-label text-[var(--ink-3)]">{k}</div>
            </div>
          ))}
        </div>

        <div className="mono-label text-[var(--ink-3)] mb-2">languages across my repos</div>
        <div className="flex h-4 border-[1.5px] border-[var(--ink)] rounded-[3px] overflow-hidden mb-3 bg-[var(--surface)]">
          {data?.langs.map(([l, c]) => (
            <span key={l} title={l} style={{ width: `${(c / total) * 100}%`, background: LANG_COLORS[l] ?? "var(--mint)" }} className="border-r border-[var(--ink)] last:border-r-0" />
          ))}
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {data?.langs.map(([l, c]) => (
            <span key={l} className="flex items-center gap-1.5 text-[0.78rem]">
              <i className="w-2.5 h-2.5 rounded-full border border-[var(--ink)] block" style={{ background: LANG_COLORS[l] ?? "var(--mint)" }} />
              {l} <span className="text-[var(--ink-3)] font-mono text-[0.7rem]">{Math.round((c / total) * 100)}%</span>
            </span>
          ))}
          {!data && <span className="font-hand text-[1.05rem] text-[var(--ink-3)]">fetching…</span>}
        </div>
      </div>

      {/* git log */}
      <div className="terminal overflow-hidden">
        <div className="bar items-center">
          <i style={{ background: "#ff5f57" }} /><i style={{ background: "#febc2e" }} /><i style={{ background: "#28c840" }} />
          <span className="ml-auto text-[0.6rem] text-[#777]">git log --recently-pushed</span>
        </div>
        <div className="p-4 text-[0.76rem] leading-relaxed">
          {!data && <div className="text-[#9a9a9a]">loading commits<span className="typing-cursor" /></div>}
          {data?.recent.map((r) => (
            <a key={r.name} href={r.html_url} target="_blank" rel="noopener noreferrer" className="block no-underline mb-3 group">
              <div>
                <span className="text-[#f6cf45]">● {r.name}</span>{" "}
                <span className="text-[#777]">({ago(r.pushed_at)})</span>
                <span className="text-[#777] opacity-0 group-hover:opacity-100 transition-opacity"> ↗</span>
              </div>
              <div className="text-[#b9b5ab] pl-3.5 truncate">{r.description || "no description yet"}</div>
              {r.language && <div className="pl-3.5 text-[#7dffb0] text-[0.68rem]">{r.language}{r.stargazers_count ? ` · ★ ${r.stargazers_count}` : ""}</div>}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GithubStats;
