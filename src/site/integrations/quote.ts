/**
 * Quote requests: the questions, the checks and the summary. They are saved online when
 * the database is connected (see requests.ts), otherwise sent on WhatsApp / by e-mail.
 */
import { business } from "../content/site";
import type { OnlineRequest } from "./requests";

export const projectTypes = [
  { id: "showcase", label: "Site vitrine", description: "Présenter votre activité et faciliter le contact." },
  { id: "corporate", label: "Site corporate", description: "Valoriser votre entreprise, vos équipes et vos expertises." },
  { id: "ecommerce", label: "Boutique e-commerce", description: "Présenter et vendre vos produits en ligne." },
  { id: "landing", label: "Landing page", description: "Une page ciblée pour une offre ou une campagne." },
  { id: "redesign", label: "Refonte de site", description: "Repenser votre site actuel et son expérience." },
  { id: "webapp", label: "Application web / CRM", description: "Un outil adapté à votre métier et vos utilisateurs." },
  { id: "other", label: "Autre (IA, SEO, maintenance…)", description: "Échangeons pour définir la bonne solution." },
] as const;
export type ProjectType = (typeof projectTypes)[number]["id"];

export const features = [
  { id: "contact", label: "Formulaire de contact" },
  { id: "whatsapp", label: "Contact WhatsApp" },
  { id: "booking", label: "Réservation en ligne" },
  { id: "catalogue", label: "Catalogue de produits" },
  { id: "payments", label: "Paiement en ligne" },
  { id: "blog", label: "Blog / actualités" },
  { id: "cms", label: "Modifier moi-même les contenus" },
  { id: "accounts", label: "Comptes clients" },
  { id: "integrations", label: "Connexion à d’autres outils" },
] as const;

/** Same rule as the backend's relevantFeatures(). */
export function relevantFeatures(type: string) {
  return features.filter(
    (f) =>
      !(type === "landing" && ["catalogue", "payments", "accounts", "blog", "cms"].includes(f.id)) &&
      !(type === "showcase" && ["payments", "accounts"].includes(f.id)),
  );
}

export const budgets = [
  { id: "1500-2500", label: "1 500 – 2 500 DH" },
  { id: "2500-5000", label: "2 500 – 5 000 DH" },
  { id: "5000-10000", label: "5 000 – 10 000 DH" },
  { id: "10000+", label: "Plus de 10 000 DH" },
  { id: "unknown", label: "Je ne sais pas encore" },
] as const;
export const pagesOptions = [
  { id: "1", label: "1 page" },
  { id: "2-5", label: "2 à 5 pages" },
  { id: "6-10", label: "6 à 10 pages" },
  { id: "10+", label: "Plus de 10" },
  { id: "unknown", label: "Je ne sais pas" },
] as const;
export const urgencies = [
  { id: "flexible", label: "Flexible" },
  { id: "1month", label: "Sous 1 mois" },
  { id: "3months", label: "Sous 3 mois" },
  { id: "discuss", label: "À discuter" },
] as const;
export const readiness = [
  { id: "ready", label: "Prêt" },
  { id: "partial", label: "En partie" },
  { id: "needed", label: "À créer" },
  { id: "unknown", label: "Je ne sais pas" },
] as const;
export const languages = [
  { id: "fr", label: "Français" },
  { id: "ar", label: "Arabe" },
  { id: "en", label: "Anglais" },
  { id: "other", label: "Autre" },
] as const;
export const contactMethods = [
  { id: "email", label: "E-mail" },
  { id: "phone", label: "Téléphone" },
  { id: "whatsapp", label: "WhatsApp" },
] as const;

/** Exact field set of the backend's `requestFields` (strict schema). */
export type ProjectRequest = {
  projectType: ProjectType | "";
  packageId: "essential" | "business" | "ecommerce" | "";
  businessName: string;
  sector: string;
  existingWebsite: string;
  businessDescription: string;
  objective: string;
  audience: string;
  pages: (typeof pagesOptions)[number]["id"];
  style: string;
  branding: (typeof readiness)[number]["id"];
  content: (typeof readiness)[number]["id"];
  languages: (typeof languages)[number]["id"][];
  features: string[];
  budget: (typeof budgets)[number]["id"];
  launchDate: string;
  urgency: (typeof urgencies)[number]["id"];
  priorities: ("design" | "speed" | "visibility" | "sales" | "ease")[];
  notes: string;
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  contactMethod: (typeof contactMethods)[number]["id"];
  city: string;
  consent: boolean;
};

