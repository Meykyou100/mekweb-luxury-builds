import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { brand } from "@site/config/brand";
import { MARK_DOT, markSvgPath } from "@site/three/markData";
import { finishIntro, introFinished, introPending } from "@site/lib/intro";

/*
 * Opening intro (~2.4 s):
 *   1. the "M" stroke draws itself in white,
 *   2. the yellow dot pops in and the drawing hands over to the official logo mark,
 *   3. MEKWEB AGENCY DEVELOPMENT slides out beside it while the hero photo
 *      sharpens behind,
 *   4. the screen lifts away (ink + yellow layers), then the hero animates.
 * Click or any key skips it.
 *
 * Performance rules (measured with Chrome profiling at 4× CPU slowdown):
 *  - Initial states live in CSS: no gsap.set() that reads computed styles while the
 *    whole page is being styled for the first time.
 *  - The timeline starts only once the page's first render work is done (two smooth
 *    frames in a row, max 1.2 s), so frame 1 of the animation is really frame 1.
 *  - Only transform, opacity and clip-path are animated: no filter, no width.
 *    The soft photo is pre-blurred once (static filter on its own layer) and simply
 *    cross-fades with the sharp one.
 *  - Heavy work (WebGL probe, 3D chunk) waits for `introGone` (see Stage.tsx).
 */

// SVG drawn in the same 322×307 box as the cropped logo mark (measured on the official PNG).
const S = 104;
const OX = 155.5;
const OY = 141;
const PATH = markSvgPath(S, OX, OY);
const DOT = { cx: MARK_DOT.x * S + OX, cy: -MARK_DOT.y * S + OY, r: MARK_DOT.r * S };

/**
 * Resolves once the main thread is calm: two consecutive frames under ~2 refreshes
 * (the page below has finished its first render, effects and image decodes), or after
 * `max` ms whatever happens. Starting earlier makes the first animated frames jump.
 */
function calm(max: number) {
  return new Promise<void>((resolve) => {
    const t0 = performance.now();
    let last = t0;
    let smooth = 0;
    const tick = (now: number) => {
      smooth = now - last < 34 ? smooth + 1 : 0;
      last = now;
      if (smooth >= 2 || now - t0 > max) resolve();
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

/** Logo images decoded before they are revealed (never waits more than `max` ms). */
function decoded(imgs: HTMLImageElement[], max: number) {
  const all = Promise.all(imgs.map((i) => i.decode().catch(() => undefined)));
  return Promise.race([all, new Promise((r) => setTimeout(r, max))]);
}

export function Intro() {
  // Starts empty, like the prerendered HTML, then mounts before the first paint.
  const [active, setActive] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (introPending()) setActive(true);
  }, []);

  useLayoutEffect(() => {
    if (!active || !root.current) return;
    const el = root.current;
    const q = gsap.utils.selector(el);
    let released = false;
    let cancelled = false;
    const release = () => {
      if (released) return;
      released = true;
      finishIntro();
    };

    document.documentElement.classList.add("intro-live");
    const ctx = gsap.context(() => {});
    let timeline: gsap.core.Timeline | null = null;
    let skipRequested = false;
    const skip = () => {
      if (!timeline) return void (skipRequested = true); // applied once the timeline exists
      if (timeline.time() < timeline.labels.exit) timeline.seek("exit");
    };

    Promise.all([calm(1200), decoded(q("img") as HTMLImageElement[], 600)]).then(() => {
      if (cancelled) return;
      ctx.add(() => {
        const logo = q(".intro__logo")[0] as HTMLElement;
        const word = q(".intro__word")[0] as HTMLElement;
        // the mark starts centred; the logo group glides left as the wordmark is revealed
        const shift = word.offsetWidth / 2;
        const tl = gsap.timeline({
          onComplete: () => {
            setActive(false);
            introFinished();
          },
        });
        tl.set(logo, { x: shift })
          // 1. draw
          // autoRound off: the path is normalised (pathLength=1), so GSAP's default px rounding
          // would turn the whole draw into a single 1px → 0px jump.
          .fromTo(q(".intro__path"), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, autoRound: false, duration: 0.9, ease: "power2.inOut" }, 0.15)
          .to(q(".intro__bar"), { scaleX: 1, duration: 1.9, ease: "power1.inOut" }, 0.15)
          // 2. dot + hand over to the official mark
          .fromTo(q(".intro__dot"), { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: 0.5, ease: "back.out(2.6)", immediateRender: true }, 0.95)
          .to(q(".intro__mark-img"), { opacity: 1, duration: 0.25 }, 1.25)
          .to(q(".intro__svg"), { opacity: 0, duration: 0.25 }, 1.3)
          // 3. wordmark + photo
          .to(logo, { x: 0, duration: 0.75, ease: "expo.inOut" }, 1.15)
          .to(word, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.75, ease: "expo.inOut" }, 1.15)
          .to(q(".intro__photo--soft"), { opacity: 0.32, duration: 0.6, ease: "power1.out" }, 0.9)
          .fromTo(q(".intro__photo--sharp"), { scale: 1.12 }, { opacity: 0.32, scale: 1, duration: 1.3, ease: "power2.out" }, 1.05)
          .to(q(".intro__photo--soft"), { opacity: 0, duration: 0.8, ease: "power1.inOut" }, 1.45)
          // 4. exit
          .addLabel("exit", 2.15)
          .to(q(".intro__logo"), { y: -40, opacity: 0, duration: 0.45, ease: "power2.in" }, "exit")
          .to(q(".intro__bar"), { opacity: 0, duration: 0.3 }, "exit")
          .add(release, "exit+=0.35")
          .to(q(".intro__panel"), { yPercent: -100, duration: 0.9, ease: "expo.inOut", stagger: { each: 0.08, from: "end" } }, "exit+=0.15");

        if (import.meta.env.DEV && /[?&]intro=slow\b/.test(location.search)) tl.timeScale(0.15);
        timeline = tl;
        if (skipRequested) skip();
      });
    });

    window.addEventListener("pointerdown", skip, { once: true });
    window.addEventListener("keydown", skip, { once: true });

    // No release() here: StrictMode re-runs this effect in dev, and the intro never unmounts for real.
    return () => {
      cancelled = true;
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
      ctx.revert();
    };
  }, [active]);

  if (!active) return null;

  return (
    <div className="intro" ref={root} aria-hidden="true">
      <div className="intro__panel intro__panel--yellow" />
      <div className="intro__panel intro__panel--ink">
        <div className="intro__photo intro__photo--soft" />
        <div className="intro__photo intro__photo--sharp" />
        <div className="intro__shade" />
        <div className="intro__logo">
          <span className="intro__mark">
            <img className="intro__mark-img" src="/brand/mekweb-mark-dark.png" alt="" width={322} height={307} />
            <svg className="intro__svg" viewBox="0 0 322 307">
              <path className="intro__path" d={PATH} pathLength={1} />
              <circle className="intro__dot" cx={DOT.cx} cy={DOT.cy} r={DOT.r} />
            </svg>
          </span>
          <span className="intro__word">
            <img src="/brand/mekweb-wordmark-dark.png" alt={brand.name} width={635} height={307} />
          </span>
        </div>
        <i className="intro__bar" />
      </div>
    </div>
  );
}
