import { useEffect, useRef, useState, type ReactNode } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import aboutImg from "@/assets/about-photo.jpg";
import Drag from "@/components/Drag";
import { emit } from "@/lib/events";

/* "Just for fun": a messy desk of draggable scraps. Tidy it up, shuffle it, play the cartridge. */

type Spot = { x: number; y: number; r: number }; // x/y in % of the board, r = rotation

const HOME: Spot[] = [
  { x: 3, y: 6, r: -6 },   // polaroid
  { x: 27, y: 4, r: 4 },   // sticky: works on my machine
  { x: 52, y: 8, r: -3 },  // cartridge
  { x: 77, y: 5, r: 6 },   // floppy
  { x: 30, y: 44, r: -2 }, // mini terminal
  { x: 6, y: 64, r: 3 },   // sticky: git commit
  { x: 60, y: 50, r: -5 }, // bug sticker
  { x: 79, y: 58, r: 5 },  // heart
  { x: 45, y: 82, r: 2 },  // konami sticker
  { x: 70, y: 86, r: -4 }, // lamp sticker
];

// Phones: a tidier two-column stack (items are also drawn at 75% size there)
const HOME_MOBILE: Spot[] = [
  { x: 2, y: 1, r: -5 },   // polaroid
  { x: 54, y: 2, r: 4 },   // sticky
  { x: 50, y: 21, r: -3 }, // cartridge
  { x: 6, y: 33, r: 6 },   // floppy
  { x: 2, y: 50, r: -2 },  // mini terminal
  { x: 52, y: 66, r: 3 },  // sticky: git commit
  { x: 46, y: 41, r: -4 }, // bug sticker
  { x: 12, y: 68, r: 5 },  // heart
  { x: 2, y: 84, r: 2 },   // konami sticker
  { x: 40, y: 92, r: -3 }, // lamp sticker
];

const shuffled = (maxY: number): Spot[] =>
  HOME.map(() => ({ x: 2 + Math.random() * 74, y: 2 + Math.random() * maxY, r: Math.round(Math.random() * 16 - 8) }));

/** Position helper: keeps items inside the board on narrow screens */
const at = (s: Spot, w: number): React.CSSProperties => ({
  position: "absolute",
  left: `min(${s.x}%, calc(100% - ${w + 8}px))`,
  top: `${s.y}%`,
});

const PixelHeart = () => (
  <svg viewBox="0 0 9 8" className="w-16 h-14" shapeRendering="crispEdges" aria-hidden>
    {["011000110", "111101111", "111111111", "111111111", "011111110", "001111100", "000111000", "000010000"].map((row, y) =>
      row.split("").map((v, x) => (v === "1" ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="var(--pink)" stroke="var(--ink)" strokeWidth="0.06" /> : null)),
    )}
  </svg>
);

const Floppy = () => (
  <svg viewBox="0 0 64 64" className="w-[104px] h-[104px]" aria-hidden>
    <rect x="4" y="4" width="56" height="56" rx="4" fill="var(--blue)" stroke="var(--ink)" strokeWidth="2" />
    <rect x="16" y="4" width="32" height="20" fill="#d9d9d9" stroke="var(--ink)" strokeWidth="2" />
    <rect x="36" y="8" width="7" height="12" fill="var(--ink)" />
    <rect x="12" y="32" width="40" height="24" rx="2" fill="#fbfaf6" stroke="var(--ink)" strokeWidth="2" />
    <text x="32" y="43" textAnchor="middle" fontFamily="Space Mono, monospace" fontSize="6" fontWeight="700" fill="var(--ink)">PROJECTS</text>
    <text x="32" y="51" textAnchor="middle" fontFamily="Gochi Hand, cursive" fontSize="7" fill="var(--blue)">backup_v7</text>
  </svg>
);

