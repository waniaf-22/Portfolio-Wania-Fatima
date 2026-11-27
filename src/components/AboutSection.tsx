import aboutImg from "@/assets/about-photo.jpg";

const RESUME_URL = "https://drive.google.com/file/d/1EDTXrWOniJ-aob4JU4o_SmXcXg_u6ufz/view?usp=drive_link";

const journey = [
  {
    tag: "AI & ML",
    title: "Intelligent Systems",
    desc: "Building LLM-powered applications, dynamic routing systems, and exploring PyTorch & collaborative filtering.",
    bg: "var(--yellow)",
    rot: "-2deg",
    tape: "pink",
    now: true,
  },
  {
    tag: "Full-Stack",
    title: "Web Engineering",
    desc: "Architecting reliable, database-backed web platforms using React, Next.js, REST APIs, and modern tooling.",
    bg: "var(--sky)",
    rot: "1.5deg",
    tape: "",
  },
  {
    tag: "The Core",
    title: "Computer Science",
    desc: "Deep diving into algorithms, data structures, and low-level programming at FAST NUCES.",
    bg: "var(--pink)",
    rot: "-1deg",
    tape: "mint",
  },
];

const bookmarks = [
  { label: "main.bio", bg: "var(--yellow)" },
  { label: "journey", bg: "var(--pink)" },
  { label: "resume", bg: "var(--blue)", fg: "#fff" },
];

const AboutSection = () => (
  <section id="about" className="section-padding">
    {/* Header */}
    <p className="code-comment mb-1">about me</p>
    <h2 className="pixel-title mb-10">About</h2>

    {/* Notebook page */}
    <div className="relative paper-card p-6 md:p-10 md:pl-14">
      {/* File-tab bookmarks sticking out of the left edge */}
      <div className="hidden md:flex flex-col gap-2 absolute -left-[74px] top-10">
        {bookmarks.map((b) => (
          <span
            key={b.label}
            className="mono-label w-[78px] py-1.5 pl-2 border-[1.5px] border-[var(--ink)] border-r-0 rounded-l-[4px]"
            style={{ background: b.bg, color: b.fg ?? "var(--ink)" }}
          >
            {b.label}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_220px] gap-10 items-start">
        <div>
          <span className="sticker bg-[var(--yellow)] mb-5 rotate-[-2deg]">main bio</span>
          <p className="font-hand text-[1.45rem] md:text-[1.6rem] leading-[1.45] text-[var(--ink)] mb-6">
            I'm a Computer Science student at FAST NUCES who gets a little too excited about making{" "}
            <span className="highlight">complicated things feel simple</span>. ✨ I build LLM-powered apps,
            full-stack platforms, and the occasional compiler or game — just because it's fun.
          </p>
          <p className="text-[0.92rem] leading-[1.75] text-[var(--ink-2)] max-w-[560px]">
            My happy place is where AI meets solid engineering: taking a messy real-world problem, wiring an
            intelligent system around it, and shipping something people can actually use. Every project below
            started as a question in a notebook like this one.
          </p>
        </div>

        <figure className="polaroid w-[200px] h-[240px] mx-auto rotate-[4deg]">
          <span className="tape -top-3 left-1/2 -translate-x-1/2 rotate-[-6deg]" />
          <img src={aboutImg} alt="Wania at work" />
          <figcaption>building things</figcaption>
        </figure>
      </div>

      {/* Journey as sticky notes */}
      <div className="mt-12">
        <p className="code-comment mb-5">the journey so far (newest first)</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {journey.map((j) => (
            <div key={j.title} className="sticky-note" style={{ background: j.bg, transform: `rotate(${j.rot})` }}>
              <span className={`tape ${j.tape} -top-3 left-1/2 -translate-x-1/2`} />
              <div className="flex items-center justify-between mb-2">
                <span className="mono-label">{j.tag}</span>
                {j.now && <span className="mono-label bg-[var(--ink)] text-white px-1.5 py-0.5 rounded-[2px]">now</span>}
              </div>
              <h3 className="font-pixel text-[1.9rem] leading-none mb-2 uppercase">{j.title}</h3>
              <p className="text-[0.85rem] leading-relaxed text-[var(--ink)]">{j.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-4">
        <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" className="btn-ink no-underline">
          <span className="dot"><i className="fa-solid fa-download text-[0.5rem] text-white" /></span>
          Download resume
        </a>
        <span className="font-hand text-[1.15rem] text-[var(--ink-3)]">← the one-page version</span>
      </div>
    </div>
  </section>
);

export default AboutSection;
