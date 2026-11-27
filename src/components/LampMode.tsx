import { useEffect, useRef, useState } from "react";
import { on, isTypingTarget } from "@/lib/events";

/** "Lights off": the room goes dark and your cursor becomes a desk lamp over the notebook. */
const LampMode = () => {
  const [lit, setLit] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => on("wf:lamp", () => setLit((v) => !v)), []);

  // Keyboard: L toggles, Esc turns the lights back on
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "l" || e.key === "L") setLit((v) => !v);
      if (e.key === "Escape") setLit(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!lit) return;
    document.documentElement.classList.add("lamp-on");
    const el = overlayRef.current;
    const move = (x: number, y: number) => {
      el?.style.setProperty("--lx", `${x}px`);
      el?.style.setProperty("--ly", `${y}px`);
    };
    move(window.innerWidth / 2, window.innerHeight / 2);
    const onMove = (e: PointerEvent) => move(e.clientX, e.clientY);
    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.classList.remove("lamp-on");
    };
  }, [lit]);

  if (!lit) return null;

  return (
    <>
      <div ref={overlayRef} className="lamp-overlay" aria-hidden />
      <button
        onClick={() => setLit(false)}
        className="fixed left-5 bottom-5 z-[2600] sticker bg-[var(--yellow)] !text-[0.68rem] !py-2 border-[1.5px] border-[var(--ink)]"
      >
        💡 lights on <span className="opacity-60 normal-case tracking-normal">(esc)</span>
      </button>
    </>
  );
};

export default LampMode;
