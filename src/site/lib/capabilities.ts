/** Device / preference detection used to pick the right experience tier. */
export type Tier = "full" | "lite" | "static";

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

let cached: Tier | null = null;

/**
 * full   : real-time 3D with post effects & pointer interaction
 * lite   : real-time 3D, lower DPR / geometry, no extras
 * static : no WebGL (no support, reduced motion, data saver or very weak device)
 */
export function detectTier(): Tier {
  if (cached) return cached;
  if (typeof window === "undefined") return "static";
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const params = new URLSearchParams(window.location.search);
  const forced = params.get("tier");
  if (forced === "full" || forced === "lite" || forced === "static") return (cached = forced);
  if (!hasWebGL() || prefersReducedMotion() || nav.connection?.saveData) return (cached = "static");
  const cores = nav.hardwareConcurrency ?? 4;
  const mem = nav.deviceMemory ?? 4;
  const small = window.matchMedia("(max-width: 767px)").matches;
  if (cores <= 2 || mem <= 2) return (cached = "static");
  if (small || cores <= 4 || mem <= 4) return (cached = "lite");
  return (cached = "full");
}
