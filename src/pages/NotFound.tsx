import { useLocation, Link } from "react-router-dom";

/** Torn-out notebook page for broken links. */
const NotFound = () => {
  const location = useLocation();

  return (
    <main className="min-h-screen grid place-items-center px-6 py-16">
      <div className="relative w-full max-w-[520px]">
        {/* Torn sheet */}
        <div
          className="relative bg-[var(--paper-2)] border-[1.5px] border-[var(--ink)] px-7 pt-10 pb-9 rotate-[-2deg]"
          style={{
            boxShadow: "6px 6px 0 var(--ink)",
            backgroundImage: "repeating-linear-gradient(to bottom, transparent 0, transparent 31px, var(--rule) 31px, var(--rule) 32px)",
            clipPath: "polygon(0 4%, 6% 0, 13% 3%, 21% 0, 29% 4%, 37% 1%, 46% 4%, 55% 0, 63% 3%, 72% 0, 80% 4%, 89% 1%, 100% 3%, 100% 100%, 0 100%)",
          }}
        >
          <span className="tape -top-2 left-10 rotate-[-6deg]" />
          <p className="code-comment mb-1">error</p>
          <h1 className="font-pixel text-[6.5rem] leading-[0.8] mb-2">404</h1>
          <p className="font-hand text-[1.6rem] leading-snug mb-4">
            oops — this page got torn out of my notebook.
          </p>
          <div className="terminal text-[0.74rem] px-4 py-3 mb-7 rotate-[1deg]">
            <span className="text-[var(--green)]">wania@notebook</span>
            <span className="text-[#888]">:~$ </span>
            cd {location.pathname}
            <div className="text-[#ff8a80]">cd: no such file or directory</div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/" className="btn-ink no-underline">
              <span className="dot"><i className="fa-solid fa-house text-[0.5rem] text-white" /></span> Back home
            </Link>
            <a href="/#projects" className="btn-paper no-underline">
              <i className="fa-solid fa-table-cells-large" /> See my work
            </a>
          </div>
        </div>
        <span className="absolute -bottom-6 right-2 font-hand text-[1.1rem] text-[var(--ink-3)] rotate-[3deg]">
          (the good stuff is on the homepage ↖)
        </span>
      </div>
    </main>
  );
};

export default NotFound;
