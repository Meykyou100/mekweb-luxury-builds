/**
 * Editable business content for the whole website.
 * Everything here comes from the information supplied by MekWeb Agency.
 * Rule: never add clients, testimonials, prices or statistics that are not real.
 */

export const business = {
  name: "MekWeb Agency",
  founder: "Younes Mekki",
  sector: "Agence digitale et développement web",
  city: "Rabat",
  country: "Maroc",
  markets: ["Maroc", "International"],
  email: "mekwebagency@gmail.com",
  phones: [
    { label: "WhatsApp officiel", display: "+212 708 465 603", tel: "+212708465603" },
    { label: "Deuxième numéro", display: "+212 762 971 653", tel: "+212762971653" },
  ],
  whatsapp: "https://wa.me/212708465603",
  /** Same number with a first message already written: used by every WhatsApp button. */
  whatsappQuote: "https://wa.me/212708465603?text=Bonjour%2C%20je%20veux%20un%20devis%20pour%20mon%20site",
  instagram: { handle: "@mekwebdev.agency", url: "https://www.instagram.com/mekwebdev.agency/" },
  /**
   * Google Business Profile rating, shown as a badge in the hero. Copy the REAL
   * values from your Google profile (never estimate them) and update them from
   * time to time. While rating or count is 0 the badge is hidden.
   *   url: the link that opens your reviews (Google profile → "Share" or "Get more reviews").
   */
  googleReviews: { rating: 0, count: 0, url: "" },
  /**
   * Legal identifiers for the "Mentions légales" page. Left empty on purpose:
   * fill them with the official values (RC, ICE, IF, legal form, address).
   * Empty fields are simply not displayed.
   */
  legal: {
    legalForm: "",
    registeredAddress: "",
    rc: "",
    ice: "",
    taxId: "",
    host: "",
  },
} as const;

/** What the agency sells: websites, AI and CRM (decided on 2026-12-27; six other services were dropped). */
export type ServiceId = "vitrine" | "ia" | "crm";

export type Service = {
  id: ServiceId;
  index: string;
  title: string;
  short: string;
  description: string;
  includes: string[];
  idealFor: string;
  /** The result the client gets, in one sentence. */
  benefit: string;
  /** Matches the existing quotation system's `projectType` values. */
  projectType: "showcase" | "webapp" | "other";
};

export const services: Service[] = [
  {
    id: "vitrine",
    index: "01",
    title: "Création de sites web",
    short: "Un site professionnel qui présente votre activité et inspire confiance.",
    description:
      "Un site clair, rapide et crédible qui présente votre activité et transforme les visiteurs en demandes de contact.",
    includes: [
      "Design sur mesure aligné sur votre identité",
      "Responsive mobile, tablette et desktop",
      "Pages services, à propos et contact",
      "Formulaire de contact et bouton WhatsApp",
      "Bases SEO et performance",
      "Mise en ligne et prise en main",
    ],
    benefit: "Une présence en ligne professionnelle qui donne envie de vous contacter.",
    idealFor: "Entreprises, commerces, cabinets et indépendants.",
    projectType: "showcase",
  },
  {
    id: "ia",
    index: "02",
    title: "Automatisation IA",
    short: "Assistants et automatisations IA pour gagner du temps chaque jour.",
    description:
      "Nous identifions les tâches répétitives de votre activité et mettons en place des automatisations et des assistants IA adaptés.",
    includes: [
      "Audit des tâches automatisables",
      "Assistants et réponses automatisées",
      "Traitement de documents et de données",
      "Intégration à vos outils",
      "Accompagnement de votre équipe",
    ],
    benefit: "Votre équipe se concentre sur ce qui a vraiment de la valeur.",
    idealFor: "Équipes qui veulent gagner du temps sur les tâches répétitives.",
    projectType: "other",
  },
  {
    id: "crm",
    index: "03",
    title: "CRM sur mesure",
    short: "Clients, prospects et devis centralisés dans un seul outil simple.",
    description:
      "Centralisez vos clients, vos prospects et vos devis dans un outil simple, conçu autour de votre façon de travailler.",
    includes: [
      "Fiches clients et prospects",
      "Suivi des demandes et des devis",
      "Documents PDF générés automatiquement",
      "Vue d’ensemble de votre activité",
      "Accès sécurisé pour votre équipe",
    ],
    benefit: "Moins de papier et de tableurs, plus de visibilité sur votre activité.",
    idealFor: "Entreprises qui gèrent encore leurs clients sur papier ou tableur.",
    projectType: "webapp",
  },
];

