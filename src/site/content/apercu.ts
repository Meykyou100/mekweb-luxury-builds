/**
 * /apercu: the visitor writes the name of their business and sees it on a site made for their trade.
 * The eight sites are examples (SitePreview.tsx); no review, figure or price is invented in them.
 */
import { brand } from "@site/config/brand";

/** The picture of each one in the list is /apercu/choix-<id>.webp. */
export const trades = [
  { id: "restaurant", label: "Restaurant", name: "Votre restaurant", color: "bordeaux" },
  { id: "riad", label: "Riad et hôtel", name: "Votre riad", color: "ocre" },
  { id: "beaute", label: "Salon de beauté", name: "Votre salon", color: "rose" },
  { id: "medical", label: "Cabinet médical", name: "Votre cabinet", color: "bleu" },
  { id: "artisan", label: "Artisan", name: "Votre entreprise", color: "terre" },
  { id: "interieur", label: "Architecte d’intérieur", name: "Votre studio", color: "vert" },
  { id: "voitures", label: "Vente de voitures", name: "Votre garage", color: "nuit" },
  { id: "sport", label: "Salle de sport", name: "Votre salle", color: "rouge" },
] as const;
export type Trade = (typeof trades)[number];
export type TradeId = Trade["id"];

/** White text stays readable on each of them. */
export const colors = [
  { id: "bordeaux", label: "Bordeaux", hex: "#6b1a2e" },
  { id: "rose", label: "Rose", hex: "#a3405d" },
  { id: "terre", label: "Terre cuite", hex: "#a8462a" },
  { id: "vert", label: "Vert", hex: "#24523f" },
  { id: "bleu", label: "Bleu", hex: "#1f4fa3" },
  { id: "nuit", label: "Nuit", hex: "#27303f" },
  { id: "ocre", label: "Ocre", hex: "#7d5318" },
  { id: "rouge", label: "Rouge", hex: "#b3202c" },
] as const;
export type ColorId = (typeof colors)[number]["id"];

/** `color`: one of ours, or the visitor's own as #rrggbb (see `readable`). */
export type Preview = { trade: TradeId; name: string; city: string; color: ColorId | `#${string}` };
export const NAME_MAX = 40;
export const CITY_MAX = 30;
export const cities = ["Rabat", "Salé", "Témara", "Casablanca", "Kénitra", "Marrakech", "Tanger", "Fès", "Meknès", "Agadir", "Oujda", "Tétouan"];

export const tradeOf = (id: string | null) => trades.find((t) => t.id === id);
export const colorOf = (id: string | null) => colors.find((c) => c.id === id);
export const hexOf = (color: Preview["color"]) => colorOf(color)?.hex ?? readable(color);

