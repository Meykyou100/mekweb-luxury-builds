/** Prepares a photo for the site: right size, light file, no location or camera data left in it. */
const draw = (source: ImageBitmap, width: number, type: string) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.min(width, source.width);
  canvas.height = Math.round((source.height * canvas.width) / source.width);
  canvas.getContext("2d")!.drawImage(source, 0, 0, canvas.width, canvas.height);
  return new Promise<Blob>((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error("empty image"))), type, 0.8));
};

export const UNREADABLE = "Cette photo n’est pas lisible ici. Essayez en JPG ou en PNG.";
/** The large file first, then the small one the site shows on phones ("-640", see PostCover.tsx). */
export async function preparePhoto(file: File): Promise<{ name: string; blob: Blob }[]> {
  const source = await createImageBitmap(file).catch(() => {
    throw new Error(UNREADABLE);
  });
  // Safari cannot write WebP: it answers with another format, and we use JPEG instead
  const type = (await draw(source, 16, "image/webp")).type === "image/webp" ? "image/webp" : "image/jpeg";
  const ext = type === "image/webp" ? "webp" : "jpg";
  const id = crypto.randomUUID();
  const [large, small] = [await draw(source, 1600, type), await draw(source, 640, type)];
  source.close();
  return [{ name: `${id}.${ext}`, blob: large }, { name: `${id}-640.${ext}`, blob: small }];
}
/** The files behind the photos of an article. */
export const photoNames = (text: string) => [...text.matchAll(/\/site-media\/([\w-]+)\.(webp|jpg)/g)].flatMap(([, id, ext]) => [`${id}.${ext}`, `${id}-640.${ext}`]);
