import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { createPortal } from "react-dom";
import GithubStats from "@/components/GithubStats";
import { supabaseEnabled, fetchRatings, addRating, type RatingSummary } from "@/lib/supabase";

interface Project {
  name: string;
  desc: string;
  tags: string[];
  badge?: string;
  topColor: string;
  vizType: "neural" | "bus" | "ml" | "compiler" | "tetris" | "emergency" | "crm" | "uav";
  githubUrl?: string;
  liveDemoUrl?: string;
  /*
   * Optional case-file extras. Anything left out simply doesn't show.
   *   screenshots: put images in src/assets/projects/ and import them at the top, e.g.
   *     import crm1 from "@/assets/projects/crm-dashboard.png";
   *     screenshots: [{ src: crm1, caption: "ticket dashboard" }],
   *   challenge: the hardest problem you hit (1-2 sentences)
   *   learned:   what you took away from it (1-2 sentences)
   */
  screenshots?: { src: string; caption?: string }[];
  challenge?: string;
  learned?: string;
}

const projects: Project[] = [
  {
    name: "TechServe AI CRM",
    desc: "A full-stack AI-powered CRM with JWT auth, customer & ticket management, OpenAI-driven sentiment & urgency analysis, Recharts dashboards, and automated email notifications — built on TanStack Start, PostgreSQL, and Prisma.",
    tags: ["TanStack Start", "PostgreSQL", "Prisma", "OpenAI API", "TypeScript", "Shadcn UI"],
    topColor: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    vizType: "crm",
    githubUrl: "https://github.com/waniaf-22/CRM-PROJECT-AI",
  },
  {
    name: "Waasta AI",
    desc: "A civilian emergency SOS app that connects patients to available hospitals in real time. Uses LLM-driven intent classification, live hospital API routing, and a modular service architecture built to extend to police and fire services.",
    tags: ["LLMs", "Prompt Engineering", "Python", "REST API", "JSON"],
    badge: "🏆 3rd place · AI-Mustaqbil hackathon, NASTP Karachi",
    topColor: "linear-gradient(135deg, #06b6d4, #3b82f6)",
    vizType: "emergency",
    githubUrl: "https://github.com/waniaf-22/Waasta-AI",
    liveDemoUrl: "https://waasta.vercel.app/",
  },
  {
    name: "SwiftBus",
    desc: "A full-stack bus reservation platform with a normalised 3NF relational schema, server-side session management, optimistic seat-locking to prevent concurrent double-bookings, and server-generated PDF e-tickets via REST endpoints.",
    tags: ["Node.js", "PHP", "MySQL", "REST APIs", "JavaScript"],
    topColor: "linear-gradient(135deg, #8b5cf6, #ec4899)",
    vizType: "bus",
    githubUrl: "https://github.com/waniaf-22/SwiftBus-SE-Project",
  },
  {
    name: "PixelForge Compiler",
    desc: "A browser-based IDE and 6-phase compiler for a custom retro pixel-art DSL. Lexes, parses (recursive-descent AST), validates semantics, generates IR, runs dead-code optimization, and target-executes on an HTML5 Canvas VM.",
    tags: ["Compiler Design", "Domain-Specific Languages (DSLs)", "Python / Flask", "HTML5 Canvas VM", "JavaScript"],
    topColor: "linear-gradient(135deg, #a78bfa, #ec4899)",
    vizType: "compiler",
    githubUrl: "https://github.com/waniaf-22/PixelForge-Compiler",
  },
  {
    name: "Neon Tetris",
    desc: "A premium, high-performance Tetris game built from scratch in C++ using Raylib. Implements Object-Oriented Design (OOP) and features vibrant neon aesthetics, screen shake effects, particle systems, procedural sound synthesis, and responsive DAS/ARR key-repeat controls.",
    tags: ["C++", "Raylib", "Object-Oriented Programming (OOP)", "Game Physics", "Audio Synthesis"],
    topColor: "linear-gradient(135deg, #ec4899, #8b5cf6)",
    vizType: "tetris",
    githubUrl: "https://github.com/waniaf-22/cpp-neon-tetris-raylib",
  },
  {
    name: "Movie Recommendation System",
    desc: "A matrix-factorisation recommender in PyTorch that learns user and item embeddings from sparse interaction data, trained with the Adam optimiser and L2 regularisation. Achieved RMSE below 1.0 on the held-out test split.",
    tags: ["PyTorch", "Collaborative Filtering", "Machine Learning", "Embeddings"],
    topColor: "linear-gradient(90deg, #ec4899, #f97316)",
    vizType: "ml",
    githubUrl: "https://github.com/waniaf-22/Aurora-Cinema-Lab-Movie-Recommendation-via-Matrix-Factorization-in-PyTorch",
  },
  {
    name: "Smart UAV Monitoring Dashboard",
    desc: "A high-fidelity 12-screen Figma prototype for a UAV ground control station — evaluated against Nielsen's 10 Usability Heuristics and Shneiderman's 8 Golden Rules, with two iteration cycles and WCAG 2.1 AA accessibility compliance.",
    tags: ["Figma", "HCI", "UX Design", "Prototyping", "Accessibility"],
    topColor: "linear-gradient(135deg, #10b981, #3b82f6)",
    vizType: "uav",
    githubUrl: "https://github.com/waniaf-22/Smart-UAV-Monitoring-Dashboard",
  },
];


