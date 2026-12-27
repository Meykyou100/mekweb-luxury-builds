/**
 * Quote requests: the questions, the checks and the summary. They are saved online when
 * the database is connected (see requests.ts), otherwise sent on WhatsApp / by e-mail.
 */
import { previewMessage, type Preview } from "../content/apercu";
import { business, pricing, startingPrice, type ServiceId } from "../content/site";
import type { OnlineRequest } from "./requests";

/** First question. `ask` is the one follow-up question that suits this need. */
export const needs = [
  { id: "site", label: "Un site internet", service: "Site internet", hint: "Vitrine ou entreprise", ask: "Que doit faire votre site ?", options: ["Présenter mon activité", "Recevoir des demandes", "Montrer mes réalisations", "Prendre des rendez-vous", "Être trouvé sur Google"] },
  { id: "boutique", label: "Une boutique en ligne", service: "Boutique en ligne", hint: "Vendre et encaisser en ligne", ask: "Que doit permettre votre boutique ?", options: ["Paiement par carte", "Paiement à la livraison", "Commandes sur WhatsApp", "Gestion du stock", "Codes promo"] },
  { id: "refonte", label: "Refaire mon site", service: "Refonte de site", hint: "Plus moderne, plus rapide", ask: "Qu’est-ce qui ne va pas aujourd’hui ?", options: ["Design dépassé", "Site trop lent", "Mal affiché sur téléphone", "Peu de demandes", "Difficile à modifier"] },
  { id: "application", label: "Une application ou un CRM", service: "Application ou CRM", hint: "Sur mesure pour votre équipe", ask: "Que doit-elle gérer ?", options: ["Clients et prospects", "Devis et factures", "Rendez-vous", "Stock", "Équipe"] },
  { id: "ia", label: "Automatiser avec l’IA", service: "Automatisation IA", hint: "Gagner du temps chaque jour", ask: "Quelle tâche vous prend du temps ?", options: ["Répondre aux messages", "Relancer les clients", "Traiter des documents", "Écrire des contenus", "Faire des rapports"] },
  { id: "seo", label: "Être visible sur Google", service: "SEO", hint: "Attirer plus de visiteurs", ask: "Que voulez-vous améliorer ?", options: ["Ma position sur Google", "La vitesse du site", "Les textes du site", "Je ne sais pas, regardez"] },
  { id: "instagram", label: "Animer mon Instagram", service: "Publications Instagram", hint: "Des publications soignées", ask: "De quoi avez-vous besoin ?", options: ["Des publications régulières", "Des carrousels", "Les textes des publications", "Une image plus cohérente"] },
  { id: "maintenance", label: "Entretenir mon site", service: "Maintenance", hint: "Mises à jour et support", ask: "Que devons-nous prendre en charge ?", options: ["Mises à jour", "Sauvegardes", "Surveillance", "Support"] },
  { id: "inconnu", label: "Je ne sais pas encore", service: "À définir ensemble", hint: "On en parle ensemble", ask: "Qu’aimeriez-vous obtenir ?", options: ["Être plus visible", "Recevoir plus de demandes", "Vendre en ligne", "Gagner du temps", "Une meilleure image"] },
] as const;
export type Need = (typeof needs)[number];
export type NeedId = Need["id"];

export const delays = ["Dès que possible", "Dans le mois", "D’ici 3 mois", "Pas pressé"];
export const replies = [
  { id: "whatsapp", label: "WhatsApp" },
  { id: "email", label: "E-mail" },
  { id: "telephone", label: "Téléphone" },
] as const;

export type Quote = {
  need: NeedId | "";
  /** One of the three website offers; "" = to be decided. */
  offer: string;
  goals: string[];
  /** Other services wanted at the same time. */
  also: NeedId[];
  /** Address of the current website. */
  site: string;
  delay: string;
  message: string;
  name: string;
  company: string;
  phone: string;
  email: string;
  reply: (typeof replies)[number]["id"];
  consent: boolean;
};
export const emptyQuote: Quote = { need: "", offer: "", goals: [], also: [], site: "", delay: "", message: "", name: "", company: "", phone: "", email: "", reply: "whatsapp", consent: false };

