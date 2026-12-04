/**
 * Opening intro gate. public/theme.js adds `intro-pending` to <html> before first
 * paint when the intro should play; everything that animates "on load" (hero text,
 * 3D draw-in) waits for `introDone` so it plays once the curtain lifts.
 */
let resolveIntro: () => void = () => {};
let resolveGone: () => void = () => {};
/** The curtain starts lifting: the hero may animate in. */
export const introDone = new Promise<void>((r) => (resolveIntro = r));
/** The intro has fully left the screen: heavy work (WebGL probe, 3D chunk, shader compile) may start. */
export const introGone = new Promise<void>((r) => (resolveGone = r));

export function introPending(): boolean {
  return typeof document !== "undefined" && document.documentElement.classList.contains("intro-pending");
}

export function finishIntro() {
  document.documentElement.classList.remove("intro-pending", "intro-live");
  resolveIntro();
}

export function introFinished() {
  resolveGone();
}

if (!introPending()) {
  resolveIntro();
  resolveGone();
}
