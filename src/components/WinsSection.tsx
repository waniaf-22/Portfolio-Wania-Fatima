import { wins } from "@/content/wins";

const COLORS = ["var(--yellow)", "var(--mint)", "var(--pink)", "var(--sky)", "var(--lilac)", "var(--peach)"];
const TILTS = [-2, 1.5, -1, 2, -1.5, 1];

/** Sticker wall of tech achievements. Renders nothing until src/content/wins.ts has entries. */
const WinsSection = () => {
  if (wins.length === 0) return null;

  return (
    <section id="wins" className="section-padding">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
        <div>
          <p className="code-comment mb-1">wins & certificates</p>
          <h2 className="pixel-title">Certificates</h2>
        </div>
        <span className="font-hand text-[1.2rem] text-[var(--ink-2)] rotate-[-2deg]">proof I did the homework ✨</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {wins.map((w, i) => {
          const body = (
            <div
              className="sticky-note h-full"
              style={{ background: COLORS[i % COLORS.length], transform: `rotate(${TILTS[i % TILTS.length]}deg)` }}
            >
              <span className={`tape ${["", "pink", "blue", "mint"][i % 4]} -top-3 left-1/2 -translate-x-1/2`} />
              <div className="flex items-start justify-between gap-3 mb-2">
                <span className="w-9 h-9 grid place-items-center rounded-full bg-[var(--surface)] border-[1.5px] border-[var(--ink)] shrink-0">
                  <i className={`${w.icon ?? "fa-solid fa-trophy"} text-[0.85rem]`} />
                </span>
                {w.year && <span className="mono-label bg-[var(--ink)] text-[var(--on-ink)] px-1.5 py-0.5 rounded-[2px]">{w.year}</span>}
              </div>
              <h3 className="font-pixel uppercase text-[1.7rem] leading-[0.95] mb-1">{w.title}</h3>
              {w.org && <div className="mono-label text-[var(--ink-2)] mb-2">{w.org}</div>}
              {w.note && <p className="text-[0.84rem] leading-relaxed">{w.note}</p>}
              {w.link && (
                <div className="mono-label mt-3 underline underline-offset-4">
                  {/\.(pdf|png|jpe?g|webp)$/i.test(w.link) ? "view certificate ↗" : "see project ↗"}
                </div>
              )}
            </div>
          );
          return w.link ? (
            <a key={w.title} href={w.link} target="_blank" rel="noopener noreferrer" className="no-underline text-[var(--ink)]">{body}</a>
          ) : (
            <div key={w.title}>{body}</div>
          );
        })}
      </div>
    </section>
  );
};

export default WinsSection;
