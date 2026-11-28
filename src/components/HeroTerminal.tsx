import { useEffect, useRef, useState, type ReactNode } from "react";
import { RESUME_URL, GITHUB_USER, LINKEDIN_URL, EMAIL } from "@/lib/events";
import { setTheme, toggleTheme, currentTheme } from "@/lib/theme";

const phrases = ["cs student @ FAST NUCES", "ai builder", "full-stack developer", "ml enthusiast"];

const PROJECTS = [
  "TechServe AI CRM",
  "Waasta AI",
  "SwiftBus",
  "PixelForge Compiler",
  "Neon Tetris",
  "Movie Recommendation System",
  "Smart UAV Monitoring Dashboard",
];

type Line = { kind: "in" | "out"; node: ReactNode };

const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
const C = ({ children }: { children: ReactNode }) => <span className="text-[#f6cf45]">{children}</span>;

/** Hero terminal: types its intro on its own, becomes a real little shell once you click it. */
const HeroTerminal = () => {
  const [typed, setTyped] = useState("");
  const [active, setActive] = useState(false);
  const [input, setInput] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [hIdx, setHIdx] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  // Idle typing animation (stops once the visitor takes over)
  useEffect(() => {
    if (active) return;
    let pi = 0, ci = 0, deleting = false;
    let timeout: number;
    const type = () => {
      const phrase = phrases[pi];
      if (!deleting) {
        setTyped(phrase.slice(0, ++ci));
        if (ci === phrase.length) { deleting = true; timeout = window.setTimeout(type, 1800); }
        else timeout = window.setTimeout(type, 70);
      } else {
        setTyped(phrase.slice(0, --ci));
        if (ci === 0) { deleting = false; pi = (pi + 1) % phrases.length; timeout = window.setTimeout(type, 300); }
        else timeout = window.setTimeout(type, 35);
      }
    };
    timeout = window.setTimeout(type, 900);
    return () => clearTimeout(timeout);
  }, [active]);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight });
  }, [lines]);

  const activate = () => {
    if (!active) {
      setActive(true);
      setLines([{ kind: "out", node: <>welcome! type <C>help</C> to see what I can do.</> }]);
    }
    setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 0);
  };

  const run = (raw: string): ReactNode | "clear" => {
    const [cmd, ...args] = raw.trim().toLowerCase().split(/\s+/);
    switch (cmd) {
      case "":
        return null;
      case "help":
        return (
          <div className="grid grid-cols-[110px_1fr] gap-x-2">
            {[
              ["whoami", "who's typing"], ["about", "jump to my story"], ["skills", "what I'm good at"],
              ["stack", "tools I use"], ["projects", "list my projects"], ["open <n>", "jump to project n"],
              ["school", "education"], ["contact", "say hi"], ["resume", "open my resume"],
              ["github", "my github"], ["dark / light", "switch theme"], ["clear", "clean the screen"],
            ].map(([c, d]) => (
              <span key={c} className="contents"><C>{c}</C><span className="text-[#9a9a9a]">{d}</span></span>
            ))}
          </div>
        );
      case "whoami":
        return "wania fatima — cs student @ FAST NUCES, ai builder, full-stack developer. karachi, pakistan (open to remote).";
      case "about":
        jump("about");
        return "→ scrolling to about…";
      case "skills":
        jump("skills");
        return "LLMs · ML · prompt engineering · PyTorch · Python · React/Next.js · Node.js · C++";
      case "stack":
        jump("tools");
        return "→ opening the toolbox…";
      case "ls":
      case "projects":
        return (
          <div>
            {PROJECTS.map((p, i) => (
              <div key={p}><span className="text-[#777]">{String(i + 1).padStart(2, "0")}</span> {p}</div>
            ))}
            <div className="text-[#9a9a9a] mt-1">try <C>open 1</C></div>
          </div>
        );
      case "open":
      case "cat": {
        const n = Number(args[0]);
        if (!n || n < 1 || n > PROJECTS.length) return `usage: open <1-${PROJECTS.length}>`;
        const card = document.querySelectorAll(".project-card")[n - 1] as HTMLElement | undefined;
        card?.scrollIntoView({ behavior: "smooth", block: "center" });
        return `→ opening ${PROJECTS[n - 1]}…`;
      }
      case "school":
      case "education":
        jump("education");
        return "BS Computer Science @ FAST NUCES · GPA 3.29 · class of 2027";
      case "contact":
        jump("contact");
        return <>→ to the contact note! or email <C>{EMAIL}</C></>;
      case "resume":
        window.open(RESUME_URL, "_blank", "noopener");
        return "→ opening resume in a new tab…";
      case "github":
        window.open(`https://github.com/${GITHUB_USER}`, "_blank", "noopener");
        return `→ github.com/${GITHUB_USER}`;
      case "linkedin":
        window.open(LINKEDIN_URL, "_blank", "noopener");
        return "→ opening linkedin…";
      case "dark":
        setTheme("dark");
        return "🌙 midnight notebook on.";
      case "light":
        setTheme("light");
        return "☀️ lights back on.";
      case "theme":
        toggleTheme();
        return `switched to ${currentTheme()} mode.`;
      case "sudo":
        return "nice try. this incident will be reported. 🚨";
      case "hello":
      case "hi":
        return "hey there! 👋";
      case "clear":
        return "clear";
      default:
        return <>command not found: {cmd}. try <C>help</C></>;
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const out = run(input);
    if (out === "clear") {
      setLines([]);
    } else {
      setLines((l) => [...l, { kind: "in", node: input }, ...(out ? [{ kind: "out" as const, node: out }] : [])]);
    }
    if (input.trim()) setHistory((h) => [input, ...h]);
    setHIdx(-1);
    setInput("");
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp" && history.length) {
      e.preventDefault();
      const i = Math.min(hIdx + 1, history.length - 1);
      setHIdx(i);
      setInput(history[i]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const i = hIdx - 1;
      setHIdx(i);
      setInput(i >= 0 ? history[i] : "");
    }
  };

  const prompt = (
    <>
      <span className="text-[var(--green)]">wania@notebook</span>
      <span className="text-[#888]">:~$ </span>
    </>
  );

  return (
    <div
      className="terminal w-full max-w-[420px] text-left rotate-[-1deg] cursor-text"
      onClick={activate}
      role="group"
      aria-label="Interactive terminal"
    >
      <div className="bar items-center">
        <i style={{ background: "#ff5f57" }} /><i style={{ background: "#febc2e" }} /><i style={{ background: "#28c840" }} />
        <span className="ml-auto text-[0.6rem] text-[#777] tracking-wider">{active ? "zsh — interactive" : "click me & type help"}</span>
      </div>

      <div ref={bodyRef} className="px-4 py-3 max-h-[200px] overflow-y-auto text-[0.76rem] leading-relaxed">
        {!active ? (
          <>
            {prompt}<span>whoami</span>
            <div className="mt-1 text-[#f6cf45]">&gt; {typed}<span className="typing-cursor" /></div>
          </>
        ) : (
          <>
            {lines.map((l, i) => (
              <div key={i} className={l.kind === "out" ? "text-[#e8e8e8] mb-1" : ""}>
                {l.kind === "in" ? <>{prompt}{l.node}</> : l.node}
              </div>
            ))}
            <form onSubmit={submit} className="flex items-center">
              {prompt}
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
                className="flex-1 bg-transparent outline-none border-0 text-[#e8e8e8] font-mono text-[0.76rem] caret-[var(--green)] min-w-0"
                spellCheck={false}
                autoComplete="off"
                aria-label="Terminal command"
              />
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default HeroTerminal;
