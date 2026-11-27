import { useState, useEffect } from "react";

const navItems = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Stack", href: "#tools" },
  { label: "Work", href: "#projects" },
  { label: "Education", href: "#education" },
  { label: "Contact", href: "#contact" },
];

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [active, setActive] = useState("");

  // Highlight the nav link for the section currently in view
  useEffect(() => {
    const ids = navItems.map((n) => n.href.slice(1));
    const onScroll = () => {
      const probe = window.innerHeight * 0.35;
      let current = "";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= probe) current = id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-[100] flex items-center justify-between px-6 md:px-12 transition-all duration-300 ${
        scrolled
          ? "py-3 bg-[rgba(5,5,5,0.9)] backdrop-blur-xl shadow-lg border-b border-[var(--dark-border)]"
          : "py-5 bg-transparent"
      }`}
    >
      <a
        href="#hero"
        className="text-sm font-display font-semibold tracking-[0.15em] uppercase"
        style={{
          background: "var(--grad1)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}
      >
        WF
      </a>

      {/* Desktop links */}
      <div className="hidden md:flex items-center gap-8">
        <ul className="flex gap-8 list-none m-0 p-0">
          {navItems.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                className={`nav-link relative text-[0.85rem] tracking-wider hover:text-[var(--white)] transition-colors duration-300 no-underline ${
                  active === item.href.slice(1) ? "is-active text-[var(--white)]" : "text-[var(--lg)]"
                }`}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <a
          href="https://drive.google.com/file/d/1EDTXrWOniJ-aob4JU4o_SmXcXg_u6ufz/view?usp=drive_link"
          target="_blank"
          rel="noopener noreferrer"
          className="magnetic px-4 py-2 rounded-full text-xs font-semibold tracking-wider uppercase border border-[var(--dark-border)] hover:border-[var(--purple)] bg-[rgba(255,255,255,0.02)] text-[var(--white)] transition-all duration-300 flex items-center gap-1.5 no-underline"
        >
          Resume <i className="fa-solid fa-arrow-up-right-from-square text-[0.65rem]"></i>
        </a>
      </div>

      {/* Mobile hamburger */}
      <button
        className="md:hidden text-[var(--white)] text-xl"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle menu"
      >
        {mobileOpen ? "✕" : "☰"}
      </button>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="absolute top-full left-0 right-0 bg-[rgba(5,5,5,0.95)] backdrop-blur-xl border-b border-[var(--dark-border)] md:hidden">
          <ul className="flex flex-col py-4 list-none m-0 p-0">
            {navItems.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block px-6 py-3 text-[var(--lg)] text-sm hover:text-[var(--white)] transition-colors duration-300 no-underline"
                >
                  {item.label}
                </a>
              </li>
            ))}
            <li className="border-t border-[var(--dark-border)] mt-2 pt-3 px-6 pb-2">
              <a
                href="https://drive.google.com/file/d/1EDTXrWOniJ-aob4JU4o_SmXcXg_u6ufz/view?usp=drive_link"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="text-[var(--lg)] hover:text-white text-sm no-underline flex items-center gap-2 py-1"
              >
                <i className="fa-solid fa-code text-[var(--cyan)]"></i> Resume
              </a>
            </li>
          </ul>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