// ─── Only draw visualizations that are actually visible (saves CPU/battery) ───
const onScreen = new WeakMap<Element, boolean>();
let visibilityObserver: IntersectionObserver | null = null;
const isOnScreen = (el: Element) => {
  if (!onScreen.has(el)) {
    visibilityObserver ??= new IntersectionObserver(
      (entries) => entries.forEach((e) => onScreen.set(e.target, e.isIntersecting)),
      { rootMargin: "120px" },
    );
    onScreen.set(el, true);
    visibilityObserver.observe(el);
  }
  return !!onScreen.get(el) && !document.hidden;
};

// ─── Mini canvas visualizations ───
function useNeuralViz(ref: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    const canvas = document.createElement("canvas");
    canvas.width = container.offsetWidth || 400;
    canvas.height = 80;
    container.innerHTML = "";
    container.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pts: { x: number; y: number; vx: number; vy: number }[] = [];
    for (let i = 0; i < 12; i++) {
      pts.push({ x: 20 + Math.random() * (canvas.width - 40), y: 10 + Math.random() * 60, vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4 });
    }

    let animId: number;
    const animate = () => {
      if (!isOnScreen(container)) { animId = requestAnimationFrame(animate); return; } // paused while off-screen
      ctx.clearRect(0, 0, canvas.width, 80);
      pts.forEach((p) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 5 || p.x > canvas.width - 5) p.vx *= -1;
        if (p.y < 5 || p.y > 75) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = "#06b6d4";
        ctx.fill();
      });
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
          if (d < 80) {
            ctx.strokeStyle = `rgba(6,182,212,${0.3 * (1 - d / 80)})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
      }
      animId = requestAnimationFrame(animate);
    };
    animate();
    return () => cancelAnimationFrame(animId);
  }, [ref]);
}

function useEmergencyViz(ref: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    const canvas = document.createElement("canvas");
    canvas.width = container.offsetWidth || 400;
    canvas.height = 80;
    container.innerHTML = "";
    container.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let t = 0;

    const patient = { x: 50, y: 40 };
    const hospitals = [
      { x: 210, y: 25, active: true },
      { x: 330, y: 55, active: false }
    ];

    const animate = () => {
      if (!isOnScreen(container)) { animId = requestAnimationFrame(animate); return; } // paused while off-screen
      t++;
      ctx.clearRect(0, 0, canvas.width, 80);
      ctx.fillStyle = "rgba(10, 10, 20, 0.15)";
      ctx.fillRect(0, 0, canvas.width, 80);

      // Draw map routes (thin dashed lines)
      ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      hospitals.forEach(h => {
        ctx.beginPath();
        ctx.moveTo(patient.x, patient.y);
        ctx.lineTo(h.x, h.y);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Draw SOS pulsing rings around Patient
      const pulseRadius = (t % 60) * 0.8;
      const opacity = 1 - (t % 60) / 60;
      ctx.strokeStyle = `rgba(239, 68, 68, ${opacity})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(patient.x, patient.y, pulseRadius, 0, Math.PI * 2);
      ctx.stroke();

      // Draw Patient node (red dot)
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(patient.x, patient.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "7px sans-serif";
      ctx.fillText("SOS", patient.x - 6, patient.y - 8);

      // Draw Hospitals
      hospitals.forEach((h, idx) => {
        const size = 12;
        ctx.fillStyle = "rgba(6, 182, 212, 0.15)";
        ctx.strokeStyle = h.active && Math.sin(t * 0.1) > 0 ? "#06b6d4" : "rgba(6, 182, 212, 0.4)";
        ctx.lineWidth = 1;
        ctx.fillRect(h.x - size/2, h.y - size/2, size, size);
        ctx.strokeRect(h.x - size/2, h.y - size/2, size, size);

        ctx.strokeStyle = "#06b6d4";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(h.x - 3, h.y); ctx.lineTo(h.x + 3, h.y);
        ctx.moveTo(h.x, h.y - 3); ctx.lineTo(h.x, h.y + 3);
        ctx.stroke();

        ctx.fillStyle = "rgba(255,255,255,0.4)";
        ctx.font = "7px sans-serif";
        ctx.fillText(`HOSPITAL ${idx + 1}`, h.x - 22, h.y - 8);
      });

      // Draw Ambulance moving along active route
      const activeHosp = hospitals[0];
      const duration = 180;
      const progress = (t % duration) / duration;
      const ambX = patient.x + (activeHosp.x - patient.x) * progress;
      const ambY = patient.y + (activeHosp.y - patient.y) * progress;

      // Glow effect for ambulance
      ctx.shadowColor = "#06b6d4";
      ctx.shadowBlur = 8;
      ctx.fillStyle = "#06b6d4";
      ctx.beginPath();
      ctx.arc(ambX, ambY, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Tail
      ctx.fillStyle = "rgba(6, 182, 212, 0.4)";
      ctx.beginPath();
      const tailX = patient.x + (activeHosp.x - patient.x) * Math.max(0, progress - 0.05);
      const tailY = patient.y + (activeHosp.y - patient.y) * Math.max(0, progress - 0.05);
      ctx.arc(tailX, tailY, 2.5, 0, Math.PI * 2);
      ctx.fill();

      animId = requestAnimationFrame(animate);
    };

    animate();
    return () => cancelAnimationFrame(animId);
  }, [ref]);
}

