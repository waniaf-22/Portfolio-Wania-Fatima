import { useEffect, useState, type ReactNode } from "react";
import { motion, useScroll, useSpring } from "framer-motion";

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = () =>
  typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches;

/* ─── Highlighter-stripe scroll progress bar ─── */
export const ScrollProgress = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 25, mass: 0.3 });
  return <motion.div className="scroll-progress" style={{ scaleX }} />;
};

/* ─── Gentle paper-tilt on project cards (event delegation) ─── */
const TILT_SELECTOR = ".project-card, .tilt";

export const InteractionFX = () => {
  useEffect(() => {
    if (!finePointer() || reducedMotion()) return;
    let tiltEl: HTMLElement | null = null;

    const reset = () => {
      if (!tiltEl) return;
      tiltEl.style.transform = "";
      tiltEl.classList.remove("is-tilting");
      tiltEl = null;
    };

    const onMove = (e: MouseEvent) => {
      const card = (e.target as Element | null)?.closest<HTMLElement>(TILT_SELECTOR) ?? null;
      if (card !== tiltEl) reset();
      if (!card) return;
      tiltEl = card;
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      card.classList.add("is-tilting");
      card.style.transform = `perspective(1000px) rotateX(${(0.5 - py) * 4}deg) rotateY(${(px - 0.5) * 4}deg) translate(-2px, -2px)`;
    };

    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseleave", reset);
    return () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", reset);
    };
  }, []);
  return null;
};

/* ─── Section reveal on scroll ─── */
export const Reveal = ({ children }: { children: ReactNode }) => (
  <motion.div
    initial={{ opacity: 0, y: 50 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.06 }}
    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
  >
    {children}
  </motion.div>
);

/* ─── Back-to-top sticker ─── */
export const BackToTop = () => {
  const [visible, setVisible] = useState(false);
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
      <span className="font-pixel text-[1.4rem] leading-none">↑</span>
    </button>
  );
};
