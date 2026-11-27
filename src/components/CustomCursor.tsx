import { useEffect, useRef } from "react";

const CustomCursor = () => {
  const cursorRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    const ring = ringRef.current;
    if (!cursor || !ring) return;

    let mx = 0, my = 0, rx = 0, ry = 0;

    const onMouseMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      cursor.style.transform = `translate(calc(${mx}px - 50%), calc(${my}px - 50%))`;
    };

    const animRing = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.transform = `translate(calc(${rx}px - 50%), calc(${ry}px - 50%))`;
      rafId = requestAnimationFrame(animRing);
    };

    document.addEventListener("mousemove", onMouseMove);
    let rafId = requestAnimationFrame(animRing);

    // Interactive element hover scaling — delegated so elements rendered later also work
    const SELECTOR = "a, button, .project-card, .skill-chip, .creative-card, .award-card, .cert-card";
    let hovering = false;
    const onOver = (e: MouseEvent) => {
      const isInteractive = !!(e.target as Element | null)?.closest(SELECTOR);
      if (isInteractive === hovering) return;
      hovering = isInteractive;
      cursor.style.width = isInteractive ? "6px" : "12px";
      cursor.style.height = isInteractive ? "6px" : "12px";
      ring.style.width = isInteractive ? "60px" : "40px";
      ring.style.height = isInteractive ? "60px" : "40px";
      ring.style.borderColor = isInteractive ? "rgba(6,182,212,0.8)" : "";
      ring.style.background = isInteractive ? "rgba(6,182,212,0.06)" : "";
    };
    document.addEventListener("mouseover", onOver);

    return () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseover", onOver);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      <div id="custom-cursor" ref={cursorRef} />
      <div id="cursor-ring" ref={ringRef} />
    </>
  );
};

export default CustomCursor;