function useBusViz(ref: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    const canvas = document.createElement("canvas");
    canvas.width = container.offsetWidth || 400;
    canvas.height = 80;
    container.innerHTML = "";
    container.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let bx = -30;
    let animId: number;
    const animate = () => {
      if (!isOnScreen(container)) { animId = requestAnimationFrame(animate); return; } // paused while off-screen
      ctx.clearRect(0, 0, canvas.width, 80);
      bx += 0.8;
      if (bx > canvas.width + 40) bx = -40;
      ctx.fillStyle = "rgba(139,92,246,0.15)";
      ctx.fillRect(0, 30, canvas.width, 20);
      [0, 0.25, 0.5, 0.75, 1].forEach((f) => {
        const sx = f * canvas.width;
        ctx.fillStyle = f < bx / canvas.width ? "rgba(139,92,246,0.6)" : "rgba(139,92,246,0.15)";
        ctx.fillRect(sx - 8, 26, 16, 28);
      });
      ctx.fillStyle = "#8b5cf6";
      ctx.fillRect(bx - 30, 22, 60, 36);
      ctx.fillStyle = "rgba(255,255,255,0.3)";
      ctx.fillRect(bx - 20, 27, 12, 14);
      ctx.fillRect(bx - 4, 27, 12, 14);
      ctx.fillRect(bx + 12, 27, 12, 14);
      animId = requestAnimationFrame(animate);
    };
    animate();
    return () => cancelAnimationFrame(animId);
  }, [ref]);
}

function useMLViz(ref: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    const canvas = document.createElement("canvas");
    canvas.width = container.offsetWidth || 400;
    canvas.height = 80;
    container.innerHTML = "";
    container.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let t = 0;
    let animId: number;
    const animate = () => {
      if (!isOnScreen(container)) { animId = requestAnimationFrame(animate); return; } // paused while off-screen
      ctx.clearRect(0, 0, canvas.width, 80);
      const pts: { x: number; y: number }[] = [];
      for (let i = 0; i <= 50; i++) {
        const x = (canvas.width * i) / 50;
        const y = 40 + 20 * Math.sin(i * 0.3 + t * 0.02) * Math.exp(-i * 0.01);
        pts.push({ x, y });
      }
      ctx.strokeStyle = "#ec4899";
      ctx.lineWidth = 2;
      ctx.beginPath();
      pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();
      const grad = ctx.createLinearGradient(0, 0, 0, 80);
      grad.addColorStop(0, "rgba(236,72,153,0.3)");
      grad.addColorStop(1, "transparent");
      ctx.fillStyle = grad;
      ctx.beginPath();
      pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.lineTo(canvas.width, 80);
      ctx.lineTo(0, 80);
      ctx.fill();
      t++;
      animId = requestAnimationFrame(animate);
    };
    animate();
    return () => cancelAnimationFrame(animId);
  }, [ref]);
}

function useCompilerViz(ref: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    const canvas = document.createElement("canvas");
    canvas.width = container.offsetWidth || 400;
    canvas.height = 80;
    container.innerHTML = "";
    container.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // A space invader alien pixel art drawing template
    const pixels = [
      {x: 2, y: 0}, {x: 8, y: 0},
      {x: 3, y: 1}, {x: 7, y: 1},
      {x: 2, y: 2}, {x: 3, y: 2}, {x: 4, y: 2}, {x: 5, y: 2}, {x: 6, y: 2}, {x: 7, y: 2}, {x: 8, y: 2},
      {x: 1, y: 3}, {x: 2, y: 3}, {x: 4, y: 3}, {x: 5, y: 3}, {x: 6, y: 3}, {x: 8, y: 3}, {x: 9, y: 3},
      {x: 0, y: 4}, {x: 1, y: 4}, {x: 2, y: 4}, {x: 3, y: 4}, {x: 4, y: 4}, {x: 5, y: 4}, {x: 6, y: 4}, {x: 7, y: 4}, {x: 8, y: 4}, {x: 9, y: 4}, {x: 10, y: 4},
      {x: 0, y: 5}, {x: 2, y: 5}, {x: 3, y: 5}, {x: 4, y: 5}, {x: 5, y: 5}, {x: 6, y: 5}, {x: 7, y: 5}, {x: 8, y: 5}, {x: 10, y: 5},
      {x: 0, y: 6}, {x: 2, y: 6}, {x: 8, y: 6}, {x: 10, y: 6},
      {x: 3, y: 7}, {x: 4, y: 7}, {x: 6, y: 7}, {x: 7, y: 7}
    ];

    let currentPixel = 0;
    let t = 0;
    let animId: number;

    const animate = () => {
      if (!isOnScreen(container)) { animId = requestAnimationFrame(animate); return; } // paused while off-screen
      t++;
      if (t % 5 === 0) {
        ctx.fillStyle = "rgba(10, 10, 20, 0.15)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const scale = 5;
        const offsetX = (canvas.width - 11 * scale) / 2;
        const offsetY = (canvas.height - 8 * scale) / 2;

        for (let i = 0; i < Math.min(currentPixel, pixels.length); i++) {
          const p = pixels[i];
          ctx.fillStyle = `hsl(${(280 + i * 3) % 360}, 85%, 65%)`;
          ctx.fillRect(offsetX + p.x * scale, offsetY + p.y * scale, scale - 1, scale - 1);
        }

        currentPixel = (currentPixel + 1) % (pixels.length + 15);
      }
      animId = requestAnimationFrame(animate);
    };

    animate();
    return () => cancelAnimationFrame(animId);
  }, [ref]);
}

