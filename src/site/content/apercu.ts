/**
 * /apercu: the visitor writes the name of their business and sees it on a site made for their trade.
 * The six sites are examples (SitePreview.tsx); no review, figure or price is invented in them.
 */
import { brand } from "@site/config/brand";

export const trades = [
  { id: "restaurant", label: "Restaurant", name: "Votre restaurant", color: "bordeaux" },
  { id: "beaute", label: "Salon de beauté", name: "Votre salon", color: "rose" },
  { id: "medical", label: "Cabinet médical", name: "Votre cabinet", color: "bleu" },
  { id: "artisan", label: "Artisan", name: "Votre entreprise", color: "terre" },
  { id: "interieur", label: "Architecte d’intérieur", name: "Votre studio", color: "vert" },
  { id: "voitures", label: "Vente de voitures", name: "Votre garage", color: "nuit" },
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
] as const;
export type ColorId = (typeof colors)[number]["id"];

export type Preview = { trade: TradeId; name: string; city: string; color: ColorId };
export const NAME_MAX = 40;
export const CITY_MAX = 30;
export const cities = ["Rabat", "Salé", "Témara", "Casablanca", "Kénitra", "Marrakech", "Tanger", "Fès", "Meknès", "Agadir", "Oujda", "Tétouan"];

export const tradeOf = (id: string | null) => trades.find((t) => t.id === id);
export const colorOf = (id: string | null) => colors.find((c) => c.id === id);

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
  return { trade: trade.id, name: plain(params.get("nom"), NAME_MAX), city: plain(params.get("ville"), CITY_MAX), color: colorOf(params.get("couleur"))?.id ?? trade.color };
}

export function previewLink(p: Preview): string {
  const q = new URLSearchParams({ metier: p.trade, couleur: p.color });
  const name = plain(p.name, NAME_MAX);
  const city = plain(p.city, CITY_MAX);
  if (name) q.set("nom", name);
  if (city) q.set("ville", city);
  return `/apercu?${q}`;
}

/** What the quote request says about the preview: the agency opens the same one. */
export const previewMessage = (p: Preview) => {
  const city = plain(p.city, CITY_MAX);
  return `Je veux un site comme mon aperçu : ${tradeOf(p.trade)!.label}, couleur ${colorOf(p.color)!.label.toLowerCase()}${city && `, à ${city}`}.\n${brand.siteUrl}${previewLink(p)}`;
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
