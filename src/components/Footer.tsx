const links = [
  { label: "GitHub", href: "https://github.com/waniaf-22", external: true },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/wania-fatima1", external: true },
  { label: "Back to top ↑", href: "#hero", external: false },
];

const Footer = () => (
  <footer className="mt-10 border-t-[1.5px] border-[var(--ink)] bg-[var(--paper-2)]">
    <div className="max-w-[1200px] mx-auto px-6 md:px-16 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <span className="font-pixel text-[1.6rem] leading-none">WANIA</span>
        <span className="font-mono text-[0.7rem] text-[var(--ink-3)]">
          © {new Date().getFullYear()} · built with code, coffee & a lot of sticky notes
        </span>
      </div>
      <div className="flex gap-5">
        {links.map((l) => (
          <a
            key={l.label}
            href={l.href}
            {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="mono-label text-[var(--ink-2)] no-underline hover:text-[var(--ink)] hover:bg-[var(--yellow)] px-1 transition-colors"
          >
            {l.label}
          </a>
        ))}
      </div>
    </div>
  </footer>
);

export default Footer;