export const process = [
  { step: "01", title: "Échange", text: "Vous nous décrivez votre activité, vos objectifs et vos contraintes." },
  { step: "02", title: "Devis clair", text: "Nous vous envoyons une proposition détaillée, sans surprise." },
  { step: "03", title: "Conception", text: "Design, développement et validations à chaque étape clé." },
  { step: "04", title: "Mise en ligne", text: "Lancement, vérifications finales et accompagnement après livraison." },
];

/**
 * Prices set by MekWeb (2026-12-04). One price per service, no "packs".
 * Website offers: what each level includes is a proposal to validate.
 */
export type WebsiteOffer = {
  id: "vitrine" | "professionnel" | "entreprise";
  name: string;
  price: string;
  /** Short positioning line under the name. */
  tagline: string;
  summary: string;
  /** Hosting + domain included. */
  hosting: boolean;
  highlight: boolean;
  /** Values the existing quotation backend accepts. */
  packageId: "essential" | "business";
  projectType: "showcase" | "corporate";
};

/** Everything but the three websites is quoted: no price is shown on the site. */
export type ServiceRate = {
  service: ServiceId;
  detail: string;
};

export const pricing = {
  currencyNote: "Prix en dirhams marocains (DH). Pour les clients à l’international, le devis est établi dans la devise convenue ensemble.",
  websites: [
    {
      id: "vitrine",
      name: "Site vitrine",
      price: "2 300 DH",
      tagline: "Être présent en ligne",
      summary: "Un site professionnel pour présenter votre activité et recevoir des demandes de contact.",
      hosting: false,
      highlight: false,
      packageId: "essential",
      projectType: "showcase",
    },
    {
      id: "professionnel",
      name: "Site professionnel",
      price: "4 000 DH",
      tagline: "Le meilleur équilibre",
      summary: "Un site plus complet, livré clé en main avec son nom de domaine et son hébergement.",
      hosting: true,
      highlight: true,
      packageId: "business",
      projectType: "corporate",
    },
    {
      id: "entreprise",
      name: "Site d’entreprise",
      price: "5 000 DH",
      tagline: "Une image haut de gamme",
      summary: "Un design avancé et des fonctionnalités adaptées à votre activité, domaine et hébergement inclus.",
      hosting: true,
      highlight: false,
      packageId: "business",
      projectType: "corporate",
    },
  ] satisfies WebsiteOffer[],
  /** Comparison table: which website offer includes what (order = websites order). */
  compare: [
    { label: "Design sur mesure, à votre image", in: [true, true, true] },
    { label: "Adapté mobile, tablette et ordinateur", in: [true, true, true] },
    { label: "Formulaire de contact et bouton WhatsApp", in: [true, true, true] },
    { label: "Bases du référencement Google (SEO)", in: [true, true, true] },
    { label: "Mise en ligne et prise en main", in: [true, true, true] },
    { label: "Nom de domaine inclus", in: [false, true, true] },
    { label: "Hébergement inclus", in: [false, true, true] },
    { label: "Plus de pages et de sections", in: [false, true, true] },
    { label: "SEO et performance optimisés", in: [false, true, true] },
    { label: "Animations et design avancé", in: [false, false, true] },
    { label: "Fonctionnalités selon votre besoin", in: [false, false, true] },
  ],
  projects: [
    { service: "ia", detail: "Assistants et automatisations pour gagner du temps." },
    { service: "crm", detail: "Clients, prospects et devis dans un seul outil." },
  ] satisfies ServiceRate[],
  /** Payment flexibility: no fixed deposit, instalments by mutual agreement, always written in the quote. */
  payment: {
    cardNote: "Paiement en plusieurs fois possible",
    title: "Des modalités de paiement flexibles",
    text: "Lancez votre projet avec un acompte et réglez le montant restant selon un échéancier adapté à votre budget et à votre projet.",
    points: ["Acompte personnalisé", "Paiement échelonné possible", "Conditions transparentes définies dans le devis"],
  },
  faq: [
    { q: "Comment est calculé le prix final ?", a: "Les trois offres de site ont un prix fixe. Pour une automatisation IA ou un CRM, le prix dépend de votre besoin : après un premier échange, nous vous envoyons un devis détaillé." },
    { q: "Quelles sont vos modalités de paiement ?", a: "Nous proposons des modalités de paiement flexibles, adaptées à chaque projet. Un acompte est généralement demandé à la validation du devis afin de lancer la réalisation.\n\nLe montant restant peut être réglé en plusieurs échéances ou avant la livraison finale, selon les conditions convenues ensemble.\n\nToutes les modalités de paiement sont clairement définies dans votre devis." },
    { q: "Le nom de domaine et l’hébergement sont-ils inclus ?", a: "Oui, à partir du Site professionnel (4 000 DH) et pour le Site d’entreprise (5 000 DH). Pour le Site vitrine, nous les précisons dans le devis." },
    { q: "Travaillez-vous avec des clients hors du Maroc ?", a: "Oui. Basés au Maroc, nous travaillons à distance avec des clients partout dans le monde. Le devis peut être établi dans votre devise." },
    { q: "Que dois-je préparer avant de demander un devis ?", a: "Une idée de vos objectifs, de vos pages et de vos contenus suffit. Nous vous aidons à préciser le reste." },
  ],
};

