const techGroups = [
  { label: "Languages", icon: "fa-solid fa-code", bg: "var(--yellow)", tape: "", tools: ["C", "C++", "Python", "TypeScript", "JavaScript"] },
  { label: "Frontend", icon: "fa-solid fa-window-maximize", bg: "var(--sky)", tape: "pink", tools: ["React", "TanStack Start", "Tailwind CSS", "Shadcn UI"] },
  { label: "Backend", icon: "fa-solid fa-server", bg: "var(--mint)", tape: "lilac", tools: ["Flask", "Node.js", "JWT", "REST APIs"] },
  { label: "Database", icon: "fa-solid fa-database", bg: "var(--peach)", tape: "blue", tools: ["PostgreSQL", "Prisma", "Supabase"] },
  { label: "AI & ML", icon: "fa-solid fa-brain", bg: "var(--pink)", tape: "mint", tools: ["OpenAI API", "PyTorch", "Scikit-learn"] },
  { label: "Other", icon: "fa-solid fa-toolbox", bg: "var(--lilac)", tape: "", tools: ["Raylib", "Git", "GitHub"] },
  { label: "AI Assistants", icon: "fa-solid fa-wand-magic-sparkles", bg: "var(--yellow)", tape: "striped", tools: ["ChatGPT", "Gemini", "Claude"] },
];

const rotations = ["-1.5deg", "1deg", "-0.5deg", "1.5deg", "-1deg", "0.5deg", "-1.2deg"];

const ToolsSection = () => (
  <section id="tools" className="section-padding">
    <div className="flex flex-wrap items-end justify-between gap-4 mb-12">
      <div>
        <p className="code-comment mb-1">what's in my toolbox</p>
        <h2 className="pixel-title">Tech Stack</h2>
      </div>
      <p className="font-hand text-[1.25rem] text-[var(--ink-2)] max-w-[300px] rotate-[-2deg]">
        the stuff I reach for when I open a blank file ✏️
      </p>
    </div>

    {/* Index cards */}
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
      {techGroups.map((g, i) => (
        <div
          key={g.label}
          className="tilt relative bg-[var(--paper-2)] border-[1.5px] border-[var(--ink)] rounded-[4px] transition-transform duration-300"
          style={{ transform: `rotate(${rotations[i % rotations.length]})`, boxShadow: "3px 3px 0 var(--ink)" }}
        >
          <span className={`tape ${g.tape} -top-3 right-6 rotate-[8deg]`} />
          {/* Colored header band like an index card */}
          <div className="flex items-center gap-2 px-4 py-2.5 border-b-[1.5px] border-[var(--ink)]" style={{ background: g.bg }}>
            <i className={`${g.icon} text-[0.8rem]`} />
            <span className="mono-label text-[0.68rem]">{g.label}</span>
            <span className="ml-auto font-mono text-[0.6rem] text-[var(--ink-2)]">{String(g.tools.length).padStart(2, "0")}</span>
          </div>
          <div
            className="px-4 py-4 flex flex-wrap gap-2"
            style={{ backgroundImage: "repeating-linear-gradient(to bottom, transparent 0, transparent 27px, var(--rule) 27px, var(--rule) 28px)" }}
          >
            {g.tools.map((t) => (
              <span
                key={t}
                className="px-2.5 py-1 text-[0.8rem] font-medium bg-white border border-[rgba(0,0,0,0.18)] rounded-[3px] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--ink)] hover:shadow-[2px_2px_0_var(--ink)] cursor-default"
              >
                {t}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  </section>
);

export default ToolsSection;
