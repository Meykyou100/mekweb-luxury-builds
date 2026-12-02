import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { RefObject } from "react";
import { prefersReducedMotion } from "./capabilities";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Reveals every [data-reveal] element inside `scope` as it enters the viewport,
 * and animates `.statement .w` words in sync with scroll.
 */
export function useReveal(scope: RefObject<HTMLElement>, deps: unknown[] = []) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const items = gsap.utils.toArray<HTMLElement>("[data-reveal]", root);
      if (prefersReducedMotion()) {
        gsap.set(items, { opacity: 1, y: 0 });
        root.querySelectorAll(".statement .w").forEach((w) => w.classList.add("is-on"));
        return;
      }
      ScrollTrigger.batch(items, {
        start: "top 88%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, { opacity: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.08, overwrite: true }),
      });
      gsap.utils.toArray<HTMLElement>(".statement", root).forEach((st) => {
        const words = st.querySelectorAll<HTMLElement>(".w");
        ScrollTrigger.create({
          trigger: st,
          start: "top 80%",
          end: "bottom 45%",
          scrub: true,
          onUpdate: (self) => {
            const n = Math.round(self.progress * words.length);
            words.forEach((w, i) => w.classList.toggle("is-on", i < n));
          },
        });
      });
      // Images/fonts can shift layout: refresh once things settle.
      const t = window.setTimeout(() => ScrollTrigger.refresh(), 400);
      return () => window.clearTimeout(t);
    },
    { scope, dependencies: deps },
  );
}