/** "dès 2 300 DH": the lowest of the three website prices. */
export const startingPrice = `dès ${pricing.websites[0].price}`;

/** Automation use-cases described as capabilities, not past results. */
export const aiUseCases = [
  { title: "Réponses aux prospects", text: "Un assistant qui répond aux questions fréquentes et qualifie les demandes, 24 h/24." },
  { title: "Traitement des documents", text: "Extraction et classement des informations issues de factures, formulaires ou e-mails." },
  { title: "Relances et suivi", text: "Rappels automatiques des devis, des rendez-vous et des paiements." },
  { title: "Contenus et rapports", text: "Génération assistée de rapports, de fiches produits ou de résumés." },
  { title: "Connexion entre outils", text: "Vos formulaires, votre CRM, vos e-mails et vos tableurs synchronisés sans ressaisie." },
  { title: "Tableaux de bord", text: "Une vue claire de votre activité commerciale, mise à jour automatiquement." },
];

export const aiSteps = [
  { title: "Diagnostic", text: "Nous listons avec vous les tâches répétitives et le temps qu’elles prennent." },
  { title: "Prototype", text: "Nous testons la solution sur un cas réel avant de l’étendre." },
  { title: "Intégration", text: "L’automatisation est connectée à vos outils et documentée." },
  { title: "Suivi", text: "Nous ajustons selon l’usage réel et les retours de votre équipe." },
];

export type Project = {
  slug: string;
  title: string;
  /** "Concept": a demonstration site made by the agency, never presented as a client. */
  kind: "Projet client" | "Plateforme SaaS" | "Concept";
  sector: string;
  location: string;
  year: string;
  summary: string;
  /** What we built, as observed on the live site. */
  highlights: string[];
  /** Live site: the card opens it in a new tab. */
  url: string;
  domain: string;
  /** Full-page capture of the live site, scrolled inside the card. An 800 px copy sits next to it: <name>-800.webp. */
  shot: { src: string; width: number; height: number };
};

