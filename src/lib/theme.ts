/**
 * Light / "midnight notebook" dark theme.
 * - Follows the phone/computer setting by default.
 * - A manual choice (toggle) is remembered in localStorage and wins over the system setting.
 * The initial class is set by an inline script in index.html so there is no flash on load.
 */
export type Theme = "light" | "dark";

const KEY = "wf-theme";
const media = () => window.matchMedia("(prefers-color-scheme: dark)");

export const storedTheme = (): Theme | null => {
  const v = localStorage.getItem(KEY);
  return v === "light" || v === "dark" ? v : null;
};

export const currentTheme = (): Theme => (document.documentElement.classList.contains("dark") ? "dark" : "light");

const apply = (t: Theme, animate: boolean) => {
  const root = document.documentElement;
  if (animate) {
    root.classList.add("theme-anim");
    window.setTimeout(() => root.classList.remove("theme-anim"), 400);
  }
  root.classList.toggle("dark", t === "dark");
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t === "dark" ? "#13141b" : "#f3f0e8");
  window.dispatchEvent(new CustomEvent("wf:theme-changed", { detail: t }));
};

export const setTheme = (t: Theme) => {
  localStorage.setItem(KEY, t);
  apply(t, true);
};

export const toggleTheme = () => setTheme(currentTheme() === "dark" ? "light" : "dark");

/** Keep following the system setting until the visitor picks one themselves. */
export const watchSystemTheme = () => {
  const m = media();
  const onChange = () => { if (!storedTheme()) apply(m.matches ? "dark" : "light", true); };
  m.addEventListener("change", onChange);
  return () => m.removeEventListener("change", onChange);
};
