import { useEffect, useState } from "react";
import { supabaseEnabled, fetchGuestNotes, addGuestNote, type GuestNote } from "@/lib/supabase";

const COLORS = ["var(--yellow)", "var(--mint)", "var(--sky)", "var(--pink)", "var(--lilac)", "var(--peach)"];
const tilt = (id: number) => ((id * 37) % 7) - 3;

/** Visitors pin a sticky note to the wall. Hidden until Supabase keys are configured. */
const GuestbookSection = () => {
  const [notes, setNotes] = useState<GuestNote[] | null>(null);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [trap, setTrap] = useState(""); // honeypot: bots fill it, humans never see it
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  useEffect(() => {
    if (!supabaseEnabled) return;
    fetchGuestNotes().then(setNotes).catch(() => setNotes([]));
  }, []);

  if (!supabaseEnabled) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (trap || !name.trim() || !message.trim()) return;
    setStatus("sending");
    try {
      await addGuestNote(name.trim().slice(0, 40), message.trim().slice(0, 280));
      setStatus("sent");
      setName("");
      setMessage("");
    } catch {
      setStatus("error");
    }
  };

  return (
    <section id="guestbook" className="section-padding">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
        <div>
          <p className="code-comment mb-1">sign the notebook</p>
          <h2 className="pixel-title">Guestbook</h2>
        </div>
        <span className="font-hand text-[1.2rem] text-[var(--ink-2)] rotate-[-2deg]">leave a note, I read every one ✏️</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-8 items-start">
        {/* Write a note */}
        <form onSubmit={submit} className="sticky-note bg-[var(--yellow)] rotate-[-1.5deg] border-[1.5px] border-[var(--ink)]">
          <span className="tape lilac -top-3 left-1/2 -translate-x-1/2 rotate-[3deg]" />
          {status === "sent" ? (
            <div className="py-6 text-center">
              <div className="font-pixel text-[2.4rem] leading-none mb-2">PINNED!</div>
              <p className="font-hand text-[1.15rem]">thanks! your note shows up on the wall after a quick check.</p>
              <button type="button" onClick={() => setStatus("idle")} className="btn-paper mt-4">Write another</button>
            </div>
          ) : (
            <>
              <label htmlFor="gb-name" className="block font-hand text-[1.3rem]">your name</label>
              <input
                id="gb-name"
                value={name}
                maxLength={40}
                onChange={(e) => setName(e.target.value)}
                placeholder="who's this?"
                className="w-full bg-transparent border-0 border-b-[1.5px] border-dashed border-[var(--ink)] px-1 py-2 mb-4 outline-none focus:border-solid focus:border-[var(--blue)] placeholder:text-[rgba(0,0,0,0.35)]"
              />
              <label htmlFor="gb-msg" className="block font-hand text-[1.3rem]">your note</label>
              <textarea
                id="gb-msg"
                value={message}
                maxLength={280}
                rows={4}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="say hi, share feedback, or tell me your favourite project…"
                className="w-full resize-none bg-transparent border-0 border-b-[1.5px] border-dashed border-[var(--ink)] px-1 py-2 outline-none focus:border-solid focus:border-[var(--blue)] placeholder:text-[rgba(0,0,0,0.35)]"
              />
              <input
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={trap}
                onChange={(e) => setTrap(e.target.value)}
                className="absolute -left-[9999px] w-px h-px opacity-0"
                name="website"
              />
              <div className="flex items-center justify-between mt-4">
                <span className="font-mono text-[0.62rem] text-[var(--ink-2)]">{message.length}/280</span>
                <button type="submit" disabled={status === "sending"} className="btn-ink disabled:opacity-60">
                  {status === "sending" ? "Pinning…" : "Pin it 📌"}
                </button>
              </div>
              {status === "error" && <p className="mt-3 text-[0.8rem] font-medium text-[#b42318]">✗ couldn't pin that — try again in a bit.</p>}
            </>
          )}
        </form>

        {/* The wall */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {notes === null && <p className="font-hand text-[1.2rem] text-[var(--ink-3)]">loading notes…</p>}
          {notes?.length === 0 && (
            <p className="font-hand text-[1.3rem] text-[var(--ink-3)] sm:col-span-2">no notes yet — be the first to sign! ←</p>
          )}
          {notes?.map((n) => (
            <figure
              key={n.id}
              className="sticky-note m-0"
              style={{ background: COLORS[n.id % COLORS.length], transform: `rotate(${tilt(n.id)}deg)` }}
            >
              <span className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-[var(--pink)] border-[1.5px] border-[var(--ink)]" aria-hidden />
              <blockquote className="font-hand text-[1.15rem] leading-snug m-0 break-words">{n.message}</blockquote>
              <figcaption className="mt-3 mono-label text-[var(--ink-2)] flex justify-between gap-2">
                <span className="truncate">— {n.name}</span>
                <span>{new Date(n.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
};

export default GuestbookSection;
