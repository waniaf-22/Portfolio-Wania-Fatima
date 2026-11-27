import HeroTerminal from "@/components/HeroTerminal";
import Drag from "@/components/Drag";
import IDBadge, { ProfileCrop } from "@/components/IDBadge";
import LiveCursors from "@/components/LiveCursors";

/** Clean hero: name, one-line pitch, the interactive terminal, two actions. */
const HeroSection = () => (
  <section id="hero" className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden pt-24 pb-16">
    {/* Hanging student ID badge (wide screens) */}
    <div className="hidden xl:block absolute left-[13%] top-[84px] z-20 fade-in d3">
      <IDBadge />
    </div>

    {/* Figma-style collaborator cursors (desktop only) */}
    <LiveCursors />

    <div className="relative z-10 flex flex-col items-center text-center w-full max-w-[860px] px-6">
      {/* Small taped photo for screens where the hanging badge is hidden */}
      <Drag as="div" rotate={-4} delay={0.3} className="xl:hidden relative mb-5 bg-white p-1.5 pb-5 shadow-[0_10px_20px_-10px_rgba(0,0,0,0.45)]">
        <span className="tape -top-3 left-1/2 -translate-x-1/2 rotate-[3deg] !w-14 !h-4" />
        <span className="block relative w-[92px] h-[92px] overflow-hidden">
          <ProfileCrop />
        </span>
        <span className="absolute bottom-0.5 left-0 right-0 text-center font-hand text-[0.8rem] text-[#3d3d3d]">hi! 👋</span>
      </Drag>
      <p className="font-hand text-[1.3rem] text-[var(--ink-2)] fade-in d1 mb-8 md:mb-4">hello, my name is</p>

      {/* Name inside a design-tool selection box */}
      <div className="relative fade-in d2 mb-14">
        <Drag rotate={-5} delay={0.6} className="sticker absolute -top-8 -left-4 md:-left-12 bg-[var(--mint)] z-10">
          <i className="fa-solid fa-robot" /> AI Builder
        </Drag>
        <Drag rotate={4} delay={0.7} className="sticker absolute -bottom-11 -right-2 md:-right-10 bg-[var(--yellow)] z-10">
          CS @ FAST NUCES
        </Drag>

        <div className="select-box">
          <span className="h tl" /><span className="h tr" /><span className="h bl" /><span className="h br" />
          <h1 className="font-pixel uppercase text-[clamp(3.6rem,11vw,8.5rem)] leading-[0.82] text-[var(--ink)] m-0">
            Wania Fatima
          </h1>
          <span className="dim">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#7dffb0] mr-1.5 align-middle animate-pulse" />
            open to opportunities
          </span>
        </div>
      </div>

      {/* Tagline */}
      <h2 className="fade-in d3 text-[clamp(1.4rem,3vw,2.2rem)] font-semibold tracking-tight leading-[1.25] text-[var(--ink)] max-w-[640px] mb-8">
        <span className="highlight">AI & software engineer</span> in the making, turning models into products people{" "}
        <span className="squiggle">actually use</span>.
      </h2>

      {/* Interactive terminal */}
      <div className="fade-in d4 w-full flex justify-center mb-9">
        <HeroTerminal />
      </div>

      {/* CTAs */}
      <div className="flex flex-wrap justify-center gap-4 fade-in d5">
        <a href="#projects" className="btn-ink no-underline">
          <span className="dot"><i className="fa-solid fa-table-cells-large text-[0.5rem] text-white" /></span>
          See my work
        </a>
        <a href="#contact" className="btn-paper no-underline">
          <i className="fa-solid fa-envelope" /> Contact me
        </a>
      </div>
    </div>

    {/* Scroll cue */}
    <a href="#about" className="absolute bottom-6 left-1/2 -translate-x-1/2 font-hand text-[1.05rem] text-[var(--ink-3)] no-underline fade-in d6 float-slow">
      scroll ↓
    </a>
  </section>
);

export default HeroSection;
