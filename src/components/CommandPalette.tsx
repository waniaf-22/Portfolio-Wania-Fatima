import { useEffect, useState } from "react";
import { Command } from "cmdk";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { emit, on, RESUME_URL, GITHUB_USER, LINKEDIN_URL, EMAIL } from "@/lib/events";

type Item = { label: string; icon: string; hint?: string; keywords?: string[]; run: () => void };

const go = (id: string) => () => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
const open = (url: string) => () => window.open(url, "_blank", "noopener");

/** Ctrl/⌘ + K — jump anywhere, open links, or trigger the fun stuff. */
const CommandPalette = () => {
  const [isOpen, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => on("wf:palette", () => setOpen(true)), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const groups: { heading: string; items: Item[] }[] = [
    {
      heading: "Jump to",
      items: [
        { label: "Home", icon: "fa-solid fa-star", run: go("hero") },
        { label: "About", icon: "fa-solid fa-user", run: go("about") },
        { label: "Tech Stack", icon: "fa-solid fa-layer-group", run: go("tools"), keywords: ["tools"] },
        { label: "Skills", icon: "fa-solid fa-bolt", run: go("skills") },
        { label: "Featured Works", icon: "fa-solid fa-table-cells-large", run: go("projects"), keywords: ["projects", "work"] },
        { label: "Playground", icon: "fa-solid fa-shapes", run: go("playground"), keywords: ["fun"] },
        { label: "School", icon: "fa-solid fa-graduation-cap", run: go("education"), keywords: ["education", "cgpa"] },
        { label: "Contact", icon: "fa-solid fa-envelope", run: go("contact"), keywords: ["email", "hire"] },
      ],
    },
    {
      heading: "Links",
      items: [
        { label: "Open resume", icon: "fa-solid fa-file-lines", run: open(RESUME_URL), keywords: ["cv"] },
        { label: "GitHub", icon: "fa-brands fa-github", hint: `@${GITHUB_USER}`, run: open(`https://github.com/${GITHUB_USER}`) },
        { label: "LinkedIn", icon: "fa-brands fa-linkedin-in", run: open(LINKEDIN_URL) },
        {
          label: copied ? "Copied!" : "Copy email address",
          icon: "fa-solid fa-at",
          hint: EMAIL,
          run: () => {
            navigator.clipboard?.writeText(EMAIL).then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            });
          },
        },
      ],
    },
    {
      heading: "Fun",
      items: [
        { label: "Toggle lamp mode", icon: "fa-solid fa-lightbulb", hint: "L", run: () => emit("wf:lamp"), keywords: ["dark", "lights"] },
        { label: "Play Block Drop", icon: "fa-solid fa-gamepad", hint: "↑↑↓↓←→←→BA", run: () => emit("wf:tetris"), keywords: ["tetris", "game"] },
      ],
    },
  ];

  return (
    <Command.Dialog
      open={isOpen}
      onOpenChange={setOpen}
      label="Command menu"
      overlayClassName="fixed inset-0 z-[2800] bg-[rgba(20,18,14,0.45)] backdrop-blur-[2px]"
      contentClassName="fixed z-[2900] left-1/2 top-[14vh] -translate-x-1/2 w-[92vw] max-w-[520px] outline-none"
    >
      <DialogPrimitive.Title className="sr-only">Command menu</DialogPrimitive.Title>
      <DialogPrimitive.Description className="sr-only">Jump to a section, open a link, or start something fun.</DialogPrimitive.Description>
      <div className="paper-card overflow-hidden" style={{ boxShadow: "6px 6px 0 var(--ink)" }}>
        <div className="flex items-center gap-3 px-4 border-b-[1.5px] border-[var(--ink)] bg-[var(--yellow)]">
          <i className="fa-solid fa-magnifying-glass text-[0.85rem]" />
          <Command.Input
            autoFocus
            placeholder="where to? type a section, link, or 'tetris'…"
            className="flex-1 h-12 bg-transparent outline-none border-0 font-mono text-[0.85rem] text-[var(--ink)] placeholder:text-[rgba(0,0,0,0.45)]"
          />
          <kbd className="mono-label border border-[var(--ink)] rounded-[3px] px-1.5 py-0.5 bg-white">esc</kbd>
        </div>
        <Command.List className="max-h-[50vh] overflow-y-auto p-2">
          <Command.Empty className="py-8 text-center font-hand text-[1.2rem] text-[var(--ink-3)]">
            nothing here… yet ✏️
          </Command.Empty>
          {groups.map((g) => (
            <Command.Group
              key={g.heading}
              heading={g.heading}
              className="[&_[cmdk-group-heading]]:mono-label [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-[var(--ink-3)]"
            >
              {g.items.map((it) => (
                <Command.Item
                  key={it.label}
                  value={`${g.heading} ${it.label} ${(it.keywords ?? []).join(" ")}`}
                  onSelect={() => {
                    it.run();
                    if (!it.label.startsWith("Copy") && !it.label.startsWith("Copied")) setOpen(false);
                  }}
                  className="flex items-center gap-3 px-2.5 py-2.5 rounded-[3px] cursor-pointer text-[0.9rem] text-[var(--ink)] data-[selected=true]:bg-[var(--ink)] data-[selected=true]:text-[var(--paper-2)]"
                >
                  <span className="w-6 text-center"><i className={`${it.icon} text-[0.8rem]`} /></span>
                  <span className="flex-1">{it.label}</span>
                  {it.hint && <span className="font-mono text-[0.65rem] opacity-60">{it.hint}</span>}
                </Command.Item>
              ))}
            </Command.Group>
          ))}
        </Command.List>
        <div className="flex justify-between px-4 py-2 border-t border-dashed border-[rgba(0,0,0,0.2)] font-mono text-[0.6rem] text-[var(--ink-3)]">
          <span>↑↓ navigate · ↵ select</span>
          <span>ctrl/⌘ + K</span>
        </div>
      </div>
    </Command.Dialog>
  );
};

export default CommandPalette;
