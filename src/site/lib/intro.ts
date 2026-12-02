/**
 * Opening intro gate. public/theme.js adds `intro-pending` to <html> before first
 * paint when the intro should play; everything that animates "on load" (hero text,
 * 3D draw-in) waits for `introDone` so it plays once the curtain lifts.
 */
let resolveIntro: () => void = () => {};
export const introDone = new Promise<void>((r) => (resolveIntro = r));

export function introPending(): boolean {
  return typeof document !== "undefined" && document.documentElement.classList.contains("intro-pending");
}

export function finishIntro() {
  document.documentElement.classList.remove("intro-pending", "intro-live");
  resolveIntro();
}

if (!introPending()) resolveIntro();
