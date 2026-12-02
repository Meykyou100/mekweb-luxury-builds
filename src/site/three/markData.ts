/* Pure data: no three.js import, so the static fallback stays lightweight. */
/**
 * Centre-line of the MekWeb "M:" mark, measured on the official 2000px logo
 * and normalised (1 unit = 100 logo px, origin at the mark's centre).
 */
export const MARK_POINTS: [number, number][] = [
  [-1.13, -1.0],
  [-0.41, 0.67],
  [0.15, -0.5],
  [1.09, 0.99],
  [1.11, 0.05],
];
export const MARK_DOT = { x: 1.1, y: -0.67, r: 0.27 };
export const MARK_STROKE = 0.25;

/** SVG path data of the same mark (used by the static fallback). */
export function markSvgPath(scale = 100, ox = 150, oy = 130): string {
  return MARK_POINTS.map(([x, y], i) => `${i ? "L" : "M"}${(x * scale + ox).toFixed(1)} ${(-y * scale + oy).toFixed(1)}`).join(" ");
}
