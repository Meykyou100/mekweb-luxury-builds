import { createContext, startTransition, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "./capabilities";

gsap.registerPlugin(ScrollTrigger);

const Ctx = createContext<Lenis | null>(null);
export const useLenis = () => useContext(Ctx);

/** Lenis smooth scrolling, synced with GSAP ScrollTrigger. Disabled for reduced motion. */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const raf = useRef<(t: number) => void>();

  useEffect(() => {
    if (prefersReducedMotion()) {
      document.documentElement.classList.add("reduce-motion");
      return;
    }
    const l = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true });
    l.on("scroll", ScrollTrigger.update);
    raf.current = (time: number) => l.raf(time * 1000);
    gsap.ticker.add(raf.current);
    gsap.ticker.lagSmoothing(0);
    // A transition, so a prerendered page whose code is still loading stays on screen instead of being redrawn.
    startTransition(() => setLenis(l));
    return () => {
      if (raf.current) gsap.ticker.remove(raf.current);
      l.destroy();
      setLenis(null);
    };
  }, []);

  return <Ctx.Provider value={lenis}>{children}</Ctx.Provider>;
}
