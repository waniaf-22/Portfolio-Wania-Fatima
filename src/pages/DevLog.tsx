import { Fragment, useEffect, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { posts, type Post } from "@/content/devlog";
import NotFound from "@/pages/NotFound";

const fmt = (d: string) => new Date(d).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
const sorted = [...posts].sort((a, b) => b.date.localeCompare(a.date));

/* ─── tiny markdown-ish renderer (see src/content/devlog.ts) ─── */
const inline = (text: string): ReactNode[] =>
  text.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g).map((part, i) => {
    if (part.startsWith("`") && part.endsWith("`"))
      return <code key={i} className="font-mono text-[0.85em] bg-[var(--line-faint)] px-1 rounded">{part.slice(1, -1)}</code>;
    if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) return <a key={i} href={link[2]} target="_blank" rel="noopener noreferrer" className="squiggle text-[var(--ink)] no-underline">{link[1]}</a>;
    return <Fragment key={i}>{part}</Fragment>;
  });

const renderBody = (body: string) => {
  const lines = body.replace(/\r/g, "").trim().split("\n");
  const out: ReactNode[] = [];
  let i = 0;
  const isSpecial = (l: string) => l.startsWith("## ") || l.trim().startsWith("- ") || l.trim().startsWith("```");
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    if (line.trim().startsWith("```")) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) code.push(lines[i++]);
      i++; // closing fence
      out.push(<pre key={out.length} className="terminal p-4 overflow-x-auto text-[0.78rem] my-5"><code>{code.join("\n")}</code></pre>);
      continue;
    }
    if (line.startsWith("## ")) {
      out.push(<h2 key={out.length} className="font-pixel uppercase text-[2rem] leading-none mt-9 mb-3">{line.slice(3)}</h2>);
      i++;
      continue;
    }
    if (line.trim().startsWith("- ")) {
      const items: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("- ")) items.push(lines[i++].trim().slice(2));
      out.push(
        <ul key={out.length} className="list-none p-0 mb-4 space-y-1.5">
          {items.map((it, li) => (
            <li key={li} className="flex gap-2.5"><span className="text-[var(--blue)] font-bold">✓</span><span>{inline(it)}</span></li>
          ))}
        </ul>,
      );
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !isSpecial(lines[i])) para.push(lines[i++].trim());
    out.push(<p key={out.length} className="mb-4">{inline(para.join(" "))}</p>);
  }
  return out;
};

const Shell = ({ children }: { children: ReactNode }) => (
  <main className="min-h-screen px-6 md:px-16 py-16 max-w-[860px] mx-auto">
    <Link to="/" className="mono-label text-[var(--ink-2)] no-underline hover:bg-[var(--yellow)] px-1">← back to portfolio</Link>
    {children}
  </main>
);

const PostView = ({ post }: { post: Post }) => {
  useEffect(() => { document.title = `${post.title} — Wania's dev log`; window.scrollTo(0, 0); }, [post]);
  return (
    <Shell>
      <article className="paper-card spiral-top mt-10 px-6 md:px-12 pt-12 pb-10">
        <p className="code-comment mb-2">{fmt(post.date)}</p>
        <h1 className="font-pixel uppercase text-[clamp(2.6rem,6vw,4rem)] leading-[0.9] mb-4">{post.title}</h1>
        {post.tags && (
          <div className="flex flex-wrap gap-2 mb-8">
            {post.tags.map((t) => <span key={t} className="sticker bg-[var(--mint)] !text-[0.6rem]">{t}</span>)}
          </div>
        )}
        <div className="text-[0.98rem] leading-[1.8] text-[var(--ink-2)]">{renderBody(post.body)}</div>
      </article>
      <Link to="/log" className="btn-paper no-underline mt-8">← all posts</Link>
    </Shell>
  );
};

const DevLog = () => {
  const { slug } = useParams();
  useEffect(() => { if (!slug && sorted.length) document.title = "Dev log — Wania Fatima"; }, [slug]);

  if (sorted.length === 0) return <NotFound />;
  if (slug) {
    const post = sorted.find((p) => p.slug === slug);
    return post ? <PostView post={post} /> : <NotFound />;
  }

  return (
    <Shell>
      <p className="code-comment mt-10 mb-1">notes from the build</p>
      <h1 className="pixel-title mb-10">Dev log</h1>
      <div className="flex flex-col gap-6">
        {sorted.map((p, i) => (
          <Link
            key={p.slug}
            to={`/log/${p.slug}`}
            className="sticky-note no-underline text-[var(--ink)] border-[1.5px] border-[var(--ink)] block"
            style={{ background: ["var(--paper-2)", "var(--yellow)", "var(--sky)"][i % 3], transform: `rotate(${i % 2 ? 0.8 : -0.8}deg)` }}
          >
            <div className="mono-label text-[var(--ink-3)] mb-1">{fmt(p.date)}</div>
            <h2 className="font-pixel uppercase text-[2rem] leading-[0.95] mb-2">{p.title}</h2>
            <p className="text-[0.9rem] leading-relaxed text-[var(--ink-2)]">{p.summary}</p>
            <span className="mono-label mt-3 inline-block underline underline-offset-4">read →</span>
          </Link>
        ))}
      </div>
    </Shell>
  );
};

export default DevLog;
