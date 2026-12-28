import type { Logo } from "@site/components/SitePreview";
import { mainColor, readable } from "@site/content/apercu";

export const LOGO_TYPES = "image/png,image/jpeg,image/webp,image/svg+xml";
const SIZE = 64;

/**
 * Opens the visitor's logo on their own device: nothing is uploaded.
 * Also says which colour it is remembered by, and whether it needs a dark background.
 */
export async function readLogo(file: File): Promise<{ logo: Logo; color: `#${string}` | null }> {
  if (!LOGO_TYPES.split(",").includes(file.type) || file.size > 10_000_000) throw new Error("logo: not a picture we can open");
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = SIZE;
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    ctx.drawImage(img, 0, 0, SIZE, SIZE);
    const px = ctx.getImageData(0, 0, SIZE, SIZE).data;
    const bright = (i: number) => (0.3 * px[i] + 0.59 * px[i + 1] + 0.11 * px[i + 2]) / 255;
    const drawn = Array.from({ length: SIZE * SIZE }, (_, i) => i * 4).filter((i) => px[i + 3] > 128);
    const cutOut = drawn.length < SIZE * SIZE * 0.95;
    // a cut-out logo needs the opposite of its own tone; a full picture continues its own edge
    const light = cutOut ? drawn.reduce((sum, i) => sum + bright(i), 0) / drawn.length > 0.72 : bright(0) < 0.5;
    const color = mainColor(px);
    return { logo: { url, light }, color: color ? readable(color) : null };
  } catch (e) {
    URL.revokeObjectURL(url);
    throw e;
  }
}
