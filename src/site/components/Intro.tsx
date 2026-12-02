import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { brand } from "@site/config/brand";
import { MARK_DOT, markSvgPath } from "@site/three/markData";
import { finishIntro, introPending } from "@site/lib/intro";

/*
 * Opening intro (first visit of the session, ~2.4 s):
 *   1. the "M" stroke draws itself in white,
 *   2. the yellow dot pops in and the drawing hands over to the official logo mark,
 *   3. MEKWEB AGENCY DEVELOPMENT slides out beside it while the hero photo
 *      sharpens from blur behind,
 *   4. the screen lifts away (ink + yellow layers), then the hero animates.
 * Click or any key skips it.
 */

// SVG drawn in the same 322×307 box as the cropped logo mark (measured on the official PNG).
const S = 104;
const OX = 155.5;
const OY = 141;
const PATH = markSvgPath(S, OX, OY);
const DOT = { cx: MARK_DOT.x * S + OX, cy: -MARK_DOT.y * S + OY, r: MARK_DOT.r * S };

export function Intro() {
  const [active, setActive] = useState(introPending);
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!active || !root.current) return;
    const el = root.current;
    const q = gsap.utils.selector(el);
    let released = false;
    const release = () => {
      if (released) return;
      released = true;
      finishIntro();
    };

    document.documentElement.classList.add("intro-live");
    const ctx = gsap.context(() => {
      const word = q(".intro__word")[0] as HTMLElement;
      const tl = gsap.timeline({ onComplete: () => setActive(false) });
      tl.set(q(".intro__path"), { strokeDasharray: 1, strokeDashoffset: 1 })
        .set(q(".intro__dot"), { scale: 0, transformOrigin: "50% 50%" })
        .set(word, { width: 0 })
        .set(q(".intro__photo"), { opacity: 0, scale: 1.12, filter: "blur(16px)" })
        // 1. draw
        .to(q(".intro__path"), { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut" }, 0.15)
        .to(q(".intro__bar"), { scaleX: 1, duration: 1.9, ease: "power1.inOut" }, 0.15)
        // 2. dot + hand over to the official mark
        .to(q(".intro__dot"), { scale: 1, duration: 0.5, ease: "back.out(2.6)" }, 0.95)
        .to(q(".intro__mark-img"), { opacity: 1, duration: 0.25 }, 1.25)
        .to(q(".intro__svg"), { opacity: 0, duration: 0.25 }, 1.3)
        // 3. wordmark + photo
        .to(word, { width: () => (q(".intro__word img")[0] as HTMLElement).offsetWidth, duration: 0.75, ease: "expo.inOut" }, 1.15)
        .to(q(".intro__photo"), { opacity: 0.32, scale: 1, filter: "blur(0px)", duration: 1.3, ease: "power2.out" }, 0.9)
        // 4. exit
        .addLabel("exit", 2.15)
        .to(q(".intro__logo"), { y: -40, opacity: 0, duration: 0.45, ease: "power2.in" }, "exit")
        .to(q(".intro__bar"), { opacity: 0, duration: 0.3 }, "exit")
        .add(release, "exit+=0.35")
        .to(q(".intro__panel"), { yPercent: -100, duration: 0.9, ease: "expo.inOut", stagger: { each: 0.08, from: "end" } }, "exit+=0.15");

      if (import.meta.env.DEV && /[?&]intro=slow\b/.test(location.search)) tl.timeScale(0.15);

      const skip = () => {
        if (tl.time() < tl.labels.exit) tl.seek("exit");
      };
      window.addEventListener("pointerdown", skip, { once: true });
      window.addEventListener("keydown", skip, { once: true });
      return () => {
        window.removeEventListener("pointerdown", skip);
        window.removeEventListener("keydown", skip);
      };
    }, el);

    // No release() here: StrictMode re-runs this effect in dev, and the intro never unmounts for real.
    return () => ctx.revert();
  }, [active]);

  if (!active) return null;

  return (
    <div className="intro" ref={root} aria-hidden="true">
      <div className="intro__panel intro__panel--yellow" />
      <div className="intro__panel intro__panel--ink">
        <div className="intro__photo" />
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