function useTetrisViz(ref: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    const canvas = document.createElement("canvas");
    canvas.width = container.offsetWidth || 400;
    canvas.height = 80;
    container.innerHTML = "";
    container.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let frame = 0;
    const colors = ["#06b6d4", "#8b5cf6", "#ec4899", "#fbbf24", "#10b981"];
    let blockY = -2;
    let blockX = 4;
    let colorIdx = 0;

    const grid = Array(4).fill(0).map(() => Array(10).fill(0));
    grid[3] = [1, 1, 2, 2, 0, 0, 3, 3, 4, 4];
    grid[2] = [0, 1, 0, 2, 0, 0, 3, 0, 4, 0];

    const animate = () => {
      if (!isOnScreen(container)) { animId = requestAnimationFrame(animate); return; } // paused while off-screen
      frame++;
      if (frame % 15 === 0) {
        blockY++;
        if (blockY > 3) {
          blockY = -2;
          colorIdx = (colorIdx + 1) % colors.length;
          if (Math.random() < 0.5) {
            grid[3] = [1, 1, 2, 2, 0, 0, 3, 3, 4, 4];
          }
        }
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "rgba(10, 10, 20, 0.15)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const cellSize = 12;
      const offsetX = (canvas.width - 10 * cellSize) / 2;
      const offsetY = (canvas.height - 4 * cellSize) / 2;

      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 10; c++) {
          if (grid[r][c] > 0) {
            ctx.fillStyle = colors[grid[r][c] - 1];
            ctx.fillRect(offsetX + c * cellSize, offsetY + r * cellSize, cellSize - 1, cellSize - 1);
          }
        }
      }

      const tShape = [
        {x: 0, y: 0}, {x: -1, y: 0}, {x: 1, y: 0}, {x: 0, y: -1}
      ];

      tShape.forEach(p => {
        const px = blockX + p.x;
        const py = blockY + p.y;
        if (px >= 0 && px < 10 && py >= 0 && py < 4) {
          ctx.fillStyle = colors[colorIdx];
          ctx.fillRect(offsetX + px * cellSize, offsetY + py * cellSize, cellSize - 1, cellSize - 1);
        }
      });

      animId = requestAnimationFrame(animate);
    };

    animate();
    return () => cancelAnimationFrame(animId);
  }, [ref]);
}

function useCRMViz(ref: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    const canvas = document.createElement("canvas");
    canvas.width = container.offsetWidth || 400;
    canvas.height = 80;
    container.innerHTML = "";
    container.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let t = 0;
    let animId: number;
    const bars = [
      { label: "MRR",  target: 0.75, color: "#6366f1" },
      { label: "CSAT", target: 0.88, color: "#8b5cf6" },
      { label: "OPEN", target: 0.50, color: "#a78bfa" },
      { label: "RES",  target: 0.62, color: "#c4b5fd" },
      { label: "SLA",  target: 0.82, color: "#818cf8" },
    ];

    const animate = () => {
      if (!isOnScreen(container)) { animId = requestAnimationFrame(animate); return; } // paused while off-screen
      t++;
      ctx.clearRect(0, 0, canvas.width, 80);
      const barW = 24, gap = 14;
      const totalW = bars.length * (barW + gap) - gap;
      const startX = (canvas.width - totalW) / 2;
      const maxH = 50, baseY = 68;

      bars.forEach((bar, i) => {
        const progress = Math.min(t / 80, 1);
        const wave = Math.sin(t * 0.04 + i * 0.8) * 2;
        const h = bar.target * maxH * progress + wave;
        const x = startX + i * (barW + gap);
        const y = baseY - h;
        ctx.fillStyle = "rgba(99,102,241,0.06)";
        ctx.fillRect(x, baseY - maxH, barW, maxH);
        const grad = ctx.createLinearGradient(0, y, 0, baseY);
        grad.addColorStop(0, bar.color + "cc");
        grad.addColorStop(1, bar.color + "33");
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, barW, h);
        ctx.fillStyle = "rgba(255,255,255,0.3)";
        ctx.font = "6px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(bar.label, x + barW / 2, 78);
      });

      const pulse = (Math.sin(t * 0.07) + 1) / 2;
      ctx.beginPath();
      ctx.arc(canvas.width - 18, 14, 3 + pulse * 2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(99,102,241,${0.2 + pulse * 0.3})`;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(canvas.width - 18, 14, 3, 0, Math.PI * 2);
      ctx.fillStyle = "#6366f1";
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.4)";
      ctx.font = "7px sans-serif";
      ctx.textAlign = "right";
      ctx.fillText("AI", canvas.width - 25, 18);

      animId = requestAnimationFrame(animate);
    };
    animate();
    return () => cancelAnimationFrame(animId);
  }, [ref]);
}

function useUAVViz(ref: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    const canvas = document.createElement("canvas");
    canvas.width = container.offsetWidth || 400;
    canvas.height = 80;
    container.innerHTML = "";
    container.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let angle = 0;
    let animId: number;
    const cx = 55, cy = 40, r = 34;
    const blips = [
      { a: 0.9, d: 0.55, decay: 0 },
      { a: 2.5, d: 0.75, decay: 0 },
      { a: 4.2, d: 0.40, decay: 0 },
    ];

    const animate = () => {
      if (!isOnScreen(container)) { animId = requestAnimationFrame(animate); return; } // paused while off-screen
      ctx.clearRect(0, 0, canvas.width, 80);

      [0.33, 0.66, 1].forEach((s, i) => {
        ctx.strokeStyle = `rgba(16,185,129,${0.08 + i * 0.06})`;
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.arc(cx, cy, r * s, 0, Math.PI * 2);
        ctx.stroke();
      });

      ctx.strokeStyle = "rgba(16,185,129,0.1)";
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy);
      ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r);
      ctx.stroke();

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, angle - 0.6, angle);
      ctx.closePath();
      const g = ctx.createLinearGradient(cx, cy, cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
      g.addColorStop(0, "rgba(16,185,129,0.0)");
      g.addColorStop(1, "rgba(16,185,129,0.25)");
      ctx.fillStyle = g;
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = "rgba(16,185,129,0.8)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
      ctx.stroke();

      blips.forEach((blip) => {
        const diff = ((angle - blip.a) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        if (diff < 0.08) blip.decay = 1;
        blip.decay *= 0.982;
        if (blip.decay > 0.05) {
          const bx = cx + Math.cos(blip.a) * r * blip.d;
          const by = cy + Math.sin(blip.a) * r * blip.d;
          ctx.fillStyle = `rgba(16,185,129,${blip.decay * 0.9})`;
          ctx.beginPath();
          ctx.arc(bx, by, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = `rgba(16,185,129,${blip.decay * 0.4})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.arc(bx, by, 5 + (1 - blip.decay) * 3, 0, Math.PI * 2);
          ctx.stroke();
        }
      });

      ctx.fillStyle = "#10b981";
      ctx.beginPath();
      ctx.arc(cx, cy, 2, 0, Math.PI * 2);
      ctx.fill();

      const metrics = [
        { label: "ALT", value: "142m" },
        { label: "SPD", value: "18m/s" },
        { label: "BAT", value: "87%" },
        { label: "GPS", value: "12sat" },
      ];
      const tx = cx + r + 16;
      const colW = (canvas.width - tx - 10) / 2;
      metrics.forEach((m, i) => {
        const mx = tx + (i % 2) * colW;
        const my = 18 + Math.floor(i / 2) * 30;
        ctx.fillStyle = "rgba(16,185,129,0.5)";
        ctx.font = "bold 6px monospace";
        ctx.textAlign = "left";
        ctx.fillText(m.label, mx, my);
        ctx.fillStyle = "rgba(255,255,255,0.7)";
        ctx.font = "bold 10px monospace";
        ctx.fillText(m.value, mx, my + 12);
      });

      angle = (angle + 0.025) % (Math.PI * 2);
      animId = requestAnimationFrame(animate);
    };
    animate();
    return () => cancelAnimationFrame(animId);
  }, [ref]);
}

