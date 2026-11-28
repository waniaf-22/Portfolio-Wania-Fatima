import { useState } from "react";
import helloImg from "@/assets/wania-hello.jpg";
import casualImg from "@/assets/wania-casual.jpg";

// ─── Formspree setup ──────────────────────────────────────────────────────
// 1. Go to https://formspree.io → Sign up free
// 2. Click "New Form" → enter waniaf59@gmail.com
// 3. Copy the form ID from the URL (e.g. "xabc1234") and paste below
const FORM_ID: string = "xkoalwko"; // ← replace this

const socialLinks = [
  { icon: "fa-brands fa-github", label: "GitHub", url: "https://github.com/waniaf-22", bg: "var(--lilac)" },
  { icon: "fa-brands fa-linkedin-in", label: "LinkedIn", url: "https://www.linkedin.com/in/wania-fatima1", bg: "var(--sky)" },
  { icon: "fa-solid fa-at", label: "Email", url: "mailto:waniaf59@gmail.com", bg: "var(--mint)" },
];

type Status = "idle" | "sending" | "success" | "error";

const fields = [
  { key: "name", label: "what should I call you?", placeholder: "your name", type: "text" },
  { key: "email", label: "where can I reply?", placeholder: "you@email.com", type: "email" },
  { key: "message", label: "what's on your mind?", placeholder: "a project, a role, a bug you can't crack…", type: "textarea" },
] as const;

type FieldKey = (typeof fields)[number]["key"];

