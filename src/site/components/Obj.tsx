/** Our own 3D objects (public/objets), drawn in the materials of the logo: black lacquer and yellow. */
export type ObjName =
  | "site" | "boutique" | "refonte" | "application" | "ia" | "seo" | "instagram" | "maintenance"
  | "inconnu" | "telephone" | "whatsapp" | "visio" | "email" | "compte-instagram" | "calendrier" | "document" | "confirme";

/** Always decorative: the words next to it say the same thing. `sizes` is the width it is drawn at. */
export function Obj({ name, sizes, eager }: { name: ObjName; sizes: string; eager?: boolean }) {
  return (
    <img
      className="obj"
      src={`/objets/${name}-320.webp`}
      srcSet={`/objets/${name}-160.webp 160w, /objets/${name}-320.webp 320w, /objets/${name}-640.webp 640w`}
      sizes={sizes}
      width={640}
      height={640}
      alt=""
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );
}
