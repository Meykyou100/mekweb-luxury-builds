/**
 * Quote requests: the questions, the checks and the summary. They are saved online when
 * the database is connected (see requests.ts), otherwise sent on WhatsApp / by e-mail.
 */
import { business, pricing, startingPrice, type ServiceId } from "../content/site";
import type { OnlineRequest } from "./requests";

/** First question. `ask` is the one follow-up question that suits this need. */
export const needs = [
  { id: "site", label: "Un site internet", service: "Site internet", price: startingPrice("vitrine"), ask: "Que doit faire votre site ?", options: ["Présenter mon activité", "Recevoir des demandes", "Montrer mes réalisations", "Prendre des rendez-vous", "Être trouvé sur Google"] },
  { id: "boutique", label: "Une boutique en ligne", service: "Boutique en ligne", price: startingPrice("ecommerce"), ask: "Que doit permettre votre boutique ?", options: ["Paiement par carte", "Paiement à la livraison", "Commandes sur WhatsApp", "Gestion du stock", "Codes promo"] },
  { id: "refonte", label: "Refaire mon site", service: "Refonte de site", price: startingPrice("refonte"), ask: "Qu’est-ce qui ne va pas aujourd’hui ?", options: ["Design dépassé", "Site trop lent", "Mal affiché sur téléphone", "Peu de demandes", "Difficile à modifier"] },
  { id: "application", label: "Une application ou un CRM", service: "Application ou CRM", price: startingPrice("crm"), ask: "Que doit-elle gérer ?", options: ["Clients et prospects", "Devis et factures", "Rendez-vous", "Stock", "Équipe"] },
  { id: "ia", label: "Automatiser avec l’IA", service: "Automatisation IA", price: startingPrice("ia"), ask: "Quelle tâche vous prend du temps ?", options: ["Répondre aux messages", "Relancer les clients", "Traiter des documents", "Écrire des contenus", "Faire des rapports"] },
  { id: "seo", label: "Être visible sur Google", service: "SEO", price: startingPrice("seo"), ask: "Que voulez-vous améliorer ?", options: ["Ma position sur Google", "La vitesse du site", "Les textes du site", "Je ne sais pas, regardez"] },
  { id: "instagram", label: "Animer mon Instagram", service: "Publications Instagram", price: startingPrice("design-marketing"), ask: "De quoi avez-vous besoin ?", options: ["Des publications régulières", "Des carrousels", "Les textes des publications", "Une image plus cohérente"] },
  { id: "maintenance", label: "Entretenir mon site", service: "Maintenance", price: startingPrice("maintenance"), ask: "Que devons-nous prendre en charge ?", options: ["Mises à jour", "Sauvegardes", "Surveillance", "Support"] },
  { id: "inconnu", label: "Je ne sais pas encore", service: "À définir ensemble", price: "Sur devis", ask: "Qu’aimeriez-vous obtenir ?", options: ["Être plus visible", "Recevoir plus de demandes", "Vendre en ligne", "Gagner du temps", "Une meilleure image"] },
] as const;
export type Need = (typeof needs)[number];
export type NeedId = Need["id"];

/** `max` hides the ranges that end below the starting price of what was chosen. */
const allBudgets = [
  { id: "1500-2500", label: "1 500 à 2 500 DH", max: 2500 },
  { id: "2500-5000", label: "2 500 à 5 000 DH", max: 5000 },
  { id: "5000-10000", label: "5 000 à 10 000 DH", max: 10000 },
  { id: "10000+", label: "Plus de 10 000 DH", max: Infinity },
  { id: "inconnu", label: "Je ne sais pas", max: Infinity },
];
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
  /** Address of the current website. */
  site: string;
  budget: string;
  delay: string;
  message: string;
  name: string;
  company: string;
  phone: string;
  email: string;
  reply: (typeof replies)[number]["id"];
  consent: boolean;
};
export const emptyQuote: Quote = { need: "", offer: "", goals: [], site: "", budget: "", delay: "", message: "", name: "", company: "", phone: "", email: "", reply: "whatsapp", consent: false };

export const needOf = (q: Quote): Need | undefined => needs.find((n) => n.id === q.need);
export const offerOf = (q: Quote) => (q.need === "site" ? pricing.websites.find((o) => o.id === q.offer) : undefined);
export const asksSite = (q: Quote) => ["refonte", "seo", "maintenance"].includes(q.need);
/** No budget question when the price is already known: an offer, or a monthly service. */
export function budgetsFor(q: Quote) {
  const need = needOf(q);
  if (!need || offerOf(q) || ["seo", "instagram", "maintenance"].includes(need.id)) return [];
  return allBudgets.filter((b) => b.max > (Number(need.price.replace(/\D/g, "")) || 0));
}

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
  return { ...emptyQuote, need: own(NEED_OF_SERVICE, params.get("service")) ?? own(NEED_OF_TYPE, params.get("type")) ?? "" };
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
    site: asksSite(q) ? q.site.trim() : "",
    budget: budgetsFor(q).some((b) => b.id === q.budget) ? q.budget : "",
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
      ["Site actuel", q.site],
      ["Budget", allBudgets.find((b) => b.id === q.budget)?.label],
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
