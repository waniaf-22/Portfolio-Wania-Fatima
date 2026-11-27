import { useState } from "react";

const skillGroups = [
  {
    label: "AI & Machine Learning",
    key: "ai",
    color: "var(--mint)",
    skills: ["LLMs", "AI Agents", "RAG", "MCP", "Prompt Engineering", "Machine Learning", "Neural Networks", "PyTorch", "Embeddings", "Collaborative Filtering"],
  },
  {
    label: "Engineering",
    key: "eng",
    color: "var(--lilac)",
    skills: ["Python", "C++", "JavaScript / TypeScript", "SQL", "React / Next.js", "Node.js", "REST APIs", "Data Structures & Algorithms", "OOP", "POSIX Threads", "Linux", "Assembly"],
  },
];

// Deterministic "hand-placed" tilt per sticker
const tilt = (s: string) => {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0;
  return ((Math.abs(h) % 9) - 4) * 0.9;
};

const SkillsSection = () => {
  const [filter, setFilter] = useState<string>("all");

  const tabs = [{ key: "all", label: "all.txt", color: "var(--yellow)" }, ...skillGroups.map((g) => ({ key: g.key, label: g.key === "ai" ? "ai_ml.py" : "engineering.ts", color: g.color }))];

  return (
    <section id="skills" className="section-padding">
      <p className="code-comment mb-1">capabilities</p>
      <h2 className="pixel-title mb-10">Skills</h2>

      {/* File tabs */}
      <div className="flex flex-wrap gap-1 pl-3" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={filter === t.key}
            onClick={() => setFilter(t.key)}
            className="mono-label px-4 py-2 border-[1.5px] border-b-0 border-[var(--ink)] rounded-t-[6px] transition-all duration-200"
            style={{
              background: filter === t.key ? t.color : "var(--paper)",
              transform: filter === t.key ? "translateY(1.5px)" : "translateY(4px)",
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Sticker sheet */}
      <div className="paper-card p-6 md:p-10">
        <div className="flex flex-col gap-10">
          {skillGroups.map((g) => {
            const dim = filter !== "all" && filter !== g.key;
            return (
              <div key={g.key} className="transition-opacity duration-300" style={{ opacity: dim ? 0.18 : 1 }}>
                <div className="flex items-center gap-3 mb-4">
                  <span className="w-3 h-3 rounded-full border-[1.5px] border-[var(--ink)]" style={{ background: g.color }} />
                  <span className="font-hand text-[1.35rem] text-[var(--ink)]">{g.label}</span>
                  <span className="flex-1 border-b border-dashed border-[rgba(0,0,0,0.2)]" />
                </div>
                <div className="flex flex-wrap gap-3">
                  {g.skills.map((s) => (
                    <span
                      key={s}
                      className="sticker text-[0.72rem] px-3.5 py-2 cursor-default"
                      style={{ background: g.color, transform: `rotate(${tilt(s)}deg)` }}
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <p className="font-hand text-[1.1rem] text-[var(--ink-3)] mt-10 text-right">
          ↑ click a tab to focus a skill set
        </p>
      </div>
    </section>
  );
};

export default SkillsSection;
