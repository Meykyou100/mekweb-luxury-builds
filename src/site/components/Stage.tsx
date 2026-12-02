import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { detectTier, type Tier } from "@site/lib/capabilities";
import { introDone } from "@site/lib/intro";

/**
 * WebGL is never on the critical path: the 3D chunk (~220 KB gz) is requested only
 * after the opening intro has lifted and the main thread is idle, so it does not
 * compete with the hero text, fonts and images for bandwidth or CPU.
 */
const glReady: Promise<void> = introDone.then(
  () =>
    new Promise<void>((r) => {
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
  const [tier, setTier] = useState<Tier>("static");
  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const t = detectTier();
    setTier(t);
    const el = ref.current;
    if (t === "static" || !el) return;
    let inView = false;
    let alive = true;
    const update = () => setActive(inView && document.visibilityState === "visible");
    const io = new IntersectionObserver(
      ([e]) => {
        inView = e.isIntersecting;
        if (inView) glReady.then(() => alive && setMounted(true));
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
      {tier === "static" ? (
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