// ─── Project card component ───
type Theme = { bg: string; fg: string; sub: string; tab: string; tabFg: string; chip: string; chipBorder: string; shadow: string };

const themes: Theme[] = [
  { bg: "var(--paper-2)", fg: "var(--ink)", sub: "var(--ink-2)", tab: "var(--blue)", tabFg: "#fff", chip: "#fff", chipBorder: "rgba(0,0,0,0.18)", shadow: "var(--ink)" },
  { bg: "var(--yellow)", fg: "var(--ink)", sub: "#3a3220", tab: "var(--ink)", tabFg: "var(--yellow)", chip: "rgba(255,255,255,0.55)", chipBorder: "rgba(0,0,0,0.25)", shadow: "var(--ink)" },
  { bg: "#161616", fg: "#f4f1ea", sub: "#b9b5ab", tab: "var(--yellow)", tabFg: "var(--ink)", chip: "rgba(255,255,255,0.08)", chipBorder: "rgba(255,255,255,0.18)", shadow: "var(--blue)" },
];

const tapeFor = ["", "pink", "blue", "mint", "lilac", "striped"];

const ProjectCard = ({ project, index, featured = false, onOpen, rating }: { project: Project; index: number; featured?: boolean; onOpen: () => void; rating?: RatingSummary }) => {
  const vizRef = useRef<HTMLDivElement>(null);

  if (project.vizType === "neural") useNeuralViz(vizRef);
  if (project.vizType === "bus") useBusViz(vizRef);
  if (project.vizType === "ml") useMLViz(vizRef);
  if (project.vizType === "compiler") useCompilerViz(vizRef);
  if (project.vizType === "tetris") useTetrisViz(vizRef);
  if (project.vizType === "emergency") useEmergencyViz(vizRef);
  if (project.vizType === "crm") useCRMViz(vizRef);
  if (project.vizType === "uav") useUAVViz(vizRef);

  const t = themes[index % themes.length];
  const num = String(index + 1).padStart(2, "0");

  return (
    <article
      className={`project-card relative mt-7 border-[1.5px] border-[var(--ink)] rounded-[4px] rounded-tl-none flex flex-col ${featured ? "md:col-span-2" : ""}`}
      style={{ background: t.bg, color: t.fg, boxShadow: `5px 5px 0 ${t.shadow}`, transition: "transform 0.3s, box-shadow 0.3s" }}
    >
      {/* Folder tab */}
      <div
        className="absolute -top-[29px] -left-[1.5px] flex items-center gap-2 px-3 h-[29px] border-[1.5px] border-b-0 border-[var(--ink)] rounded-t-[6px] mono-label"
        style={{ background: t.tab, color: t.tabFg }}
      >
        <span className="inline-block w-1.5 h-1.5 rounded-full" style={{ background: t.tabFg }} />
        Project {num}
        {featured && <span className="ml-1 opacity-80">· latest</span>}
      </div>

      {rating && rating.votes > 0 && (
        <span
          className="absolute -top-[27px] right-2 mono-label bg-white text-[var(--ink)] border-[1.5px] border-[var(--ink)] rounded-[3px] px-2 py-0.5"
          title={`${rating.votes} vote${rating.votes === 1 ? "" : "s"}`}
        >
          ★ {rating.average.toFixed(1)} <span className="opacity-60">({rating.votes})</span>
        </span>
      )}

      <div className={`p-5 md:p-6 flex-1 flex ${featured ? "flex-col md:flex-row gap-6" : "flex-col"}`}>
        {/* "Screen" with the live mini-visualization, taped onto the card */}
        <div className={`relative ${featured ? "md:w-[46%] shrink-0" : ""}`}>
          <span className={`tape ${tapeFor[index % tapeFor.length]} -top-3 left-5 rotate-[-5deg]`} />
          <div className={`screen flex items-center justify-center ${featured ? "h-36 md:h-full min-h-[150px]" : "h-28"}`}>
            <div ref={vizRef} className="w-full flex items-center justify-center" />
          </div>
        </div>

        <div className={`flex flex-col ${featured ? "flex-1 justify-center" : "mt-5 flex-1"}`}>
          <span className="mono-label mb-2" style={{ color: t.sub }}>● {project.tags[0]}</span>
          {project.badge && (
            <span className="sticker self-start bg-[var(--yellow)] !text-[var(--ink)] !text-[0.6rem] mb-3 rotate-[-2deg] border border-[var(--ink)]">{project.badge}</span>
          )}
          <h3 className={`font-pixel uppercase leading-[0.9] mb-3 ${featured ? "text-[2.8rem] md:text-[3.4rem]" : "text-[2.3rem]"}`}>
            {project.name}
          </h3>
          <p className="text-[0.88rem] leading-relaxed mb-5" style={{ color: t.sub }}>{project.desc}</p>

          <div className="flex flex-wrap gap-1.5 mb-5">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="font-mono text-[0.62rem] px-2 py-0.5 rounded-[2px]"
                style={{ background: t.chip, border: `1px solid ${t.chipBorder}` }}
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="mt-auto flex flex-wrap items-center gap-5 pt-1">
            <button
              onClick={onOpen}
              className="mono-label px-2.5 py-1.5 rounded-[3px] border-[1.5px] transition-transform hover:-translate-y-0.5 flex items-center gap-1.5"
              style={{ color: t.bg, background: t.fg, borderColor: t.fg }}
            >
              <i className="fa-solid fa-folder-open text-[0.7rem]" /> Open case file
            </button>
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mono-label no-underline border-b-[1.5px] pb-0.5 hover:opacity-70 transition-opacity flex items-center gap-1.5"
                style={{ color: t.fg, borderColor: t.fg }}
              >
                <i className="fa-brands fa-github text-[0.8rem]" /> View code ↗
              </a>
            )}
            {project.liveDemoUrl && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mono-label no-underline border-b-[1.5px] pb-0.5 hover:opacity-70 transition-opacity flex items-center gap-1.5"
                style={{ color: t.fg, borderColor: t.fg }}
              >
                <i className="fa-solid fa-bolt text-[0.75rem]" /> Live demo ↗
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};