/** Live work only. A concept says so in its label, its sector and its summary. */
export const projects: Project[] = [
  {
    slug: "mn-motors",
    title: "MN MOTORS",
    kind: "Projet client",
    sector: "Concessionnaire de véhicules d’occasion",
    location: "Belgique",
    year: "2026",
    summary:
      "Site d’un concessionnaire spécialiste BMW, Mercedes-Benz et toutes marques : stock de véhicules avec recherche, vente et reprise, avis Google et informations légales, en quatre langues.",
    highlights: ["Stock et recherche de véhicules", "Vente et reprise", "Avis Google", "FR · EN · NL · ES"],
    url: "https://www.mynmotors.be/fr",
    domain: "mynmotors.be",
    shot: { src: "/work/mn-motors.webp", width: 1600, height: 10412 },
  },
  {
    slug: "mekloc",
    title: "MekLoc",
    kind: "Plateforme SaaS",
    sector: "Logiciel de gestion pour agences de location de voitures",
    location: "Maroc",
    year: "2026",
    summary:
      "Site et logiciel SaaS pour les agences de location de voitures : réservations et calendrier, flotte, clients, contrats PDF, paiements et cautions, entretiens, rapports et alertes, avec essai gratuit de 7 jours.",
    highlights: ["Logiciel SaaS", "Contrats PDF", "Paiements et cautions", "Tarifs et essai gratuit"],
    url: "https://mekloc.com/",
    domain: "mekloc.com",
    shot: { src: "/work/mekloc.webp", width: 1600, height: 8663 },
  },
  {
    slug: "noire",
    title: "NOIRÉ",
    kind: "Concept",
    sector: "Restaurant gastronomique marocain (fictif)",
    location: "Marrakech",
    year: "2026",
    summary:
      "Démonstration de l’agence pour la restauration : une porte marocaine qui s’ouvre au défilement, une carte où l’on soulève le couvercle du tajine en 3D et une demande de réservation. Le restaurant est imaginaire, le site est bien réel.",
    highlights: ["Carte interactive en 3D", "Réservation (démonstration)", "Animations au défilement", "Site en anglais"],
    url: "https://demo-restaurant-noir.vercel.app/",
    domain: "demo-restaurant-noir.vercel.app",
    shot: { src: "/work/noire.webp", width: 1200, height: 11696 },
  },
];

/* ------------------------------------------------------------------ */
/* Conversion content (homepage). Every line is backed by a fact above: */
/* prices, offer contents and process. Nothing invented.               */
/* ------------------------------------------------------------------ */

/** Short trust points under the hero CTAs and in the proof bar. */
export const proofPoints = [
  { title: "Tarifs affichés", text: "Sites vitrines dès 2\u00a0300\u00a0DH" },
  { title: "Hébergement et domaine", text: "Inclus dès le Site professionnel" },
  { title: "Un seul interlocuteur", text: "Du premier échange à la mise en ligne" },
  { title: "Rabat · Maroc", text: "Clients au Maroc et à l’international" },
];

/** "Pourquoi choisir MekWeb Agency ?" — each reason maps to an existing commitment. */
export const whyUs = [
  {
    title: "Vous parlez à la personne qui construit",
    text: "Fondée à Rabat par Younes Mekki, l’agence vous offre un interlocuteur unique, du premier échange au lancement. Pas d’intermédiaire, pas de message perdu.",
  },
  {
    title: "Des prix clairs avant de commencer",
    text: "Nos tarifs sont affichés. Après un premier échange, vous recevez un devis détaillé : vous savez ce que vous payez et ce qui est livré.",
  },
  {
    title: "Un design pensé pour votre activité",
    text: "Chaque site est conçu sur mesure, aligné sur votre identité et sur ce que vos clients cherchent, pas assemblé à partir d’un modèle générique.",
  },
  {
    title: "Rapide, mobile et prêt pour Google",
    text: "Chaque site est livré responsive, optimisé pour la vitesse et avec les bases du référencement naturel.",
  },
  {
    title: "Vous validez chaque étape",
    text: "Design, développement, mise en ligne : vous voyez l’avancement et vous validez aux étapes clés. Aucune surprise à la livraison.",
  },
  {
    title: "Un accompagnement après le lancement",
    text: "Nous vous formons à la prise en main de votre site et nous restons disponibles après la mise en ligne.",
  },
];

