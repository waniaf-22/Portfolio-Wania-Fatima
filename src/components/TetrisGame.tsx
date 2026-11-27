import { useCallback, useEffect, useRef, useState } from "react";
import { on } from "@/lib/events";

/* A tiny pixel Tetris, opened by the Konami code, the terminal (`tetris`),
   the command palette, or the playground cartridge. */

const COLS = 10;
const ROWS = 20;
const SZ = 22;

const COLORS = ["#f6cf45", "#ff6fa8", "#3557ff", "#2fbf71", "#b8b2ff", "#ffc2a1", "#a7d3ff"];
const SHAPES: number[][][] = [
  [[1, 1, 1, 1]],          // I
  [[1, 1], [1, 1]],        // O
  [[0, 1, 0], [1, 1, 1]],  // T
  [[0, 1, 1], [1, 1, 0]],  // S
  [[1, 1, 0], [0, 1, 1]],  // Z
  [[1, 0, 0], [1, 1, 1]],  // J
  [[0, 0, 1], [1, 1, 1]],  // L
];

type Piece = { shape: number[][]; color: number; x: number; y: number };
type Board = number[][]; // 0 = empty, otherwise color index + 1

const emptyBoard = (): Board => Array.from({ length: ROWS }, () => Array(COLS).fill(0));
const randomPiece = (): Piece => {
  const i = Math.floor(Math.random() * SHAPES.length);
  const shape = SHAPES[i];
  return { shape, color: i, x: Math.floor((COLS - shape[0].length) / 2), y: -1 };
};
const rotate = (m: number[][]) => m[0].map((_, c) => m.map((row) => row[c]).reverse());

const collides = (b: Board, p: Piece, dx = 0, dy = 0, shape = p.shape) =>
  shape.some((row, r) =>
    row.some((v, c) => {
      if (!v) return false;
      const x = p.x + c + dx;
      const y = p.y + r + dy;
      return x < 0 || x >= COLS || y >= ROWS || (y >= 0 && b[y][x] !== 0);
    }),
  );

const LINE_POINTS = [0, 100, 300, 500, 800];

