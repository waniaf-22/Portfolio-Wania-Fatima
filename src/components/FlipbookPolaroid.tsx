import { useEffect, useRef, useState } from "react";

// Stop-motion frames pulled from a short clip (src/assets/flipbook/frame-1..8.jpg)
const FRAMES = Object.entries(
  import.meta.glob("../assets/flipbook/frame-*.jpg", { eager: true, import: "default" }) as Record<string, string>,
)
  .sort(([a], [b]) => parseInt(a.match(/frame-(\d+)/)![1]) - parseInt(b.match(/frame-(\d+)/)![1]))
  .map(([, src]) => src);

// play forward then backward so the loop never "jumps"
const SEQUENCE = [...FRAMES.keys(), ...[...FRAMES.keys()].slice(1, -1).reverse()];
const FPS = 4.5;

/**
 * Polaroid that plays a short stop-motion flipbook of me.
 * Pauses while off-screen; shows a still frame for reduced-motion visitors; click to pause/play.
 */
const FlipbookPolaroid = ({ caption = "caught mid-build", className = "" }: { caption?: string; className?: string }) => {
  const ref = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "80px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || paused || reduced || FRAMES.length < 2) return;
    const id = window.setInterval(() => setStep((s) => (s + 1) % SEQUENCE.length), 1000 / FPS);
    return () => window.clearInterval(id);
  }, [visible, paused, reduced]);

  const frame = SEQUENCE[step] ?? 0;
  // tiny per-frame jitter = hand-made stop-motion feel
  const jitter = reduced ? 0 : ((frame * 37) % 5) * 0.18 - 0.36;

  return (
    <figure
      ref={ref}
      className={`polaroid w-[200px] h-[268px] cursor-pointer select-none ${className}`}
      onClick={() => setPaused((p) => !p)}
      title={paused ? "play" : "pause"}
      aria-label="Stop-motion clip of Wania in a black suit on an open road"
    >
      <span className="tape -top-3 left-1/2 -translate-x-1/2 rotate-[-6deg]" />
      <div className="relative w-full h-full overflow-hidden bg-[var(--sky)]">
        {FRAMES.map((src, i) => (
          <img
            key={src}
            src={src}
            alt=""
            draggable={false}
            className="absolute inset-0"
            style={{ opacity: i === frame ? 1 : 0, transform: `rotate(${jitter}deg) scale(1.03)` }}
          />
        ))}
        <span className="absolute top-1.5 left-1.5 mono-label text-[0.5rem] bg-[rgba(22,22,22,0.75)] text-white px-1.5 py-0.5 rounded-[2px] flex items-center gap-1">
          <i className={`block w-1.5 h-1.5 rounded-full ${paused ? "bg-[#9a9a9a]" : "bg-[#ff5a4e] animate-pulse"}`} />
          {paused ? "paused" : "stop-motion"}
        </span>
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
};

export default FlipbookPolaroid;
