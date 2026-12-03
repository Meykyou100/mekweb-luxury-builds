import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

declare global {
  interface Window {
    /** Set by public/theme.js on a reload/back navigation that should land mid-page. */
    __mwRestore?: number;
  }
}

const KEY = "mw-scroll";

/**
 * Keeps the reader's place across a refresh. The browser's own restoration is off
 * (public/theme.js sets `manual`) because the opening intro locks scrolling while it
 * would run, which dropped visitors at the top, or in the footer on phones.
 * The page stays hidden (html.restoring) until it is back at the saved position.
 */
export function initScrollMemory() {
  const save = () => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify({ p: location.pathname, y: Math.round(window.scrollY) }));
    } catch {
      /* private mode: nothing to remember */
    }
  };
  window.addEventListener("pagehide", save);

  const y = window.__mwRestore;
  if (!y) return;
  const root = document.documentElement;
  const t0 = performance.now();
  const done = () => {
    window.__mwRestore = undefined;
    // What is already on screen (or above it) shows up with the page, not a second later.
    document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.88) gsap.set(el, { opacity: 1, y: 0 });
    });
    ScrollTrigger.refresh();
    root.classList.remove("restoring");
  };
  const tick = () => {
    const ready = !document.querySelector("[data-suspense]") && root.scrollHeight - window.innerHeight >= y - 2;
    if (ready) {
      window.scrollTo(0, y);
      // one more frame so late layout (fonts, images) settles, then show the page
      requestAnimationFrame(() => {
        window.scrollTo(0, y);
        done();
      });
    } else if (performance.now() - t0 > 2500) done();
    else requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
