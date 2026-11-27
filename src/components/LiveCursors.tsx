import { useEffect, useState } from "react";
import { motion, useAnimationControls } from "framer-motion";

/**
 * A few Figma-style "collaborator" cursors drifting slowly around the hero,
 * as if my skills were co-editing the page. Decorative only.
 */
const CURSORS = [
  { label: "Python", color: "#f6cf45", text: "#161616", start: { x: 0.16, y: 0.86 } },
  { label: "React", color: "#3557ff", text: "#ffffff", start: { x: 0.88, y: 0.4 } },
  { label: "PyTorch", color: "#ff6fa8", text: "#161616", start: { x: 0.74, y: 0.78 } },
];

// Keep cursors in the side gutters / lower area so they never sit on the name
const ZONES = [
  { x: [0.04, 0.24], y: [0.8, 0.92] }, // below the hanging ID badge
  { x: [0.84, 0.95], y: [0.3, 0.85] },  // right gutter, clear of the name box
  { x: [0.3, 0.7], y: [0.82, 0.9] },
];

const rand = (a: number, b: number) => a + Math.random() * (b - a);

const Cursor = ({ c, bounds }: { c: (typeof CURSORS)[number]; bounds: { w: number; h: number } }) => {
  const controls = useAnimationControls();

  useEffect(() => {
    let alive = true;
    const loop = async () => {
      await controls.set({ x: c.start.x * bounds.w, y: c.start.y * bounds.h, opacity: 0 });
      await controls.start({ opacity: 1, transition: { duration: 0.6, delay: 1.6 + Math.random() } });
      while (alive) {
        const z = ZONES[Math.floor(Math.random() * ZONES.length)];
        await controls.start({
          x: rand(z.x[0], z.x[1]) * bounds.w,
          y: rand(z.y[0], z.y[1]) * bounds.h,
          transition: { duration: rand(2.8, 4.5), ease: [0.45, 0, 0.2, 1] },
        });
        if (!alive) break;
        // little "click"
        await controls.start({ scale: [1, 0.85, 1], transition: { duration: 0.25 } });
        await new Promise((r) => setTimeout(r, rand(700, 2200)));
      }
    };
    loop();
    return () => { alive = false; controls.stop(); };
  }, [c, bounds, controls]);

  return (
    <motion.div animate={controls} className="absolute left-0 top-0" style={{ opacity: 0 }}>
      <svg width="18" height="20" viewBox="0 0 18 20" className="drop-shadow-[1px_2px_0_rgba(0,0,0,0.25)]">
        <path d="M2 1.5 L 2 16 L 6 12.5 L 9 18.5 L 11.5 17.3 L 8.6 11.4 L 14 11.2 Z" fill={c.color} stroke="#161616" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
      <span
        className="absolute left-3.5 top-4 font-mono text-[0.6rem] font-bold px-1.5 py-0.5 rounded-[3px] whitespace-nowrap border border-[#161616]"
        style={{ background: c.color, color: c.text }}
      >
        {c.label}
      </span>
    </motion.div>
  );
};

const LiveCursors = () => {
  const [bounds, setBounds] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const measure = () => {
      const hero = document.getElementById("hero");
      setBounds(desktop.matches && !reduced.matches && hero ? { w: hero.clientWidth, h: hero.clientHeight } : null);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  if (!bounds) return null;
  return (
    <div className="absolute inset-0 pointer-events-none z-[15]" aria-hidden>
      {CURSORS.map((c) => <Cursor key={c.label} c={c} bounds={bounds} />)}
    </div>
  );
};

export default LiveCursors;
