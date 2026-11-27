import { useState, useCallback } from "react";
import Preloader from "@/components/Preloader";
import CustomCursor from "@/components/CustomCursor";
import NoiseOverlay from "@/components/NoiseOverlay";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import AboutSection from "@/components/AboutSection";
import ToolsSection from "@/components/ToolsSection";
import SkillsSection from "@/components/SkillsSection";
import ProjectsSection from "@/components/ProjectsSection";
import EducationSection from "@/components/EducationSection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import { ScrollProgress, CursorSpotlight, InteractionFX, Reveal, BackToTop } from "@/components/Effects";

const Divider = () => <div className="section-divider" />;

const Index = () => {
  const [loaded, setLoaded] = useState(false);

  const handlePreloaderDone = useCallback(() => {
    setLoaded(true);
    // Unlock body scroll
    document.body.style.overflow = "";
  }, []);

  // Lock scroll while preloader is showing
  if (!loaded) {
    document.body.style.overflow = "hidden";
  }

  return (
    <>
      {/* Preloader — unmounts itself after fade-out */}
      {!loaded && <Preloader onComplete={handlePreloaderDone} />}

      {/* Main content — fades in once preloader completes */}
      <div
        style={{
          opacity: loaded ? 1 : 0,
          // "none" (not translateY(0)) so fixed children like the navbar stay pinned to the viewport
          transform: loaded ? "none" : "translateY(16px)",
          transition: loaded ? "opacity 0.7s ease 0.1s, transform 0.7s ease 0.1s" : "none",
        }}
      >
        <CustomCursor />
        <NoiseOverlay />
        <CursorSpotlight />
        <InteractionFX />
        <Navbar />
        <HeroSection />
        <Divider />
        <Reveal><AboutSection /></Reveal>
        <Divider />
        <Reveal><ToolsSection /></Reveal>
        <Divider />
        <Reveal><SkillsSection /></Reveal>
        <Divider />
        <Reveal><ProjectsSection /></Reveal>
        <Divider />
        <Reveal><EducationSection /></Reveal>
        <Divider />
        <Reveal><ContactSection /></Reveal>
        <Footer />
      </div>
      {loaded && <ScrollProgress />}
      {loaded && <BackToTop />}
    </>
  );
};

export default Index;