export const needOf = (q: Quote): Need | undefined => needs.find((n) => n.id === q.need);
export const offerOf = (q: Quote) => (q.need === "site" ? pricing.websites.find((o) => o.id === q.offer) : undefined);
export const asksSite = (q: Quote) => ["refonte", "seo", "maintenance"].includes(q.need);
/** The price of the chosen offer. Only the three websites have a price: everything else is quoted. */
export const priceOf = (q: Quote) => offerOf(q)?.price ?? (q.need === "site" ? startingPrice : q.need && "Sur devis");

const NEED_OF_SERVICE: Record<ServiceId, NeedId> = {
  vitrine: "site", ecommerce: "boutique", refonte: "refonte", "sur-mesure": "application", crm: "application", ia: "ia", seo: "seo", "design-marketing": "instagram", maintenance: "maintenance",
};
const NEED_OF_TYPE: Record<string, NeedId> = { showcase: "site", corporate: "site", landing: "site", ecommerce: "boutique", redesign: "refonte", webapp: "application" };
const OFFER_OF_PACK: Record<string, string> = { essential: "vitrine", business: "professionnel" };
const own = <T,>(map: Record<string, T>, key: string | null) => (key && Object.keys(map).includes(key) ? map[key] : undefined);
/** Links such as /devis?offre=professionnel or /devis?service=crm arrive with the first answer given. */
export function quoteFromLink(params: URLSearchParams): Quote {
  const id = params.get("offre") ?? own(OFFER_OF_PACK, params.get("pack"));
  const offer = pricing.websites.find((o) => o.id === id);
  if (offer) return { ...emptyQuote, need: "site", offer: offer.id };
  const need = own(NEED_OF_SERVICE, params.get("service")) ?? own(NEED_OF_TYPE, params.get("type"));
  if (!need) return emptyQuote;
  // Only positions in our own lists travel in the link, never text.
  const picked = (n: NeedId, list = "") => {
    const options: readonly string[] = needs.find((x) => x.id === n)!.options;
    return options.filter((_, i) => list.split(".").includes(String(i)));
  };
  const others = (params.get("avec") ?? "").split(",").flatMap((x) => {
    const [id, list] = x.split(":");
    const other = needs.find((n) => n.id === id && n.id !== need && n.id !== "inconnu");
    return other ? [{ other, goals: picked(other.id, list) }] : [];
  });
  return {
    ...emptyQuote,
    need,
    goals: picked(need, params.get("souhaits") ?? ""),
    also: [...new Set(others.map((o) => o.other.id))],
    message: others.filter((o) => o.goals.length).map((o) => `${o.other.service} : ${o.goals.join(", ")}.`).join("\n"),
  };
}

/** Coming from /apercu: the name is already written, and the request says which preview was chosen. */
export const withPreview = (q: Quote, preview?: Preview): Quote => (preview ? { ...q, company: preview.name.trim(), message: previewMessage(preview) } : q);

/** The need behind a service of the catalogue: its question and answers are the ones of the quote. */
export const needOfService = (id: ServiceId): Need => needs.find((n) => n.id === NEED_OF_SERVICE[id])!;
export type Choice = { service: ServiceId; goals: string[] };
/** The quote form, already filled in with what was chosen among the services. The first one leads. */
export function quoteLink([first, ...rest]: Choice[]): string {
  const at = (c: Choice) => needOfService(c.service).options.flatMap((o, i) => (c.goals.includes(o) ? [i] : [])).join(".");
  const main = needOfService(first.service).id;
  // two services can be the same need (application and CRM): their answers go together
  const twin = rest.find((c) => needOfService(c.service).id === main);
  const own = at({ service: first.service, goals: [...first.goals, ...(twin?.goals ?? [])] });
  const seen = new Set<string>([main]);
  const others = rest.flatMap((c) => {
    const id = needOfService(c.service).id;
    if (seen.has(id)) return [];
    seen.add(id);
    const goals = rest.filter((r) => needOfService(r.service).id === id).flatMap((r) => r.goals);
    const list = at({ service: c.service, goals });
    return [list ? `${id}:${list}` : id];
  });
  return `/devis?service=${first.service}${own && `&souhaits=${own}`}${others.length ? `&avec=${others.join(",")}` : ""}`;
}