/**
 * Client logos. EMPTY ON PURPOSE: add only real ones, with the client's permission.
 *   { name, src (file in /public/clients/), url? }
 * Reviews are managed in /admin.
 */
export const clientLogos: { name: string; src: string; url?: string }[] = [];

/* ------------------------------------------------------------------ */
/* SEO content (homepage). Facts only, taken from the content above.  */
/* ------------------------------------------------------------------ */

export const localSeo = {
  title: "Agence web à Rabat, au service de tout le Maroc",
  paragraphs: [
    "MekWeb Agency est une agence web basée à Rabat. Nous créons des sites internet professionnels, des automatisations IA et des CRM sur mesure pour les entreprises, les commerces et les indépendants.",
    "Que votre entreprise soit à Rabat, Salé, Témara, Casablanca, Kénitra, Marrakech, Tanger, Fès, Agadir ou ailleurs au Maroc comme à l’international, nous pouvons vous accompagner à distance, par WhatsApp, e-mail ou visioconférence.",
  ],
  keywords: ["Création de site web au Maroc", "Agence web Rabat", "Site vitrine", "Site professionnel", "Automatisation IA", "CRM sur mesure"],
};

export const homeFaq = [
  { q: "Quelles sont vos modalités de paiement ?", a: "Nous proposons des modalités de paiement flexibles, adaptées à chaque projet. Un acompte est généralement demandé à la validation du devis afin de lancer la réalisation.\n\nLe montant restant peut être réglé en plusieurs échéances ou avant la livraison finale, selon les conditions convenues ensemble.\n\nToutes les modalités de paiement sont clairement définies dans votre devis." },
  {
    q: "Combien coûte la création d’un site web au Maroc ?",
    a: "Chez MekWeb Agency, un site vitrine coûte 2 300 DH. Le Site professionnel (4 000 DH) et le Site d’entreprise (5 000 DH) incluent le nom de domaine et l’hébergement. Un CRM ou une automatisation IA se chiffre sur devis, selon votre besoin.",
  },
  {
    q: "Où est située votre agence web ?",
    a: "Notre agence est basée à Rabat, au Maroc. Nous travaillons avec des clients dans tout le Maroc et à l’international, à distance.",
  },
  {
    q: "L’hébergement et le nom de domaine sont-ils inclus ?",
    a: "Oui, ils sont inclus dans le Site professionnel (4 000 DH) et le Site d’entreprise (5 000 DH). Pour le Site vitrine, nous les précisons dans le devis.",
  },
  {
    q: "Mon site sera-t-il visible sur Google ?",
    a: "Chaque site est livré avec les bases du référencement naturel (SEO) : structure, balises, vitesse et compatibilité mobile.",
  },
  {
    q: "Je n’ai pas encore mes textes ni mes photos. Est-ce un problème ?",
    a: "Non. Une idée de vos objectifs et de vos pages suffit pour commencer. Nous vous aidons à structurer vos contenus et à préciser le reste pendant le projet.",
  },
  {
    q: "Pourrai-je modifier mon site moi-même ?",
    a: "Oui. La mise en ligne comprend une prise en main : vous apprenez à mettre à jour vos contenus. Pour les évolutions plus importantes, nous restons disponibles.",
  },
  {
    q: "Combien de temps faut-il pour créer mon site ?",
    a: "Le délai dépend du nombre de pages, des fonctionnalités et de la disponibilité des contenus. Il est indiqué clairement dans votre devis, avant le début du projet.",
  },
  {
    q: "Que se passe-t-il après la mise en ligne ?",
    a: "Nous effectuons les vérifications finales et vous accompagnons après la livraison. Vous savez mettre à jour vos contenus, et nous restons disponibles si votre site doit évoluer.",
  },
];
