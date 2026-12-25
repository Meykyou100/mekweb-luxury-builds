import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { detectTier, quickTier, type Tier } from "@site/lib/capabilities";
import { introGone } from "@site/lib/intro";

/**
 * WebGL is never on the critical path: the WebGL probe, the 3D chunk (~220 KB gz)
 * and its shader compilation all wait until the opening intro has fully left the
 * screen and the main thread is idle. (Measured: run during the intro, they froze
 * its first frames and the curtain lift for up to ~0.8 s at 4× CPU slowdown.)
 */
const glReady: Promise<void> = introGone.then(
  () =>
    new Promise<void>((r) => {
      if (typeof window === "undefined") return; // prerendering: no 3D
      if ("requestIdleCallback" in window) requestIdleCallback(() => r(), { timeout: 1500 });
      else setTimeout(r, 400);
    }),
);

const HeroScene = lazy(() => import("@site/three/HeroScene"));
const NeuralField = lazy(() => import("@site/three/NeuralField"));

class GLBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/**
 * Mounts a WebGL scene only on capable devices and only once it nears the
 * viewport; pauses rendering while off-screen. Otherwise renders `fallback`.
 */
export function Stage({ scene, fallback, className }: { scene: "hero" | "neural"; fallback: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  // null until known: nothing is drawn, so a capable device never flashes the static fallback
  const [tier, setTier] = useState<Tier | null>(null);
  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = ref.current;
    const quick = quickTier();
    if (quick === "static" || !el) {
      setTier("static");
      return;
    }
    let inView = false;
    let alive = true;
    // the WebGL probe itself waits for the intro to be gone
    glReady.then(() => alive && setTier(detectTier()));
    const update = () => setActive(inView && document.visibilityState === "visible");
    const io = new IntersectionObserver(
      ([e]) => {
        inView = e.isIntersecting;
        if (inView) glReady.then(() => alive && detectTier() !== "static" && setMounted(true));
        update();
      },
      { rootMargin: "150px 0px" },
    );
    io.observe(el);
    document.addEventListener("visibilitychange", update);
    return () => {
      alive = false;
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  const Scene = scene === "hero" ? HeroScene : NeuralField;
  return (
    <div ref={ref} className={className}>
      {tier === null ? null : tier === "static" ? (
        fallback
      ) : !mounted ? null /* capable device: the 3D scene draws itself in; no static flash first */ : (
        <GLBoundary fallback={fallback}>
          <Suspense fallback={null}>
            <Scene tier={tier} active={active} />
          </Suspense>
        </GLBoundary>
      )}
    </div>
  );
}
