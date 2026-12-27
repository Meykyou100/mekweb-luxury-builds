import { useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { prefersReducedMotion } from "@site/lib/capabilities";

import type { Project } from "@site/content/site";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ArrowUpRight = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);

/**
 * A live project: the full page of the site scrolls inside a browser window,
 * and a click anywhere in the window opens the real site in a new tab.
 * The card is compact in the grid and grows over its neighbours on mouse hover
 * (CSS: .pcard__card), revealing the summary, tags and link.
 */
export function ProjectCard({
  p,
  headingLevel = 3,
  priority = false,
}: {
  p: Project;
  headingLevel?: 2 | 3;
  /** On screen as soon as the page opens: its capture is loaded first. */
  priority?: boolean;
}) {
  const [scrolled, setScrolled] = useState(false);
  const root = useRef<HTMLElement>(null);
  const autoScrolling = useRef(false); // the demo scroll must not hide the hint
  const H = headingLevel === 2 ? "h2" : "h3";

  useGSAP(
    () => {
      const el = root.current;
      if (!el || prefersReducedMotion()) return;
      const frame = el.querySelector<HTMLElement>(".pcard__frame")!;
      const win = el.querySelector<HTMLElement>(".pcard__window")!;
      const img = el.querySelector<HTMLElement>(".pcard__viewport img")!;
      const view = el.querySelector<HTMLElement>(".pcard__viewport")!;
      const info = el.querySelectorAll<HTMLElement>(".pcard__meta, .pcard__title, .pcard__sector");

      // 1. The window lays down from a 3D tilt as it scrolls in; the site inside settles from a zoom.
      const enter = {
        trigger: el,
        start: "top 95%",
        end: "top 40%",
        scrub: 0.6,
      };
      gsap.fromTo(
        frame,
        { rotateX: 16, scale: 0.88, y: 80, opacity: 0.35 },
        {
          rotateX: 0,
          scale: 1,
          y: 0,
          opacity: 1,
          ease: "none",
          scrollTrigger: enter,
        },
      );
      gsap.fromTo(
        img,
        { scale: 1.14 },
        { scale: 1, ease: "none", scrollTrigger: enter },
      );

      // 2. Text column, line by line.
      gsap.from(info, {
        y: 28,
        opacity: 0,
        duration: 0.9,
        ease: "expo.out",
        stagger: 0.07,
        clearProps: "opacity,transform", // hand the hover reveal back to CSS
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
      });

      // 3. Once in view, the site scrolls a little by itself to show it can be scrolled.
      let userTouched = false;
      const stop = () => {
        userTouched = true;
        autoScrolling.current = false;
        peek.kill();
      };
      const peek = gsap.timeline({
        paused: true,
        delay: 0.3,
        onStart: () => void (autoScrolling.current = true),
        onComplete: () => void (autoScrolling.current = false),
      });
      peek
        .to(view, {
          scrollTop: () => Math.min(520, view.scrollHeight * 0.08),
          duration: 1.4,
          ease: "power2.inOut",
        })
        .to(
          view,
          { scrollTop: 0, duration: 1.1, ease: "power2.inOut" },
          "+=0.35",
        );
      ScrollTrigger.create({
        trigger: el,
        start: "top 60%",
        once: true,
        onEnter: () => !userTouched && view.scrollTop === 0 && peek.play(),
      });
      view.addEventListener("wheel", stop, { passive: true, once: true });
      view.addEventListener("touchstart", stop, { passive: true, once: true });

      // 4. Hover: slight tilt toward the pointer, with a moving reflection (mouse only).
      if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches)
        return;
      const rx = gsap.quickTo(win, "rotationX", {
        duration: 0.6,
        ease: "power3.out",
      });
      const ry = gsap.quickTo(win, "rotationY", {
        duration: 0.6,
        ease: "power3.out",
      });
      const onMove = (e: PointerEvent) => {
        const b = win.getBoundingClientRect();
        const px = (e.clientX - b.left) / b.width;
        const py = (e.clientY - b.top) / b.height;
        ry((px - 0.5) * 4);
        rx((0.5 - py) * 3);
        win.style.setProperty("--gx", `${px * 100}%`);
        win.style.setProperty("--gy", `${py * 100}%`);
      };
      const onLeave = () => {
        rx(0);
        ry(0);
      };
      win.addEventListener("pointermove", onMove);
      win.addEventListener("pointerleave", onLeave);
      return () => {
        win.removeEventListener("pointermove", onMove);
        win.removeEventListener("pointerleave", onLeave);
        view.removeEventListener("wheel", stop);
        view.removeEventListener("touchstart", stop);
      };
    },
    { scope: root },
  );

  return (
    <article className="pcard" aria-labelledby={`p-${p.slug}`} ref={root}>
      <div className="pcard__card">
        <div className="pcard__frame">
          <a
            className="pcard__window"
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Ouvrir le site ${p.title} (nouvel onglet)`}
          >
            <span className="pcard__bar" aria-hidden="true">
              <i />
              <i />
              <i />
              <span className="pcard__url">{p.domain}</span>
              <span className="pcard__open">
                Visiter <ArrowUpRight />
              </span>
            </span>
            {/* data-lenis-prevent: the wheel scrolls the site preview, not the page */}
            <span
              className="pcard__viewport"
              data-lenis-prevent
              onScroll={() =>
                !scrolled && !autoScrolling.current && setScrolled(true)
              }
            >
              <img
                src={p.shot.src}
                // phones get the 800 px copy, enough for a card on any of their screens
                srcSet={`${p.shot.src.replace(".webp", "-800.webp")} 800w, ${p.shot.src} ${p.shot.width}w`}
                sizes="(min-width: 1100px) 40vw, (min-width: 720px) 50vw, 200px"
                width={p.shot.width}
                height={p.shot.height}
                alt={`Page d’accueil du site ${p.title}`}
                loading={priority ? "eager" : "lazy"}
                decoding="async"
                {...(priority ? { fetchpriority: "high" } : {})}
              />
            </span>
            <span className="pcard__glare" aria-hidden="true" />
            <span
              className={`pcard__hint${scrolled ? " is-gone" : ""}`}
              aria-hidden="true"
            >
              <span className="pcard__mouse" /> Faites défiler le site
            </span>
          </a>
        </div>

        <div className="pcard__info">
          <p className="pcard__meta">
            <span className={`case__tag${p.kind === "Concept" ? " case__tag--concept" : ""}`}>{p.kind}</span>
            <span>
              {p.location} · {p.year}
            </span>
          </p>
          <H id={`p-${p.slug}`} className="pcard__title">
            {p.title}
          </H>
          <p className="pcard__sector">{p.sector}</p>
          {/* Compact card: shown when the card grows on hover (always shown on touch screens). */}
          <div className="pcard__more">
            <p className="pcard__summary">{p.summary}</p>
            <ul className="pcard__tags" role="list">
              {p.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
            <a
              className="pcard__link"
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Voir le site en ligne <ArrowUpRight />
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
