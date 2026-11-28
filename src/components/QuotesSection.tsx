import { quotes } from "@/content/quotes";

const NOTE_COLORS = ["var(--paper-2)", "var(--yellow)", "var(--sky)", "var(--mint)"];

/** Notes people left about my work. Renders nothing until src/content/quotes.ts has entries. */
const QuotesSection = () => {
  if (quotes.length === 0) return null;

  return (
    <section id="kind-words" className="section-padding">
      <p className="code-comment mb-1">kind words</p>
      <h2 className="pixel-title mb-10">Notes from people</h2>

      <div className="columns-1 md:columns-2 lg:columns-3 gap-6 [&>*]:mb-6">
        {quotes.map((q, i) => (
          <figure
            key={q.name + i}
            className="sticky-note break-inside-avoid border-[1.5px] border-[var(--ink)]"
            style={{ background: NOTE_COLORS[i % NOTE_COLORS.length], transform: `rotate(${i % 2 ? 1.2 : -1.2}deg)` }}
          >
            <span className={`tape ${i % 2 ? "lilac" : "pink"} -top-3 left-8 rotate-[-5deg]`} />
            <div className="font-pixel text-[3rem] leading-[0.5] mb-2 text-[var(--ink-3)]">“</div>
            <blockquote className="font-hand text-[1.3rem] leading-snug m-0">{q.text}</blockquote>
            <figcaption className="mt-4 flex items-center gap-2">
              <span className="w-7 h-7 rounded-full grid place-items-center bg-[var(--ink)] text-[var(--on-ink)] font-pixel text-[1rem]">
                {q.name.charAt(0)}
              </span>
              <span>
                {q.link ? (
                  <a href={q.link} target="_blank" rel="noopener noreferrer" className="font-semibold text-[0.85rem] text-[var(--ink)]">{q.name} ↗</a>
                ) : (
                  <span className="font-semibold text-[0.85rem]">{q.name}</span>
                )}
                {q.role && <span className="block mono-label text-[var(--ink-3)]">{q.role}</span>}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
};

export default QuotesSection;
