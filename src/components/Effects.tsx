import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useScroll, useSpring } from "framer-motion";

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = () =>
  typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches;

/* ─── Gradient scroll progress bar ─── */
export const ScrollProgress = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 25, mass: 0.3 });
  return <motion.div className="scroll-progress" style={{ scaleX }} />;
};

/* ─── Soft spotlight that follows the mouse across the page ─── */
export const CursorSpotlight = () => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!finePointer() || reducedMotion()) return;
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const onMove = (e: MouseEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty("--sx", `${e.clientX}px`);
        el.style.setProperty("--sy", `${e.clientY}px`);
        el.style.opacity = "1";
      });
    };
    document.addEventListener("mousemove", onMove);
    return () => {
      document.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);
  return <div ref={ref} className="cursor-spotlight" aria-hidden />;
};

/* ─── 3D tilt on cards + magnetic buttons (event delegation, works for any card added later) ─── */
const TILT_SELECTOR = ".project-card, .award-card, .cert-card, .creative-card, .tilt";
const MAGNET_SELECTOR = ".magnetic";

export const InteractionFX = () => {
  useEffect(() => {
    if (!finePointer() || reducedMotion()) return;
    let tiltEl: HTMLElement | null = null;
    let magnetEl: HTMLElement | null = null;

    const resetTilt = () => {
      if (!tiltEl) return;
      tiltEl.style.transform = "";
      tiltEl.classList.remove("is-tilting");
      tiltEl = null;
    };
    const resetMagnet = () => {
      if (!magnetEl) return;
      magnetEl.style.transform = "";
      magnetEl = null;
    };

    const onMove = (e: MouseEvent) => {
      const target = e.target as Element | null;
      const card = target?.closest<HTMLElement>(TILT_SELECTOR) ?? null;
      if (card !== tiltEl) resetTilt();
      if (card) {
        tiltEl = card;
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        card.classList.add("is-tilting");
        card.style.setProperty("--mx", `${px * 100}%`);
        card.style.setProperty("--my", `${py * 100}%`);
        card.style.transform = `perspective(900px) rotateX(${(0.5 - py) * 7}deg) rotateY(${(px - 0.5) * 7}deg) translateY(-4px)`;
      }

      const btn = target?.closest<HTMLElement>(MAGNET_SELECTOR) ?? null;
      if (btn !== magnetEl) resetMagnet();
      if (btn) {
        magnetEl = btn;
        const r = btn.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        btn.style.transform = `translate(${dx * 0.25}px, ${dy * 0.35}px)`;
      }
    };
    const onLeaveDoc = () => {
      resetTilt();
      resetMagnet();
    };

    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseleave", onLeaveDoc);
    return () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeaveDoc);
    };
  }, []);
  return null;
};

/* ─── Section reveal on scroll ─── */
export const Reveal = ({ children }: { children: ReactNode }) => (
  <motion.div
    initial={{ opacity: 0, y: 60, filter: "blur(8px)" }}
    whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
    viewport={{ once: true, amount: 0.08 }}
    transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
  >
    {children}
  </motion.div>
);

/* ─── Back-to-top button with circular progress ring ─── */
export const BackToTop = () => {
  const [visible, setVisible] = useState(false);
  const { scrollYProgress } = useScroll();
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className={`back-to-top ${visible ? "is-visible" : ""}`}
    >
      <svg viewBox="0 0 48 48" className="absolute inset-0 -rotate-90">
        <circle cx="24" cy="24" r="21" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="2" />
        <motion.circle
          cx="24"
          cy="24"
          r="21"
          fill="none"
          stroke="url(#btt-grad)"
          strokeWidth="2"
          strokeLinecap="round"
          style={{ pathLength: scrollYProgress }}
        />
        <defs>
          <linearGradient id="btt-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#06b6d4" />
            <stop offset="50%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#ec4899" />
          </linearGradient>
        </defs>
      </svg>
      <i className="fa-solid fa-arrow-up relative text-[0.85rem]" />
    </button>
  );
};
