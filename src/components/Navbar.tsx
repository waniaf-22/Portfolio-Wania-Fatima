import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { emit, RESUME_URL } from "@/lib/events";
import { posts } from "@/content/devlog";

const navItems = [
  { label: "Home", href: "#hero", icon: "fa-solid fa-star" },
  { label: "About", href: "#about", icon: "fa-solid fa-user" },
  { label: "Stack", href: "#tools", icon: "fa-solid fa-layer-group" },
  { label: "Skills", href: "#skills", icon: "fa-solid fa-bolt" },
  { label: "Work", href: "#projects", icon: "fa-solid fa-table-cells-large" },
  { label: "Fun", href: "#playground", icon: "fa-solid fa-shapes" },
  { label: "School", href: "#education", icon: "fa-solid fa-graduation-cap" },
];

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [active, setActive] = useState("hero");

  useEffect(() => {
    const ids = [...navItems.map((n) => n.href.slice(1)), "contact"];
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
      const probe = window.innerHeight * 0.35;
      let current = "hero";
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

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-300 ${
        scrolled ? "bg-[rgba(251,250,246,0.92)] backdrop-blur-md border-b border-[rgba(0,0,0,0.1)]" : "bg-transparent"
      }`}
    >
      <div className="max-w-[1200px] mx-auto flex items-center justify-between px-4 md:px-8 py-3">
        {/* Logo: tiny pixel badge */}
        <a href="#hero" className="flex items-center gap-2 no-underline" aria-label="Home">
          <span className="w-7 h-7 rounded-full bg-[var(--pink)] border-[1.5px] border-[var(--ink)] grid place-items-center font-pixel text-[0.95rem] text-[var(--ink)] leading-none">
            W
          </span>
        </a>

        {/* Desktop tabs */}
        <ul className="hidden md:flex items-center gap-1 list-none m-0 p-0">
          {navItems.map((item) => (
            <li key={item.href}>
              <a href={item.href} className={`nav-tab no-underline ${active === item.href.slice(1) ? "is-active" : ""}`}>
                <i className={`${item.icon} text-[0.6rem]`} /> {item.label}
              </a>
            </li>
          ))}
          {posts.length > 0 && (
            <li>
              <Link to="/log" className="nav-tab no-underline">
                <i className="fa-solid fa-pen-nib text-[0.6rem]" /> Log
              </Link>
            </li>
          )}
        </ul>

        {/* Right: palette + lamp + resume + contact */}
        <div className="hidden md:flex items-center gap-2">
          <button
            onClick={() => emit("wf:palette")}
            className="nav-tab border border-[var(--ink)] bg-white"
            aria-label="Open command menu (Ctrl or Cmd + K)"
            title="Command menu (Ctrl/⌘ + K)"
          >
            <i className="fa-solid fa-magnifying-glass text-[0.6rem]" /> <kbd className="font-mono">⌘K</kbd>
          </button>
          <button
            onClick={() => emit("wf:lamp")}
            className="w-[30px] h-[30px] grid place-items-center rounded-full bg-[var(--yellow)] border border-[var(--ink)] hover:rotate-[-12deg] transition-transform"
            aria-label="Toggle lamp mode (L)"
            title="Lamp mode (L)"
          >
            <i className="fa-solid fa-lightbulb text-[0.7rem]" />
          </button>
          <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" className="nav-tab no-underline border border-[var(--ink)]">
            <i className="fa-solid fa-file-lines text-[0.6rem]" /> Resume
          </a>
          <a
            href="#contact"
            className={`nav-tab no-underline border border-[var(--ink)] ${active === "contact" ? "is-active" : "bg-white"}`}
          >
            <i className="fa-solid fa-envelope text-[0.6rem]" /> Contact
          </a>
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden w-9 h-9 grid place-items-center border-[1.5px] border-[var(--ink)] rounded bg-[var(--yellow)] text-[var(--ink)]"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          <i className={`fa-solid ${mobileOpen ? "fa-xmark" : "fa-bars"}`} />
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden mx-4 mb-3 paper-card p-3">
          <ul className="flex flex-col gap-1 list-none m-0 p-0">
            {[...navItems, { label: "Contact", href: "#contact", icon: "fa-solid fa-envelope" }].map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`nav-tab w-full no-underline ${active === item.href.slice(1) ? "is-active" : ""}`}
                >
                  <i className={`${item.icon} text-[0.6rem]`} /> {item.label}
                </a>
              </li>
            ))}
            <li>
              <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" onClick={() => setMobileOpen(false)} className="nav-tab w-full no-underline">
                <i className="fa-solid fa-file-lines text-[0.6rem]" /> Resume
              </a>
            </li>
            <li>
              <button onClick={() => { setMobileOpen(false); emit("wf:lamp"); }} className="nav-tab w-full">
                <i className="fa-solid fa-lightbulb text-[0.6rem]" /> Lamp mode
              </button>
            </li>
            <li>
              <button onClick={() => { setMobileOpen(false); emit("wf:tetris"); }} className="nav-tab w-full">
                <i className="fa-solid fa-gamepad text-[0.6rem]" /> Play Block Drop
              </button>
            </li>
          </ul>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