const TetrisGame = () => {
  const [open, setOpen] = useState(false);
  const [score, setScore] = useState(0);
  const [lines, setLines] = useState(0);
  const [best, setBest] = useState(() => Number(localStorage.getItem("wf-tetris-best") || 0));
  const [state, setState] = useState<"playing" | "paused" | "over">("playing");

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const game = useRef({ board: emptyBoard(), piece: randomPiece(), next: randomPiece(), score: 0, lines: 0, acc: 0, last: 0 });
  const stateRef = useRef(state);
  stateRef.current = state;

  const reset = useCallback(() => {
    game.current = { board: emptyBoard(), piece: randomPiece(), next: randomPiece(), score: 0, lines: 0, acc: 0, last: 0 };
    setScore(0);
    setLines(0);
    setState("playing");
  }, []);

  useEffect(() => on("wf:tetris", () => { reset(); setOpen(true); }), [reset]);

  // Konami code: ↑ ↑ ↓ ↓ ← → ← → B A
  useEffect(() => {
    const seq = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
    let i = 0;
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      i = k === seq[i] ? i + 1 : k === seq[0] ? 1 : 0;
      if (i === seq.length) { i = 0; reset(); setOpen(true); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [reset]);

  // Lock body scroll while open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  const lockPiece = useCallback(() => {
    const g = game.current;
    g.piece.shape.forEach((row, r) =>
      row.forEach((v, c) => {
        const y = g.piece.y + r;
        if (v && y >= 0) g.board[y][g.piece.x + c] = g.piece.color + 1;
      }),
    );
    // Clear full rows
    const kept = g.board.filter((row) => row.some((v) => v === 0));
    const cleared = ROWS - kept.length;
    while (kept.length < ROWS) kept.unshift(Array(COLS).fill(0));
    g.board = kept;
    if (cleared) {
      const level = Math.floor(g.lines / 10) + 1;
      g.lines += cleared;
      g.score += LINE_POINTS[cleared] * level;
      setScore(g.score);
      setLines(g.lines);
    }
    g.piece = g.next;
    g.next = randomPiece();
    if (collides(g.board, g.piece)) {
      setState("over");
      setBest((b) => {
        const nb = Math.max(b, g.score);
        localStorage.setItem("wf-tetris-best", String(nb));
        return nb;
      });
    }
  }, []);

  const act = useCallback((action: "left" | "right" | "down" | "rotate" | "drop") => {
    if (stateRef.current !== "playing") return;
    const g = game.current;
    const p = g.piece;
    if (action === "left" && !collides(g.board, p, -1, 0)) p.x--;
    if (action === "right" && !collides(g.board, p, 1, 0)) p.x++;
    if (action === "down") {
      if (!collides(g.board, p, 0, 1)) p.y++;
      else lockPiece();
    }
    if (action === "rotate") {
      const r = rotate(p.shape);
      // simple wall kicks
      for (const dx of [0, -1, 1, -2, 2]) {
        if (!collides(g.board, p, dx, 0, r)) { p.shape = r; p.x += dx; break; }
      }
    }
    if (action === "drop") {
      while (!collides(g.board, p, 0, 1)) p.y++;
      lockPiece();
    }
  }, [lockPiece]);

  // Keyboard
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      const map: Record<string, "left" | "right" | "down" | "rotate" | "drop"> = {
        ArrowLeft: "left", ArrowRight: "right", ArrowDown: "down", ArrowUp: "rotate", x: "rotate", " ": "drop",
      };
      if (e.key === "Escape") { setOpen(false); return; }
      if (e.key === "p" || e.key === "P") { setState((s) => (s === "playing" ? "paused" : s === "paused" ? "playing" : s)); e.preventDefault(); return; }
      if ((e.key === "Enter" || e.key === "r") && stateRef.current === "over") { reset(); return; }
      const a = map[e.key];
      if (a) { e.preventDefault(); e.stopPropagation(); act(a); }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open, act, reset]);

  // Game loop + render
  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let raf = 0;

    const cell = (x: number, y: number, color: string, ghost = false) => {
      const px = x * SZ, py = y * SZ;
      if (ghost) {
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.45;
        ctx.strokeRect(px + 2.5, py + 2.5, SZ - 5, SZ - 5);
        ctx.globalAlpha = 1;
        return;
      }
      ctx.fillStyle = color;
      ctx.fillRect(px + 1, py + 1, SZ - 2, SZ - 2);
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.fillRect(px + 1, py + 1, SZ - 2, 4);
      ctx.fillStyle = "rgba(0,0,0,0.25)";
      ctx.fillRect(px + 1, py + SZ - 5, SZ - 2, 4);
    };

    const frame = (t: number) => {
      const g = game.current;
      if (!g.last) g.last = t;
      const dt = t - g.last;
      g.last = t;
      if (stateRef.current === "playing") {
        g.acc += dt;
        const level = Math.floor(g.lines / 10) + 1;
        const interval = Math.max(90, 650 - (level - 1) * 60);
        if (g.acc > interval) { g.acc = 0; act("down"); }
      }

      ctx.fillStyle = "#121216";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = "rgba(255,255,255,0.04)";
      for (let x = 1; x < COLS; x++) { ctx.beginPath(); ctx.moveTo(x * SZ, 0); ctx.lineTo(x * SZ, ROWS * SZ); ctx.stroke(); }
      for (let y = 1; y < ROWS; y++) { ctx.beginPath(); ctx.moveTo(0, y * SZ); ctx.lineTo(COLS * SZ, y * SZ); ctx.stroke(); }

      g.board.forEach((row, y) => row.forEach((v, x) => v && cell(x, y, COLORS[v - 1])));

      // ghost piece
      let gy = 0;
      while (!collides(g.board, g.piece, 0, gy + 1)) gy++;
      g.piece.shape.forEach((row, r) => row.forEach((v, c) => v && g.piece.y + r + gy >= 0 && cell(g.piece.x + c, g.piece.y + r + gy, COLORS[g.piece.color], true)));
      g.piece.shape.forEach((row, r) => row.forEach((v, c) => v && g.piece.y + r >= 0 && cell(g.piece.x + c, g.piece.y + r, COLORS[g.piece.color])));

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [open, act]);

  if (!open) return null;

  const pad = (a: "left" | "right" | "down" | "rotate" | "drop", label: string) => (
    <button
      onPointerDown={(e) => { e.preventDefault(); act(a); }}
      className="w-11 h-11 grid place-items-center bg-[var(--paper-2)] border-[1.5px] border-[#161616] rounded-[4px] text-[#161616] active:translate-y-0.5"
      style={{ boxShadow: "2px 2px 0 #161616" }}
      aria-label={a}
    >
      {label}
    </button>
  );

  return (
    <div className="fixed inset-0 z-[3000] grid place-items-center bg-[rgba(20,18,14,0.55)] backdrop-blur-[2px] p-4" onClick={() => setOpen(false)}>
      <div
        className="relative bg-[#f3f0e8] border-[1.5px] border-[#161616] rounded-[6px] p-4 md:p-5 text-[#161616] rotate-[-1deg]"
        style={{ boxShadow: "6px 6px 0 #161616" }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Mini Tetris"
      >
        <span className="tape -top-3 left-1/2 -translate-x-1/2 rotate-[3deg]" />
        <div className="flex items-center justify-between mb-3 gap-6">
          <div>
            <div className="font-pixel text-[2rem] leading-none">BLOCK DROP</div>
            <div className="font-hand text-[1rem] text-[#3d3d3d]">you found the secret cartridge!</div>
          </div>
          <button onClick={() => setOpen(false)} className="mono-label border-[1.5px] border-[#161616] px-2 py-1 rounded-[3px] hover:bg-[var(--yellow)]">esc ✕</button>
        </div>

        <div className="flex gap-4 items-start">
          <div className="relative border-[1.5px] border-[#161616] rounded-[4px] overflow-hidden">
            <canvas ref={canvasRef} width={COLS * SZ} height={ROWS * SZ} className="block max-h-[62vh] w-auto" />
            {state !== "playing" && (
              <div className="absolute inset-0 grid place-items-center bg-[rgba(18,18,22,0.75)] text-center text-white">
                <div>
                  <div className="font-pixel text-[2.4rem] leading-none mb-2">{state === "over" ? "GAME OVER" : "PAUSED"}</div>
                  {state === "over" ? (
                    <button onClick={reset} className="btn-ink !shadow-[3px_3px_0_var(--yellow)]">Play again</button>
                  ) : (
                    <div className="mono-label">press P to resume</div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3 w-[120px]">
            {[["score", score], ["lines", lines], ["level", Math.floor(lines / 10) + 1], ["best", Math.max(best, score)]].map(([k, v]) => (
              <div key={k} className="bg-white border-[1.5px] border-[#161616] rounded-[3px] px-2.5 py-1.5">
                <div className="mono-label text-[#777267]">{k}</div>
                <div className="font-pixel text-[1.7rem] leading-none">{v}</div>
              </div>
            ))}
            <div className="hidden md:block font-mono text-[0.62rem] leading-relaxed text-[#3d3d3d] mt-1">
              ← → move<br />↑ rotate<br />↓ soft drop<br />space hard drop<br />P pause
            </div>
          </div>
        </div>

        {/* Touch controls */}
        <div className="md:hidden flex justify-center gap-2 mt-4">
          {pad("left", "←")}{pad("rotate", "⟳")}{pad("down", "↓")}{pad("drop", "⤓")}{pad("right", "→")}
        </div>
      </div>
    </div>
  );
};

export default TetrisGame;