export const defaultRequest: ProjectRequest = {
  projectType: "",
  packageId: "",
  businessName: "",
  sector: "",
  existingWebsite: "",
  businessDescription: "",
  objective: "",
  audience: "",
  pages: "unknown",
  style: "",
  branding: "unknown",
  content: "unknown",
  languages: ["fr"],
  features: ["contact"],
  budget: "unknown",
  launchDate: "",
  urgency: "discuss",
  priorities: [],
  notes: "",
  fullName: "",
  companyName: "",
  email: "",
  phone: "",
  contactMethod: "email",
  city: "",
  consent: false,
};

export type Errors = Partial<Record<keyof ProjectRequest, string>>;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Quote steps shown to the visitor. */
export const QUOTE_STEPS = ["Votre projet", "Vos coordonnées"] as const;

/** Client-side checks per step (the server re-validates everything). Step 0 = project, step 1 = contact. */
export function validate(r: ProjectRequest, step: number): Errors {
  const e: Errors = {};
  if (step === 0) {
    if (!r.projectType) e.projectType = "Choisissez un type de projet";
    if (!r.objective.trim()) e.objective = "Ce champ est requis";
    if (r.existingWebsite && !/^https?:\/\/\S+\.\S+/i.test(r.existingWebsite)) e.existingWebsite = "Indiquez une URL complète (https://…)";
    if (r.projectType === "redesign" && !r.existingWebsite) e.existingWebsite = "Indiquez le site à refondre";
    if (!r.languages.length) e.languages = "Choisissez au moins une langue";
  }
  if (step === 1) {
    if (!r.businessName.trim()) e.businessName = "Ce champ est requis";
    if (!r.fullName.trim()) e.fullName = "Ce champ est requis";
    if (!EMAIL.test(r.email.trim())) e.email = "Indiquez une adresse e-mail valide";
    const digits = r.phone.replace(/\D/g, "");
    if (r.phone && (digits.length < 8 || digits.length > 15)) e.phone = "Numéro invalide";
    if (r.contactMethod !== "email" && !r.phone) e.phone = "Un numéro est nécessaire pour ce mode de contact";
    if (!r.consent) e.consent = "Veuillez confirmer la prise de connaissance de la politique de confidentialité";
  }
  return e;
}

/** Drops features not relevant to the chosen project type (backend rejects them). */
export function normalise(r: ProjectRequest): ProjectRequest {
  const allowed = relevantFeatures(r.projectType).map((f) => f.id as string);
  return { ...r, features: r.features.filter((f) => allowed.includes(f)) };
}

const label = <T extends { id: string; label: string }>(list: readonly T[], id: string) => list.find((x) => x.id === id)?.label ?? id;

export function summaryLines(r: ProjectRequest): [string, string][] {
  return (
    [
      ["Projet", label(projectTypes, r.projectType)],
      ["Offre", r.packageId === "essential" ? "Site vitrine" : r.packageId === "business" ? "Site professionnel ou d’entreprise" : ""],
      ["Entreprise", r.businessName],
      ["Secteur", r.sector],
      ["Site actuel", r.existingWebsite],
      ["Objectif", r.objective],
      ["Description", r.businessDescription],
      ["Pages", label(pagesOptions, r.pages)],
      ["Langues", r.languages.map((l) => label(languages, l)).join(", ")],
      ["Fonctionnalités", r.features.map((f) => label(features, f)).join(", ")],
      ["Budget", label(budgets, r.budget)],
      ["Délai", label(urgencies, r.urgency)],
      ["Notes", r.notes],
      ["Nom", r.fullName],
      ["E-mail", r.email],
      ["Téléphone", r.phone],
      ["Ville", r.city],
      ["Contact préféré", label(contactMethods, r.contactMethod)],
    ] as [string, string][]
  ).filter(([, v]) => v && v.trim());
}

export function briefText(r: ProjectRequest): string {
  return ["Bonjour MekWeb Agency, voici ma demande de devis :", "", ...summaryLines(r).map(([k, v]) => `• ${k} : ${v}`)].join("\n");
}
export const whatsappHref = (r: ProjectRequest) => `${business.whatsapp}?text=${encodeURIComponent(briefText(r))}`;
export const mailtoHref = (r: ProjectRequest) =>
  `mailto:${business.email}?subject=${encodeURIComponent(`Demande de devis — ${r.businessName || r.fullName}`)}&body=${encodeURIComponent(briefText(r))}`;

/* ------------------------------------------------------------------ */
/* Online submission (api/requests.ts)                                */
/* ------------------------------------------------------------------ */

export function quoteRequest(input: ProjectRequest): OnlineRequest {
  const r = normalise(input);
  return {
    kind: "devis",
    name: r.fullName.trim(),
    phone: r.phone.trim(),
    email: r.email.trim(),
    company: r.businessName.trim(),
    service: label(projectTypes, r.projectType),
    message: r.objective.trim(),
    details: summaryLines(r),
  };
}
