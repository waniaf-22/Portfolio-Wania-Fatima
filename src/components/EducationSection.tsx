const courses = [
  "Artificial Intelligence",
  "Machine Learning",
  "Recommender Systems",
  "Compiler Construction",
  "Design & Analysis of Algorithms",
  "Data Structures",
  "Database Systems",
  "Operating Systems",
  "Computer Networks",
  "Software Engineering",
  "Web Development",
  "Assembly Language",
  "Object Oriented Programming",
];

const EducationSection = () => (
  <section id="education" className="section-padding">
    <p className="code-comment mb-1">where I learn</p>
    <h2 className="pixel-title mb-10">School</h2>

    <div className="grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] gap-10 items-start">
      {/* ID-card style degree card */}
      <div className="relative paper-card overflow-hidden rotate-[-1deg]">
        <div className="flex items-center justify-between px-5 py-3 bg-[var(--blue)] text-white border-b-[1.5px] border-[var(--ink)]">
          <span className="mono-label">Student ID · CS</span>
          <i className="fa-solid fa-graduation-cap" />
        </div>
        <div className="p-6">
          <span className="sticker bg-[var(--yellow)] rotate-[-2deg] mb-4">Aug 2023 – May 2027 (expected)</span>
          <h3 className="font-pixel uppercase text-[2.6rem] leading-[0.9] mb-2">
            BS Computer Science
          </h3>
          <div className="font-semibold text-[1rem]">FAST NUCES, Karachi</div>
          <div className="text-[0.82rem] text-[var(--ink-3)] leading-relaxed mb-8">
            National University of Computer and Emerging Sciences
          </div>

          <div className="flex items-end justify-between gap-4">
            <div>
              <div className="mono-label text-[var(--ink-3)]">Academic standing</div>
              <div className="font-hand text-[1.4rem] leading-tight">Dean's List / Honours</div>
            </div>

            {/* Ink stamp with the CGPA */}
            <div
              className="relative w-[118px] h-[118px] rounded-full grid place-items-center rotate-[-12deg] shrink-0"
              style={{ border: "3px solid var(--red)", color: "var(--red)", boxShadow: "inset 0 0 0 4px var(--paper-2), inset 0 0 0 5.5px var(--red)" }}
            >
              <div className="text-center leading-none">
                <div className="font-pixel text-[2.6rem]">3.29</div>
                <div className="mono-label text-[0.52rem] mt-1">current cgpa</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Coursework checklist on lined paper */}
      <div
        className="relative sticky-note bg-[var(--paper-2)] border-[1.5px] border-[var(--ink)] rotate-[1deg] pt-8"
        style={{ backgroundImage: "repeating-linear-gradient(to bottom, transparent 0, transparent 35px, var(--rule) 35px, var(--rule) 36px)" }}
      >
        <span className="tape striped -top-3 left-10 rotate-[-4deg]" />
        <span className="tape blue -top-3 right-10 rotate-[5deg]" />
        <div className="flex items-baseline justify-between mb-3">
          <span className="font-hand text-[1.6rem]">core coursework ✓</span>
          <span className="mono-label text-[var(--ink-3)]">{courses.length} / {courses.length} done</span>
        </div>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 list-none m-0 p-0">
          {courses.map((c, i) => (
            <li key={c} className="flex items-center gap-3 h-9 group">
              <span className="relative w-4 h-4 border-[1.5px] border-[var(--ink)] rounded-[2px] bg-[var(--surface)] shrink-0">
                <svg viewBox="0 0 20 20" className="absolute -top-1.5 -left-0.5 w-6 h-6" aria-hidden>
                  <path
                    d="M3 10 L 8 15 L 18 2"
                    fill="none"
                    stroke={["var(--blue)", "var(--green)", "var(--pink)"][i % 3]}
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="text-[0.88rem] text-[var(--ink)] group-hover:translate-x-1 transition-transform">{c}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);

export default EducationSection;