/** A link can be written by anyone: what it carries is short plain text, never an address or a tag. */
export const plain = (text: string | null, max: number) =>
  (text ?? "")
    .replace(/https?:\/\/\S*|www\.\S*/gi, "")
    .replace(/[\p{C}<>{}[\]\\|`]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max)
    .trim();

export function previewFromLink(params: URLSearchParams): Preview {
  const trade = tradeOf(params.get("metier")) ?? trades[0];
  const color = params.get("couleur");
  const own = /^[0-9a-f]{6}$/i.test(color ?? "") ? readable(`#${color}`) : trade.color;
  return { trade: trade.id, name: plain(params.get("nom"), NAME_MAX), city: plain(params.get("ville"), CITY_MAX), color: colorOf(color)?.id ?? own };
}

export function previewLink(p: Preview): string {
  const q = new URLSearchParams({ metier: p.trade, couleur: p.color.replace("#", "") });
  const name = plain(p.name, NAME_MAX);
  const city = plain(p.city, CITY_MAX);
  if (name) q.set("nom", name);
  if (city) q.set("ville", city);
  return `/apercu?${q}`;
}

/** What the quote request says about the preview: the agency opens the same one. */
export const previewMessage = (p: Preview) => {
  const city = plain(p.city, CITY_MAX);
  return `Je veux un site comme mon aperçu : ${tradeOf(p.trade)!.label}, couleur ${colorOf(p.color)?.label.toLowerCase() ?? p.color}${city && `, à ${city}`}.\n${brand.siteUrl}${previewLink(p)}`;
};

/** The address shown in the browser window: an example, its availability is not checked. */
export function exampleDomain(name: string): string {
  const slug = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/&/g, " et ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${slug || "votre-site"}.ma`;
}

/** Long names are set smaller: 1 for a short name, down to 0.4. */
export function fit(name: string): number {
  const longest = Math.max(...name.split(/[\s-]+/).map((w) => w.length));
  return Math.round(Math.min(1, Math.max(0.4, 8.5 / Math.max(longest, name.length * 0.52))) * 100) / 100;
}

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/** `amount` of the second colour in the first. */
export const blend = (a: string, b: string, amount: number) => {
  const y = channels(b);
  return `#${channels(a).map((x, i) => Math.round(x + (y[i] - x) * amount).toString(16).padStart(2, "0")).join("")}`;
};

/** How strongly white text stands out on a colour: 4.5 is the minimum to be read. */
export function contrastWithWhite(hex: string): number {
  const [r, g, b] = channels(hex).map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
}
/** The visitor's own colour, made darker until white text can be read on it. */
export function readable(hex: string): `#${string}` {
  let color = hex.toLowerCase();
  for (let i = 0; i < 20 && contrastWithWhite(color) < 4.6; i++) color = blend(color, "#000000", 0.08);
  return color as `#${string}`;
}

/** The colour a logo is remembered by: the most present one that is neither white, black nor grey. */
export function mainColor(pixels: ArrayLike<number>): string | null {
  const groups = new Map<number, { weight: number; sum: [number, number, number]; count: number }>();
  for (let i = 0; i < pixels.length; i += 4) {
    const [r, g, b, a] = [pixels[i], pixels[i + 1], pixels[i + 2], pixels[i + 3]];
    const high = Math.max(r, g, b);
    const span = high - Math.min(r, g, b);
    if (a < 128 || high < 40 || span / high < 0.25) continue;
    const hue = (high === r ? (g - b) / span + 6 : high === g ? (b - r) / span + 2 : (r - g) / span + 4) % 6;
    const key = Math.round(hue * 3) % 18;
    const group = groups.get(key) ?? { weight: 0, sum: [0, 0, 0], count: 0 };
    group.weight += span / high;
    group.sum = [group.sum[0] + r, group.sum[1] + g, group.sum[2] + b];
    group.count++;
    groups.set(key, group);
  }
  const best = [...groups.values()].sort((x, y) => y.weight - x.weight)[0];
  // a few coloured pixels at the edge of a black logo are not its colour
  if (!best || best.count < pixels.length / 4 / 100) return null;
  return `#${best.sum.map((v) => Math.round(v / best.count).toString(16).padStart(2, "0")).join("")}`;
}

export const previewSteps = [
  { title: "Vous envoyez l’aperçu", text: "Le nom, le métier et la couleur que vous avez choisis arrivent avec votre demande. Rien à réexpliquer." },
  { title: "Nous en parlons", text: "Vos textes, vos photos, ce que le site doit faire pour vous. Vous recevez un devis clair, sans engagement." },
  { title: "Nous le créons", text: "Le design est fait pour vous, à partir de vos contenus. Vous validez chaque étape clé." },
  { title: "Il est en ligne", text: "Dernières vérifications, mise en ligne et prise en main ensemble." },
];

export const previewFaq = [
  { q: "L’aperçu est-il vraiment gratuit ?", a: "Oui. Il s’affiche tout de suite, sans inscription et sans laisser votre numéro." },
  { q: "Mon site sera-t-il exactement comme l’aperçu ?", a: "Non, l’aperçu donne une direction. Votre site est ensuite dessiné pour vous, avec vos textes, vos photos et votre façon de travailler." },
  { q: "D’où viennent les photos ?", a: "Ce sont des images d’exemple : la plupart ont été créées par ordinateur. Sur votre site, vous montrez vos propres photos." },
  { q: "Que devient mon logo ?", a: "Il reste sur votre appareil. Il sert seulement à afficher l’aperçu : il n’est ni envoyé, ni enregistré, ni ajouté au lien que vous partagez." },
  { q: "La réservation est-elle comprise ?", a: "Le formulaire de contact et le bouton WhatsApp sont inclus dans tous nos sites. Un agenda ou une réservation en ligne dépend de votre activité : nous le précisons dans votre devis." },
  { q: "Je ne trouve pas mon métier. Que faire ?", a: "Choisissez le plus proche pour vous faire une idée, puis dites-nous votre métier dans la demande. Nous créons des sites pour tous les métiers." },
];
