import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { photoSrc, photoSrcSet, type Photo } from "@site/content/photos";
import { prefersReducedMotion } from "@site/lib/capabilities";

/** Responsive, lazy WebP image. Returns null when the slot has no photo yet. */
export function Img({ photo, sizes = "100vw", priority = false, className }: { photo: Photo; sizes?: string; priority?: boolean; className?: string }) {
  if (!photo.name) return null;
  return (
    <img
      className={className}
      src={photoSrc(photo.name)}
      srcSet={photoSrcSet(photo.name)}
      sizes={sizes}
      alt={photo.alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      {...(priority ? { fetchpriority: "high" } : {})}
      style={{ objectPosition: photo.position ?? "center" }}
    />
  );
}

/** Full-bleed cinematic photo band with a gentle parallax and an overlaid statement. */
export function PhotoBand({ photo, eyebrow, title }: { photo: Photo; eyebrow: string; title: string }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion() || !photo.name) return;
      gsap.fromTo(
        ".photo-band__img",
        { yPercent: -8 },
        { yPercent: 8, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } },
      );
    },
    { scope: root, dependencies: [photo.name] },
  );
  if (!photo.name) return null;
  return (
    <section className="photo-band" ref={root} aria-label={title}>
      <Img photo={photo} className="photo-band__img" />
      <div className="photo-band__shade" aria-hidden="true" />
      <div className="container photo-band__content">
        <p className="eyebrow" data-reveal>
          {eyebrow}
        </p>
        <p className="photo-band__title" data-reveal>
          {title}
        </p>
        {photo.credit && <small className="photo-credit">Photo : {photo.credit}</small>}
      </div>
    </section>
  );
}
