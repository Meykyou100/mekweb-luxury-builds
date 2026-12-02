/**
 * Homepage photography. Each slot renders ONLY when `name` is set.
 *
 * To add a photo:
 *   1. put the original JPG/PNG in /photos-src (not published)
 *   2. run `npm run photos` → writes public/photos/<name>-{640,1280,1920}.webp
 *   3. set `name` (file name without extension), `alt` and `credit` below.
 * Use your own photos or photos whose licence allows commercial use.
 */
export type Photo = { name: string; alt: string; credit?: string; position?: string };

export const photos: Record<"hero" | "band" | "studio", Photo> = {
  /** Full-bleed background behind the homepage hero (toned down, 3D stays on top). */
  hero: { name: "hero-desk", alt: "", credit: "Nikita Kachanovsky / Unsplash", position: "70% center" },
  /** Cinematic parallax band in the middle of the homepage (e.g. Rabat, your team, your workspace). */
  band: { name: "rabat-hassan-tower", alt: "La tour Hassan à Rabat au coucher du soleil", credit: "mehdi lamaaffar / Unsplash", position: "center 40%" },
  /** Editorial photo next to the "Agence web à Rabat" section. */
  studio: { name: "studio-workstation", alt: "Designer web travaillant sur une interface à son poste de travail", credit: "Faizur Rehman / Unsplash", position: "50% center" },
};

export const PHOTO_WIDTHS = [640, 1280, 1920] as const;
export const photoSrcSet = (name: string) => PHOTO_WIDTHS.map((w) => `/photos/${name}-${w}.webp ${w}w`).join(", ");
export const photoSrc = (name: string) => `/photos/${name}-1280.webp`;
