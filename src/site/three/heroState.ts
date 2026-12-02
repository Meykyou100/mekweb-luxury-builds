import { introDone, introPending } from "@site/lib/intro";

/** Mutable state shared between DOM (GSAP/pointer) and the R3F render loop. No re-renders. */
export const heroState = {
  scroll: 0, // 0 → 1 across the hero section
  pointerX: 0, // -1 → 1
  pointerY: 0,
  intro: 0, // 0 → 1 draw-in progress
  hold: introPending(), // true while the opening intro covers the page
};
introDone.then(() => void (heroState.hold = false));
