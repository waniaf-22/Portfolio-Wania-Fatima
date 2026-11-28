import { useEffect, useState } from "react";

interface PreloaderProps {
  onComplete: () => void;
}

const BLOCKS = 20;
const steps = ["opening notebook", "sharpening pencils", "compiling projects", "ready!"];

/** Notebook-style loader: pixel name + a chunky block progress bar (~1.6s) */
const Preloader = ({ onComplete }: PreloaderProps) => {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let val = 0;
    let tid: ReturnType<typeof setTimeout>;
    const tick = () => {
      val = Math.min(100, val + 2 + Math.random() * 5);
      setProgress(val);
      if (val < 100) {
        tid = setTimeout(tick, 45);
      } else {
        tid = setTimeout(() => {
          setDone(true);
          setTimeout(onComplete, 500);
        }, 250);
      }
    };
    tid = setTimeout(tick, 120);
    return () => clearTimeout(tid);
  }, [onComplete]);

  const filled = Math.round((progress / 100) * BLOCKS);
  const label = steps[Math.min(steps.length - 1, Math.floor((progress / 100) * (steps.length - 1) + 0.0001))];

  return (
    <div
      className="fixed inset-0 z-[99999] flex flex-col items-center justify-center"
      style={{
        background: "var(--paper)",
        backgroundImage: "repeating-linear-gradient(to bottom, transparent 0, transparent 31px, var(--rule) 31px, var(--rule) 32px)",
        transition: "opacity 0.5s ease, transform 0.5s ease",
        opacity: done ? 0 : 1,
        transform: done ? "translateY(-12px)" : "none",
        pointerEvents: done ? "none" : "all",
      }}
    >
      <p className="font-hand text-[1.2rem] text-[var(--ink-2)] mb-2">one sec…</p>

      <div className="select-box mb-10">
        <span className="h tl" /><span className="h tr" /><span className="h bl" /><span className="h br" />
        <div className="font-pixel uppercase text-[clamp(3rem,9vw,5.5rem)] leading-[0.85] text-[var(--ink)]">Wania</div>
      </div>

      {/* Block progress bar */}
      <div className="flex gap-[3px] p-[4px] border-[1.5px] border-[var(--ink)] bg-[var(--paper-2)] rounded-[3px]" style={{ boxShadow: "3px 3px 0 var(--ink)" }}>
        {Array.from({ length: BLOCKS }).map((_, i) => (
          <span
            key={i}
            className="block w-[10px] h-[16px] rounded-[1px] transition-colors duration-150"
            style={{
              background: i < filled
                ? ["var(--yellow)", "var(--pink)", "var(--blue)", "var(--green)"][Math.floor(i / 5)]
                : "var(--line-faint)",
            }}
          />
        ))}
      </div>

      <div className="mt-4 flex items-center gap-3 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-[var(--ink-3)]">
        <span>{label}</span>
        <span className="text-[var(--ink)] font-bold">{Math.round(progress)}%</span>
      </div>
    </div>
  );
};

export default Preloader;