// ─── Live mini-visualization, reusable outside the cards ───
// Remount per project (key={name}) so the conditional hook below is stable for each mount.
const VizScreen = ({ vizType }: { vizType: Project["vizType"] }) => {
  const ref = useRef<HTMLDivElement>(null);
  if (vizType === "neural") useNeuralViz(ref);
  if (vizType === "bus") useBusViz(ref);
  if (vizType === "ml") useMLViz(ref);
  if (vizType === "compiler") useCompilerViz(ref);
  if (vizType === "tetris") useTetrisViz(ref);
  if (vizType === "emergency") useEmergencyViz(ref);
  if (vizType === "crm") useCRMViz(ref);
  if (vizType === "uav") useUAVViz(ref);
  return (
    <div className="screen h-28 flex items-center justify-center">
      <div ref={ref} className="w-full flex items-center justify-center" />
    </div>
  );
};

// ─── Star rating (only when Supabase is configured) ───
type Ratings = Record<string, RatingSummary>;

const RateStars = ({ project, summary, onRated }: { project: string; summary?: RatingSummary; onRated: (stars: number) => void }) => {
  const key = `wf-rated-${project}`;
  const [mine, setMine] = useState<number>(() => Number(localStorage.getItem(key) || 0));
  const [hover, setHover] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);

  useEffect(() => { setMine(Number(localStorage.getItem(key) || 0)); setHover(0); setErr(false); }, [key]);

  if (!supabaseEnabled) return null;

  const rate = async (stars: number) => {
    if (mine || busy) return;
    setBusy(true);
    try {
      await addRating(project, stars);
      localStorage.setItem(key, String(stars));
      setMine(stars);
      onRated(stars);
    } catch {
      setErr(true);
    } finally {
      setBusy(false);
    }
  };

  const shown = hover || mine;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mb-6 py-3 border-y border-dashed border-[rgba(0,0,0,0.2)]">
      <span className="font-hand text-[1.25rem]">{mine ? "thanks for rating!" : "rate this project"}</span>
      <div className="flex gap-1" onMouseLeave={() => setHover(0)} role="radiogroup" aria-label={`Rate ${project}`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={mine === n}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            disabled={!!mine || busy}
            onMouseEnter={() => !mine && setHover(n)}
            onClick={() => rate(n)}
            className="text-[1.5rem] leading-none transition-transform enabled:hover:scale-125 disabled:cursor-default"
            style={{ color: n <= shown ? "var(--yellow)" : "rgba(0,0,0,0.18)", WebkitTextStroke: "1px var(--ink)" }}
          >
            ★
          </button>
        ))}
      </div>
      {summary && summary.votes > 0 && (
        <span className="font-mono text-[0.68rem] text-[var(--ink-3)]">
          avg {summary.average.toFixed(1)} · {summary.votes} vote{summary.votes === 1 ? "" : "s"}
        </span>
      )}
      {err && <span className="text-[0.75rem] text-[#b42318]">couldn't save — try again later</span>}
    </div>
  );
};

