import { useSyncExternalStore } from "react";
import { prefersReducedMotion } from "./capabilities";

export type Theme = "light" | "dark";
const KEY = "mw-theme";
const META = { light: "#F4F2EC", dark: "#0B0B0D" } as const;
const listeners = new Set<() => void>();

export const getTheme = (): Theme => (document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}

function stored(): Theme | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === "dark" || v === "light" ? v : null;
  } catch {
    return null;
  }
}

export function applyTheme(t: Theme, persist: boolean) {
  const root = document.documentElement;
  root.setAttribute("data-theme", t);
  root.style.colorScheme = t;
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute("content", META[t]);
  if (persist) {
    try {
      localStorage.setItem(KEY, t);
    } catch {
      /* private mode */
    }
  }
  listeners.forEach((l) => l());
}

/** Keeps following the OS theme until the visitor picks one explicitly. */
export function initTheme() {
  applyTheme(getTheme(), false);
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const onChange = () => !stored() && applyTheme(mq.matches ? "dark" : "light", false);
  mq.addEventListener("change", onChange);
}

type VT = { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };

/** Switches theme with a circular reveal from the clicked control when supported. */
export function toggleTheme(origin?: { x: number; y: number }) {
  const next: Theme = getTheme() === "dark" ? "light" : "dark";
  const doc = document as Document & VT;
  if (!doc.startViewTransition || prefersReducedMotion() || !origin) return applyTheme(next, true);
  const { x, y } = origin;
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  doc.startViewTransition(() => applyTheme(next, true)).ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 650, easing: "cubic-bezier(0.76, 0, 0.24, 1)", pseudoElement: "::view-transition-new(root)" },
    );
  });
}

export const useTheme = () => useSyncExternalStore(subscribe, getTheme, () => "light" as Theme);