const ContactSection = () => {
  const [values, setValues] = useState<Record<FieldKey, string>>({ name: "", email: "", message: "" });
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  const current = fields[step];
  const isLast = step === fields.length - 1;

  const validate = (k: FieldKey): string => {
    const v = values[k].trim();
    if (k === "name" && !v) return "Please enter your name.";
    if (k === "email" && !v) return "Please enter your email.";
    if (k === "email" && !/\S+@\S+\.\S+/.test(v)) return "Please enter a valid email.";
    if (k === "message" && !v) return "Please write a message.";
    return "";
  };

  const send = async () => {
    if (FORM_ID === "YOUR_FORM_ID") {
      setError("Contact form not configured yet — email me directly at waniaf59@gmail.com.");
      return;
    }
    setError("");
    setStatus("sending");
    try {
      const res = await fetch(`https://formspree.io/f/${FORM_ID}`, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (res.ok) {
        setStatus("success");
        setValues({ name: "", email: "", message: "" });
        setStep(0);
      } else {
        const data = await res.json();
        setError(data?.errors?.[0]?.message ?? "Something went wrong. Please try again.");
        setStatus("error");
      }
    } catch {
      setError("Network error. Please try again or email me directly.");
      setStatus("error");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validate(current.key);
    if (err) { setError(err); return; }
    setError("");
    if (isLast) send();
    else setStep(step + 1);
  };

  const inputClass =
    "w-full bg-transparent border-0 border-b-[1.5px] border-dashed border-[var(--ink)] px-1 py-2 text-[1rem] text-[var(--ink)] placeholder:text-[var(--placeholder)] outline-none focus:border-solid focus:border-[var(--blue)]";

  return (
    <section id="contact" className="section-padding relative">
      {/* Side polaroids */}
      <figure className="polaroid hidden lg:block absolute left-0 top-36 w-[160px] h-[195px] rotate-[-8deg]">
        <span className="tape pink -top-3 left-1/2 -translate-x-1/2 rotate-[4deg]" />
        <img src={casualImg} alt="Wania in a striped green shirt" />
        <figcaption>off the clock :)</figcaption>
      </figure>
      <figure className="polaroid hidden lg:block absolute right-0 top-52 w-[160px] h-[195px] rotate-[7deg]">
        <span className="tape blue -top-3 left-1/2 -translate-x-1/2 rotate-[-5deg]" />
        <img src={helloImg} alt="Wania smiling in a university hallway" />
        <figcaption>say hi!</figcaption>
      </figure>

      <div className="flex flex-col items-center text-center">
        <p className="font-hand text-[1.3rem] text-[var(--ink-2)] mb-3">say hi</p>
        <div className="select-box mb-12">
          <span className="h tl" /><span className="h tr" /><span className="h bl" /><span className="h br" />
          <h2 className="pixel-title m-0">Contact</h2>
          <span className="dim">reply time ≈ fast</span>
        </div>

        {/* Sticky-note form, one question at a time */}
        <div className="sticky-note w-full max-w-[440px] bg-[var(--yellow)] text-left rotate-[-1deg]">
          <span className="tape lilac -top-3 left-1/2 -translate-x-1/2 rotate-[3deg]" />

          {/* Smiley sticker */}
          <span
            className="absolute -top-6 -right-6 w-14 h-14 rounded-full bg-[var(--yellow)] border-[1.5px] border-[var(--ink)] grid place-items-center rotate-[12deg] wiggle"
            style={{ boxShadow: "2px 2px 0 var(--ink)" }}
            aria-hidden
          >
            <svg viewBox="0 0 40 40" className="w-9 h-9">
              <circle cx="14" cy="16" r="2.5" fill="var(--ink)" />
              <circle cx="26" cy="16" r="2.5" fill="var(--ink)" />
              <path d="M12 24 Q 20 31 28 24" fill="none" stroke="var(--ink)" strokeWidth="2.4" strokeLinecap="round" />
              <circle cx="10" cy="23" r="2.2" fill="var(--pink)" opacity="0.7" />
              <circle cx="30" cy="23" r="2.2" fill="var(--pink)" opacity="0.7" />
            </svg>
          </span>

          {status === "success" ? (
            <div className="py-8 text-center">
              <div className="font-pixel text-[2.6rem] leading-none mb-2">SENT!</div>
              <p className="font-hand text-[1.2rem] mb-5">thanks — I read every message and will get back soon.</p>
              <button onClick={() => setStatus("idle")} className="btn-paper">Send another</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <p className="mono-label text-[var(--ink-2)] mb-1">
                got a project, a role, or just want to say hi? send it over.
              </p>

              {/* Progress pips */}
              <div className="flex gap-1.5 my-4" aria-hidden>
                {fields.map((f, i) => (
                  <span
                    key={f.key}
                    className="h-1.5 flex-1 rounded-full border border-[var(--ink)] transition-colors duration-300"
                    style={{ background: i <= step ? "var(--ink)" : "transparent" }}
                  />
                ))}
              </div>

              <label htmlFor={`contact-${current.key}`} className="block font-hand text-[1.4rem] mb-1">
                {current.label}
              </label>
              {current.type === "textarea" ? (
                <textarea
                  id="contact-message"
                  autoFocus={step > 0}
                  rows={4}
                  value={values.message}
                  onChange={(e) => setValues({ ...values, message: e.target.value })}
                  placeholder={current.placeholder}
                  className={`${inputClass} resize-none`}
                />
              ) : (
                <input
                  id={`contact-${current.key}`}
                  autoFocus={step > 0}
                  type={current.type}
                  value={values[current.key]}
                  onChange={(e) => setValues({ ...values, [current.key]: e.target.value })}
                  placeholder={current.placeholder}
                  className={inputClass}
                />
              )}

              {(error || status === "error") && (
                <p className="mt-3 text-[0.8rem] font-medium text-[#b42318]">
                  ✗ {error || "Something went wrong. Please try again or email me directly."}
                </p>
              )}

              <div className="flex items-center justify-between mt-6">
                {step > 0 ? (
                  <button type="button" onClick={() => { setError(""); setStep(step - 1); }} className="mono-label underline underline-offset-4">
                    ← back
                  </button>
                ) : <span />}
                <button type="submit" disabled={status === "sending"} className="btn-ink disabled:opacity-60">
                  {status === "sending" ? "Sending…" : isLast ? "Send it ✦" : `Next (${step + 1}/${fields.length})`}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Links */}
        <div className="mt-10 flex flex-col items-center gap-4">
          <p className="font-hand text-[1.2rem] text-[var(--ink-2)]">
            ⤷ or find me here — based in Karachi, Pakistan · open to remote
          </p>
          <div className="flex gap-5">
            {socialLinks.map((l) => (
              <a
                key={l.label}
                href={l.url}
                target={l.url.startsWith("mailto") ? undefined : "_blank"}
                rel="noopener noreferrer"
                className="group flex flex-col items-center gap-1.5 no-underline text-[var(--ink)]"
              >
                <span
                  className="w-12 h-12 grid place-items-center border-[1.5px] border-[var(--ink)] rounded-[4px] text-[1.1rem] transition-transform duration-200 group-hover:-translate-y-1 group-hover:rotate-[-6deg]"
                  style={{ background: l.bg, boxShadow: "2px 2px 0 var(--ink)" }}
                >
                  <i className={l.icon} />
                </span>
                <span className="mono-label">{l.label}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