export type QuoteErrors = Partial<Record<keyof Quote, string>>;
export const QUOTE_STEPS = ["Besoin", "Détails", "Coordonnées"] as const;

/** Checks for one step (the server checks everything again). */
export function validateQuote(q: Quote, step: number): QuoteErrors {
  const e: QuoteErrors = {};
  if (step === 0 && !q.need) e.need = "Choisissez une réponse pour continuer";
  if (step === 1 && asksSite(q) && q.site.trim() && !/^(https?:\/\/)?[^\s./]+(\.[^\s./]+)*\.[a-z]{2,}(\/\S*)?$/i.test(q.site.trim())) e.site = "Vérifiez l’adresse, par exemple : monsite.ma";
  if (step === 2) {
    if (!q.name.trim()) e.name = "Indiquez votre nom";
    const digits = q.phone.replace(/\D/g, "");
    if (!digits && q.reply !== "email") e.phone = "Indiquez le numéro où vous répondre";
    else if (digits && (digits.length < 8 || digits.length > 15)) e.phone = "Ce numéro semble incomplet";
    if (!q.email.trim() && q.reply === "email") e.email = "Indiquez l’adresse où vous répondre";
    else if (q.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(q.email.trim())) e.email = "Vérifiez l’adresse e-mail";
    if (!q.consent) e.consent = "Cochez cette case pour envoyer votre demande";
  }
  return e;
}

/** Drops the answers that no longer match the chosen need. */
export function cleanQuote(q: Quote): Quote {
  const need = needOf(q);
  return {
    ...q,
    offer: offerOf(q)?.id ?? "",
    goals: q.goals.filter((g) => (need?.options as readonly string[] | undefined)?.includes(g)),
    also: q.also.filter((id) => id !== q.need),
    site: asksSite(q) ? q.site.trim() : "",
  };
}

export function summaryLines(input: Quote): [string, string][] {
  const q = cleanQuote(input);
  const need = needOf(q);
  const offer = offerOf(q);
  return (
    [
      ["Besoin", need?.service],
      ["Offre", offer && `${offer.name} (${offer.price})`],
      ["Souhaits", q.goals.join(", ")],
      ["Avec", q.also.map((id) => needs.find((n) => n.id === id)!.service).join(", ")],
      ["Site actuel", q.site],
      ["Délai", q.delay],
      ["Message", q.message],
      ["Nom", q.name],
      ["Entreprise", q.company],
      ["Téléphone", q.phone],
      ["E-mail", q.email],
      ["Réponse par", replies.find((r) => r.id === q.reply)?.label],
    ] as [string, string | undefined][]
  ).flatMap(([k, v]) => (v?.trim() ? [[k, v.trim()] as [string, string]] : []));
}

export const quoteText = (q: Quote) => ["Bonjour MekWeb Agency, voici ma demande de devis :", "", ...summaryLines(q).map(([k, v]) => `• ${k} : ${v}`)].join("\n");
export const quoteWhatsapp = (q: Quote) => `${business.whatsapp}?text=${encodeURIComponent(quoteText(q))}`;
export const quoteMailto = (q: Quote) => `mailto:${business.email}?subject=${encodeURIComponent(`Demande de devis : ${(q.company || q.name).trim()}`)}&body=${encodeURIComponent(quoteText(q))}`;

export const quoteRequest = (q: Quote): OnlineRequest => ({
  kind: "devis",
  name: q.name.trim(),
  phone: q.phone.trim(),
  email: q.email.trim(),
  company: q.company.trim(),
  service: offerOf(q)?.name ?? needOf(q)?.service ?? "",
  message: q.message.trim(),
  details: summaryLines(q),
});
