import { useState, useCallback } from "react";
import Preloader from "@/components/Preloader";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import AboutSection from "@/components/AboutSection";
import ToolsSection from "@/components/ToolsSection";
import SkillsSection from "@/components/SkillsSection";
import ProjectsSection from "@/components/ProjectsSection";
import PlaygroundSection from "@/components/PlaygroundSection";
import EducationSection from "@/components/EducationSection";
import ContactSection from "@/components/ContactSection";
import WinsSection from "@/components/WinsSection";
import QuotesSection from "@/components/QuotesSection";
import GuestbookSection from "@/components/GuestbookSection";
import { wins } from "@/content/wins";
import { quotes } from "@/content/quotes";
import { supabaseEnabled } from "@/lib/supabase";
import Footer from "@/components/Footer";
import TetrisGame from "@/components/TetrisGame";
import LampMode from "@/components/LampMode";
import CommandPalette from "@/components/CommandPalette";
import { ScrollProgress, InteractionFX, Reveal, BackToTop } from "@/components/Effects";

/** Hand-drawn dashed "page break" between sections */
const Divider = () => (
  <div className="max-w-[1100px] mx-auto px-6 md:px-16" aria-hidden>
    <svg viewBox="0 0 1000 12" preserveAspectRatio="none" className="w-full h-3 text-[var(--ink)] opacity-25">
      <path d="M0 6 Q 50 1 100 6 T 200 6 T 300 6 T 400 6 T 500 6 T 600 6 T 700 6 T 800 6 T 900 6 T 1000 6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 7" />
    </svg>
  </div>
);

const Index = () => {
  const [loaded, setLoaded] = useState(false);

  const handlePreloaderDone = useCallback(() => {
    setLoaded(true);
    document.body.style.overflow = "";
  }, []);

  if (!loaded) {
    document.body.style.overflow = "hidden";
  }

  return (
    <>
      {!loaded && <Preloader onComplete={handlePreloaderDone} />}

      <div
        style={{
          opacity: loaded ? 1 : 0,
          // "none" (not translateY(0)) so fixed children like the navbar stay pinned to the viewport
          transform: loaded ? "none" : "translateY(16px)",
          transition: loaded ? "opacity 0.7s ease 0.1s, transform 0.7s ease 0.1s" : "none",
        }}
      >
        <InteractionFX />
        <Navbar />
        <HeroSection />
        <Reveal><AboutSection /></Reveal>
        <Divider />
        <Reveal><ToolsSection /></Reveal>
        <Divider />
        <Reveal><SkillsSection /></Reveal>
        <Divider />
        <Reveal><ProjectsSection /></Reveal>
        <Divider />
        <Reveal><PlaygroundSection /></Reveal>
        <Divider />
        <Reveal><EducationSection /></Reveal>
        <Divider />
        {/* These appear automatically once they have content / Supabase keys */}
        {wins.length > 0 && (<><Reveal><WinsSection /></Reveal><Divider /></>)}
        {quotes.length > 0 && (<><Reveal><QuotesSection /></Reveal><Divider /></>)}
        {supabaseEnabled && (<><Reveal><GuestbookSection /></Reveal><Divider /></>)}
        <Reveal><ContactSection /></Reveal>
        <Footer />
      </div>
      {loaded && <ScrollProgress />}
      {loaded && <BackToTop />}
      <TetrisGame />
      <LampMode />
      <CommandPalette />
    </>
  );
};

export default Index;
