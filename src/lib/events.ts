/**
 * Tiny window-event bus so far-apart widgets (terminal, command palette,
 * playground stickers, navbar) can trigger the shared fun stuff without prop-drilling.
 */
export type FxEvent = "wf:tetris" | "wf:lamp" | "wf:palette";

export const emit = (name: FxEvent) => window.dispatchEvent(new CustomEvent(name));

export const on = (name: FxEvent, handler: () => void) => {
  window.addEventListener(name, handler);
  return () => window.removeEventListener(name, handler);
};

/** True when the user is typing somewhere, so global shortcuts should stay quiet */
export const isTypingTarget = (t: EventTarget | null) => {
  const el = t as HTMLElement | null;
  if (!el) return false;
  return el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable;
};

/** Resume PDF hosted with the site (public/resume/). Replace that file to update it. */
export const RESUME_URL = "/resume/Wania-Fatima-Resume.pdf";
export const GITHUB_USER = "waniaf-22";
export const LINKEDIN_URL = "https://www.linkedin.com/in/wania-fatima1";
export const EMAIL = "waniaf59@gmail.com";
