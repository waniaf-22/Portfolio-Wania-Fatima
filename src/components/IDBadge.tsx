import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import profileImg from "@/assets/wania-profile.jpg";

const STRAP = 150; // lanyard length in px (anchor → badge clip)

/**
 * Square crop of the profile photo, from just above the head down to the hands.
 * Source is 960x1280; crop window = x 155-855, y 330-1030 (700x700).
 * Fills its (square, overflow-hidden, positioned) parent.
 */
export const ProfileCrop = () => (
  <img
    src={profileImg}
    alt="Wania Fatima"
    draggable={false}
    className="absolute max-w-none select-none"
    style={{ width: "137.14%", left: "-22.14%", top: "-47.14%" }}
  />
);

/** Pseudo-random but stable barcode bars */
const BARS = Array.from({ length: 34 }, (_, i) => ((i * 7919) % 5) + 1);

/**
 * Student ID badge hanging from a lanyard. It sways on its own,
 * and you can grab it, yank it around and watch it spring back.
 */
const IDBadge = () => {
  // drag offset of the badge relative to where it hangs
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  // the badge tilts away from the direction you pull it
  const tilt = useSpring(useTransform(x, [-220, 220], [28, -28]), { stiffness: 120, damping: 10 });
  // lanyard: anchor at (0,0) → clip at (x, STRAP + y), with a little slack
  const path = useTransform([x, y], ([dx, dy]: number[]) => {
    const ex = dx, ey = STRAP + dy;
    const slack = Math.max(0, 40 - Math.hypot(dx, dy) * 0.15);
    return `M -7 0 Q ${ex * 0.5 - 6} ${ey * 0.55 + slack} ${ex - 7} ${ey} M 7 0 Q ${ex * 0.5 + 6} ${ey * 0.55 + slack} ${ex + 7} ${ey}`;
  });

  return (
    <motion.div
      className="relative w-0 h-0"
      style={{ transformOrigin: "0px 0px" }}
      animate={{ rotate: [2.5, -2.5, 2.5] }}
      transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
      aria-label="Wania's student ID badge — drag it!"
    >
      {/* Lanyard straps */}
      <svg className="absolute overflow-visible pointer-events-none" style={{ left: 0, top: 0 }} width="1" height="1" aria-hidden>
        <motion.path d={path} fill="none" stroke="var(--blue)" strokeWidth="9" strokeLinecap="round" />
        <motion.path d={path} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.2" strokeDasharray="2 5" />
      </svg>

      {/* Thumbtack pinning the lanyard to the page */}
      <span className="absolute -left-[9px] -top-[9px] w-[18px] h-[18px] rounded-full border-[1.5px] border-[var(--ink)] z-20"
        style={{ background: "radial-gradient(circle at 35% 35%, #ff9cc4, var(--pink) 60%)", boxShadow: "1px 2px 0 rgba(0,0,0,0.3)" }} aria-hidden />

      {/* Badge */}
      <motion.div
        drag
        dragSnapToOrigin
        dragElastic={0.55}
        dragTransition={{ bounceStiffness: 180, bounceDamping: 9 }}
        whileDrag={{ cursor: "grabbing", scale: 1.04 }}
        style={{ x, y, rotate: tilt, left: -95, top: STRAP - 6, transformOrigin: "50% 0%" }}
        className="absolute w-[190px] cursor-grab touch-none select-none"
      >
        {/* metal clip */}
        <div className="mx-auto w-9 h-6 rounded-t-[6px] border-[1.5px] border-[var(--ink)] bg-[#cfd3da] relative z-10">
          <div className="absolute left-1/2 -translate-x-1/2 bottom-[3px] w-4 h-1.5 rounded-full bg-[var(--ink)]" />
        </div>

        <div
          className="-mt-1 bg-[var(--paper-2)] border-[1.5px] border-[var(--ink)] rounded-[10px] overflow-hidden"
          style={{ boxShadow: "0 18px 30px -14px rgba(0,0,0,0.45), 3px 3px 0 var(--ink)" }}
        >
          {/* slot punch */}
          <div className="mx-auto mt-2 w-10 h-2 rounded-full bg-[var(--paper)] border border-[rgba(0,0,0,0.25)]" />

          <div className="flex items-center justify-between px-3 pt-2 pb-1.5 border-b border-dashed border-[rgba(0,0,0,0.2)]">
            <span className="mono-label text-[0.52rem]">FAST NUCES</span>
            <span className="mono-label text-[0.52rem] bg-[var(--green)] text-white px-1.5 py-[1px] rounded-[2px]">student</span>
          </div>

          <div className="p-3 pt-2.5">
            <div className="relative w-full aspect-square rounded-[4px] overflow-hidden border-[1.5px] border-[var(--ink)] bg-[var(--sky)]">
              <ProfileCrop />
              <span className="absolute top-1.5 right-1.5 sticker bg-[var(--yellow)] !text-[0.5rem] !px-1.5 !py-0.5 rotate-[4deg]">AI builder</span>
            </div>
            <div className="font-pixel text-[1.75rem] leading-[0.9] uppercase mt-2.5">Wania Fatima</div>
            <div className="font-mono text-[0.6rem] text-[var(--ink-3)] mt-0.5">BS Computer Science · '27</div>

            {/* barcode */}
            <div className="flex items-end gap-[1.5px] h-6 mt-2.5" aria-hidden>
              {BARS.map((w, i) => (
                <span key={i} className="block h-full bg-[var(--ink)]" style={{ width: w * 0.8 }} />
              ))}
            </div>
            <div className="font-mono text-[0.5rem] tracking-[0.3em] text-[var(--ink-3)] mt-0.5">WF-2023-CS-AI</div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default IDBadge;