const PlaygroundSection = () => {
  const boardRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();
  const home = isMobile ? HOME_MOBILE : HOME;
  const [spots, setSpots] = useState<Spot[]>(HOME);
  const [version, setVersion] = useState(0); // remount = forget drag offsets

  useEffect(() => { setSpots(isMobile ? HOME_MOBILE : HOME); setVersion((v) => v + 1); }, [isMobile]);

  const tidy = () => { setSpots(home); setVersion((v) => v + 1); };
  const shuffle = () => { setSpots(shuffled(isMobile ? 88 : 78)); setVersion((v) => v + 1); };

  const items: { w: number; node: ReactNode; as?: "div" | "figure"; className?: string }[] = [
    {
      w: 180, as: "figure", className: "polaroid w-[180px] h-[215px]",
      node: (<><span className="tape -top-3 left-1/2 -translate-x-1/2 rotate-[-5deg]" /><img src={aboutImg} alt="Wania's desk" draggable={false} /><figcaption>where the bugs live</figcaption></>),
    },
    {
      w: 170, className: "sticky-note w-[170px] bg-[var(--yellow)]",
      node: (<><span className="tape pink -top-3 left-8 rotate-[-6deg]" /><p className="font-hand text-[1.3rem] leading-tight">it works on my machine ¯\_(ツ)_/¯</p></>),
    },
    {
      w: 190, className: "w-[190px]",
      node: (
        <div className="bg-[#2b2b33] border-[1.5px] border-[var(--ink)] rounded-t-[10px] rounded-b-[4px] p-3 pb-2" style={{ boxShadow: "4px 4px 0 var(--ink)" }}>
          <div className="bg-[var(--yellow)] border-[1.5px] border-[var(--ink)] rounded-[3px] px-3 py-2.5 text-center">
            <div className="font-pixel text-[1.8rem] leading-none">BLOCK DROP</div>
            <div className="mono-label text-[0.5rem] mt-0.5">1 player · secret edition</div>
          </div>
          <div className="flex items-center justify-between mt-2">
            <span className="flex gap-1">{[0, 1, 2, 3, 4].map((i) => <i key={i} className="block w-1.5 h-3 bg-[#55555f] rounded-[1px]" />)}</span>
            <button
              onClick={() => emit("wf:tetris")}
              className="mono-label bg-[var(--green)] text-white px-2 py-1 rounded-[3px] border border-[var(--ink)] hover:brightness-110"
            >
              ▶ play
            </button>
          </div>
        </div>
      ),
    },
    { w: 104, className: "drop-shadow-[3px_3px_0_rgba(0,0,0,0.25)]", node: <Floppy /> },
    {
      w: 230, className: "terminal w-[230px]",
      node: (
        <>
          <div className="bar"><i style={{ background: "#ff5f57" }} /><i style={{ background: "#febc2e" }} /><i style={{ background: "#28c840" }} /></div>
          <div className="px-3 py-2.5 text-[0.7rem] leading-relaxed">
            <div><span className="text-[var(--green)]">$</span> npm run dev</div>
            <div className="text-[#9a9a9a]">compiling notebook…</div>
            <div className="text-[#7dffb0]">✓ ready — coffee level: low</div>
          </div>
        </>
      ),
    },
    {
      w: 180, className: "sticky-note w-[180px] bg-[var(--pink)]",
      node: (<><span className="tape mint -top-3 right-6 rotate-[5deg]" /><p className="font-mono text-[0.72rem] leading-snug">git commit -m<br />"final_FINAL_v3 (for real)"</p></>),
    },
    {
      w: 150, className: "sticker torn bg-[var(--mint)] !text-[0.7rem] !py-2",
      node: <>🐛 fixed 1 bug, found 3</>,
    },
    { w: 70, node: <PixelHeart /> },
    {
      w: 220, className: "sticker bg-white border-[1.5px] border-[var(--ink)] !text-[0.66rem] !py-2",
      node: <>try typing ↑ ↑ ↓ ↓ ← → ← → B A</>,
    },
    {
      w: 170, className: "sticker bg-[var(--sky)] !text-[0.66rem] !py-2",
      node: <>💡 press L for lamp mode</>,
    },
  ];

  return (
    <section id="playground" className="section-padding">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <p className="code-comment mb-1">playground</p>
          <h2 className="pixel-title">Just for fun</h2>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-hand text-[1.15rem] text-[var(--ink-2)] hidden sm:inline">go on, make a mess →</span>
          <button onClick={shuffle} className="btn-paper"><i className="fa-solid fa-shuffle" /> Shuffle</button>
          <button onClick={tidy} className="btn-ink"><span className="dot"><i className="fa-solid fa-broom text-[0.5rem] text-white" /></span> Tidy up</button>
        </div>
      </div>

      {/* The desk */}
      <div
        ref={boardRef}
        className="relative h-[700px] md:h-[560px] border-[1.5px] border-[var(--ink)] rounded-[6px] overflow-hidden"
        style={{
          background: "#e9e4d6",
          backgroundImage: "radial-gradient(rgba(0,0,0,0.13) 1px, transparent 1.2px)",
          backgroundSize: "18px 18px",
          boxShadow: "inset 0 2px 12px rgba(0,0,0,0.08), 5px 5px 0 var(--ink)",
        }}
      >
        {/* Coffee ring (decoration) */}
        <div
          className="absolute right-[18%] top-[34%] w-28 h-28 rounded-full pointer-events-none"
          style={{ border: "7px solid rgba(120, 72, 30, 0.14)", filter: "blur(0.6px)" }}
          aria-hidden
        />
        <span className="absolute left-4 bottom-3 mono-label text-[var(--ink-3)] pointer-events-none">desk.tsx — drag anything</span>

        {/* On phones the layer is drawn at 75% so the scraps fit side by side */}
        <div key={version} className="absolute left-0 top-0 w-full h-full max-md:w-[133.4%] max-md:h-[133.4%] max-md:scale-75 origin-top-left">
          {items.map((it, i) => (
            <div key={i} style={at(spots[i], it.w)}>
              <Drag as={it.as ?? "div"} rotate={spots[i].r} delay={i * 0.05} constraints={boardRef} className={it.className}>
                {it.node}
              </Drag>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PlaygroundSection;