// ─── Clipboard "case file" viewer: one project per sheet, flip through like real paper ───
const Clip = () => (
  <svg viewBox="0 0 120 56" className="absolute left-1/2 -translate-x-1/2 -top-7 w-[150px] h-[70px] z-20 drop-shadow-[0_3px_2px_rgba(0,0,0,0.35)]" aria-hidden>
    <path d="M30 6 Q60 -4 90 6" fill="none" stroke="#9aa0aa" strokeWidth="5" strokeLinecap="round" />
    <path d="M38 8 L 38 26 M 82 8 L 82 26" stroke="#9aa0aa" strokeWidth="4" strokeLinecap="round" />
    <path d="M12 24 L108 24 L100 52 L20 52 Z" fill="#1b1b1f" stroke="#000" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M22 30 L98 30" stroke="#3a3a42" strokeWidth="2" />
  </svg>
);

const ClipboardViewer = ({ start, onClose, ratings, onRated }: { start: number; onClose: () => void; ratings: Ratings; onRated: (project: string, stars: number) => void }) => {
  const [[idx, dir], setPage] = useState<[number, number]>([start, 0]);
  const p = projects[idx];
  const total = projects.length;

  const go = useCallback((d: number) => setPage(([i]) => [(i + d + total) % total, d]), [total]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    // always unlock on close (don't restore a stale value captured while the preloader was locking scroll)
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [go, onClose]);

  return (
    <div className="fixed inset-0 z-[2700] grid grid-cols-[minmax(0,1fr)] place-items-center p-4 bg-[rgba(20,18,14,0.55)] backdrop-blur-[2px]" onClick={onClose}>
      <motion.div
        initial={{ y: 60, rotate: -4, opacity: 0 }}
        animate={{ y: 0, rotate: -1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 22 }}
        className="relative w-full max-w-[560px]"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={`Case file: ${p.name}`}
      >
        {/* Board */}
        <div
          className="relative rounded-[14px] border-[1.5px] border-[var(--ink)] px-4 pt-10 pb-4 md:px-6"
          style={{ background: "linear-gradient(160deg, #c9a173, #b78b5c)", boxShadow: "6px 6px 0 var(--ink), inset 0 0 0 6px rgba(255,255,255,0.08)" }}
        >
          <Clip />

          {/* Paper stack: two sheets peeking underneath */}
          <div className="absolute inset-x-6 md:inset-x-8 top-9 bottom-5 bg-[#ece8dd] rounded-[3px] rotate-[1.2deg] border border-[rgba(0,0,0,0.15)]" />
          <div className="absolute inset-x-5 md:inset-x-7 top-9 bottom-4 bg-[#f4f1e9] rounded-[3px] -rotate-[0.8deg] border border-[rgba(0,0,0,0.15)]" />

          <div className="relative" style={{ perspective: 1400 }}>
            <AnimatePresence mode="wait" initial={false} custom={dir}>
              <motion.div
                key={p.name}
                custom={dir}
                variants={{
                  enter: (d: number) => ({ rotateX: d >= 0 ? -70 : 0, y: d >= 0 ? 0 : 40, opacity: d >= 0 ? 0 : 0 }),
                  center: { rotateX: 0, y: 0, opacity: 1 },
                  exit: (d: number) => (d >= 0 ? { rotateX: 85, y: -30, opacity: 0 } : { y: 40, opacity: 0 }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.38, ease: [0.45, 0, 0.2, 1] }}
                style={{ transformOrigin: "50% 0%" }}
                className="relative bg-[var(--paper-2)] rounded-[3px] border border-[rgba(0,0,0,0.2)] px-5 md:px-7 pt-6 pb-6 max-h-[72vh] overflow-y-auto"
              >
                <div className="absolute inset-0 pointer-events-none opacity-70"
                  style={{ backgroundImage: "repeating-linear-gradient(to bottom, transparent 0, transparent 27px, var(--rule) 27px, var(--rule) 28px)" }} />

                <div className="relative">
                  <div className="flex items-center justify-between mb-3">
                    <span className="mono-label text-[var(--ink-3)]">case file · project {String(idx + 1).padStart(2, "0")}</span>
                    <span className="sticker bg-[var(--yellow)] !text-[0.55rem] rotate-[3deg]">{p.tags[0]}</span>
                  </div>

                  <h3 className="font-pixel uppercase text-[2.6rem] md:text-[3rem] leading-[0.88] mb-4">{p.name}</h3>
                  {p.badge && <span className="sticker bg-[var(--yellow)] !text-[0.62rem] mb-4 rotate-[-2deg] border border-[var(--ink)]">{p.badge}</span>}

                  <div className="relative mb-5">
                    <span className="tape -top-3 right-6 rotate-[6deg]" />
                    <VizScreen key={p.name} vizType={p.vizType} />
                  </div>

                  <p className="text-[0.92rem] leading-[1.7] text-[var(--ink-2)] mb-5">{p.desc}</p>

                  {/* Screenshots, taped onto the sheet */}
                  {p.screenshots && p.screenshots.length > 0 && (
                    <div className="flex flex-wrap gap-4 mb-6">
                      {p.screenshots.map((shot, i) => (
                        <figure key={shot.src} className="polaroid w-[46%] min-w-[150px] flex-1 h-auto !pb-7" style={{ transform: `rotate(${i % 2 ? 2 : -2}deg)` }}>
                          <span className={`tape ${i % 2 ? "pink" : "blue"} -top-3 left-1/2 -translate-x-1/2 rotate-[-4deg]`} />
                          <img src={shot.src} alt={shot.caption ?? `${p.name} screenshot ${i + 1}`} className="!h-auto aspect-[16/10] object-cover object-top" loading="lazy" />
                          {shot.caption && <figcaption>{shot.caption}</figcaption>}
                        </figure>
                      ))}
                    </div>
                  )}

                  {/* The story: hardest part + takeaway */}
                  {(p.challenge || p.learned) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                      {p.challenge && (
                        <div className="sticky-note bg-[var(--pink)] rotate-[-1deg]">
                          <div className="mono-label mb-1.5">the tricky part</div>
                          <p className="text-[0.84rem] leading-relaxed">{p.challenge}</p>
                        </div>
                      )}
                      {p.learned && (
                        <div className="sticky-note bg-[var(--mint)] rotate-[1deg]">
                          <div className="mono-label mb-1.5">what I learned</div>
                          <p className="text-[0.84rem] leading-relaxed">{p.learned}</p>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="font-hand text-[1.35rem] mb-2">built with ✓</div>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 list-none m-0 p-0 mb-6">
                    {p.tags.map((t, i) => (
                      <li key={t} className="flex items-center gap-2.5 h-7 text-[0.84rem]">
                        <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" aria-hidden>
                          <path d="M3 10 L 8 15 L 18 2" fill="none" stroke={["var(--blue)", "var(--green)", "var(--pink)"][i % 3]} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {t}
                      </li>
                    ))}
                  </ul>

                  <RateStars project={p.name} summary={ratings[p.name]} onRated={(stars) => onRated(p.name, stars)} />

                  <div className="flex flex-wrap gap-3">
                    {p.githubUrl && (
                      <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className="btn-ink no-underline">
                        <span className="dot"><i className="fa-brands fa-github text-[0.55rem] text-white" /></span> View code
                      </a>
                    )}
                    {p.liveDemoUrl && (
                      <a href={p.liveDemoUrl} target="_blank" rel="noopener noreferrer" className="btn-paper no-underline">
                        <i className="fa-solid fa-bolt" /> Live demo
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Controls */}
          <div className="relative flex items-center justify-between mt-4">
            <button onClick={() => go(-1)} className="btn-paper !py-2 !px-3" aria-label="Previous project">← prev</button>
            <span className="font-mono text-[0.7rem] font-bold text-[var(--ink)] bg-[var(--paper-2)] border-[1.5px] border-[var(--ink)] rounded-[3px] px-2 py-1">
              {String(idx + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </span>
            <button onClick={() => go(1)} className="btn-paper !py-2 !px-3" aria-label="Next project">next →</button>
          </div>
        </div>

        <button
          onClick={onClose}
          className="absolute -top-3 -right-3 w-10 h-10 rounded-full grid place-items-center bg-[var(--pink)] border-[1.5px] border-[var(--ink)] text-[var(--ink)] z-30 hover:rotate-90 transition-transform"
          style={{ boxShadow: "2px 2px 0 var(--ink)" }}
          aria-label="Close case file"
        >
          <i className="fa-solid fa-xmark" />
        </button>
        <p className="hidden md:block text-center font-hand text-[1.05rem] text-[var(--paper-2)] mt-3 drop-shadow">
          ← → to flip pages · esc to close
        </p>
      </motion.div>
    </div>
  );
};

const ProjectsSection = () => {
  const [open, setOpen] = useState<number | null>(null);
  const [ratings, setRatings] = useState<Ratings>({});

  useEffect(() => {
    if (!supabaseEnabled) return;
    fetchRatings()
      .then((rows) => setRatings(Object.fromEntries(rows.map((r) => [r.project, r]))))
      .catch(() => {});
  }, []);

  const onRated = (project: string, stars: number) =>
    setRatings((prev) => {
      const cur = prev[project] ?? { project, average: 0, votes: 0 };
      const votes = cur.votes + 1;
      return { ...prev, [project]: { project, votes, average: (cur.average * cur.votes + stars) / votes } };
    });

  return (
    <section id="projects" className="section-padding">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
        <div>
          <p className="code-comment mb-1">explore my work</p>
          <h2 className="pixel-title">Featured Works</h2>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-hand text-[1.15rem] text-[var(--ink-2)] hidden sm:inline">open any case file ↓</span>
          <span className="sticker bg-[var(--green)] text-white rotate-[3deg]">
            <i className="fa-solid fa-circle-check" /> all builds passing
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-7 gap-y-10">
        {projects.map((p, i) => (
          <ProjectCard key={p.name} project={p} index={i} featured={i === 0} onOpen={() => setOpen(i)} rating={ratings[p.name]} />
        ))}
      </div>

      <GithubStats />

      {/* Portal: the section sits inside a transformed reveal wrapper, which would trap position:fixed */}
      {createPortal(
        <AnimatePresence>{open !== null && <ClipboardViewer start={open} onClose={() => setOpen(null)} ratings={ratings} onRated={onRated} />}</AnimatePresence>,
        document.body,
      )}
    </section>
  );
};

export default ProjectsSection;
