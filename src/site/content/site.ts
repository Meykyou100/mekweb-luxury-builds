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
  instagram: { handle: "@mekweb.agency", url: "https://www.instagram.com/mekweb.agency/" },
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

export type ServiceId =
  | "vitrine"
  | "ecommerce"
  | "sur-mesure"
  | "refonte"
  | "ia"
  | "crm"
  | "maintenance"
  | "seo"
  | "design-marketing";

export type ServiceCategory = "creation" | "dev" | "growth";

export const serviceCategories: Record<ServiceCategory, string> = {
  creation: "Création web",
  dev: "Développement & IA",
  growth: "Visibilité & suivi",
};

export type Service = {
  id: ServiceId;
  index: string;
  category: ServiceCategory;
  title: string;
  short: string;
  description: string;
  includes: string[];
  idealFor: string;
  /** The result the client gets, in one sentence. */
  benefit: string;
  /** Optional scope note shown under the details. */
  note?: string;
  /** Matches the existing quotation system's `projectType` values. */
  projectType: "showcase" | "corporate" | "ecommerce" | "landing" | "redesign" | "webapp" | "other";
};

export const services: Service[] = [
  {
    id: "vitrine",
    index: "01",
    category: "creation",
    title: "Sites vitrines",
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
    idealFor: "Entreprises, cabinets, agences et indépendants.",
    projectType: "showcase",
  },
  {
    id: "ecommerce",
    index: "02",
    category: "creation",
    title: "E-commerce",
    short: "Une boutique en ligne pensée pour vendre, sur mobile comme sur ordinateur.",
    description:
      "Une boutique pensée pour vendre : catalogue lisible, parcours d’achat simple et gestion des commandes accessible.",
    includes: [
      "Catalogue produits et catégories",
      "Pages produits optimisées",
      "Panier et parcours de commande simplifié",
      "Moyens de paiement adaptés à votre marché",
      "Gestion des commandes",
      "Prise en main de la gestion de la boutique",
    ],
    benefit: "Vendre en ligne avec une boutique que vous gérez vous-même.",
    idealFor: "Marques et commerces qui veulent vendre en ligne.",
    projectType: "ecommerce",
  },
  {
    id: "refonte",
    index: "03",
    category: "creation",
    title: "Refonte de sites web",
    short: "Un site daté ou lent ? Nous modernisons son design et ses performances.",
    description:
      "Nous repartons de votre site actuel pour moderniser son image, clarifier son contenu et améliorer ses performances.",
    includes: [
      "Analyse de l’existant",
      "Nouveau design et nouvelle structure",
      "Reprise des contenus utiles",
      "Amélioration de la vitesse et de l’affichage mobile",
      "Redirections pour préserver le référencement",
    ],
    benefit: "Une image moderne, sans perdre ce que votre site a déjà construit.",
    idealFor: "Sites datés, lents ou difficiles à mettre à jour.",
    projectType: "redesign",
  },
  {
    id: "sur-mesure",
    index: "04",
    category: "dev",
    title: "Développement sur mesure",
    short: "Applications web et plateformes conçues autour de votre métier.",
    description:
      "Quand un outil standard ne suffit pas, nous concevons une application web adaptée à votre métier et à vos utilisateurs.",
    includes: [
      "Analyse du besoin et des parcours",
      "Interfaces et tableaux de bord",
      "Base de données et authentification",
      "Espaces clients ou administrateurs",
      "Connexion à vos outils existants",
    ],
    benefit: "Un outil qui s’adapte à votre façon de travailler, pas l’inverse.",
    idealFor: "Processus internes, plateformes et outils métier.",
    projectType: "webapp",
  },
  {
    id: "crm",
    index: "05",
    category: "dev",
    title: "CRM et gestion digitale",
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
  {
    id: "ia",
    index: "06",
    category: "dev",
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
    id: "seo",
    index: "07",
    category: "growth",
    title: "SEO et performance",
    short: "Être trouvé sur Google et offrir un site rapide à vos visiteurs.",
    description:
      "Nous améliorons la visibilité de votre site sur Google et sa vitesse de chargement, deux leviers directs pour vos conversions.",
    includes: [
      "Audit technique et contenu",
      "Optimisation de la vitesse",
      "Structure, balises et données structurées",
      "Conseils pour votre fiche Google Business Profile",
      "Recommandations éditoriales",
    ],
    benefit: "Plus de visites qualifiées depuis Google, sans dépendre de la publicité.",
    idealFor: "Sites qui existent mais qui ne génèrent pas assez de visites.",
    projectType: "other",
  },
  {
    id: "design-marketing",
    index: "08",
    category: "growth",
    title: "Design & marketing digital",
    short: "Des publications Instagram professionnelles, cohérentes avec votre marque.",
    description:
      "Nous concevons les publications de votre page Instagram : des posts et des carrousels soignés, fidèles à votre identité, accompagnés de leurs textes.",
    includes: [
      "Ligne graphique des publications, adaptée à votre marque",
      "Design de posts et de carrousels",
      "Rédaction des légendes et choix des hashtags",
      "Calendrier de publication",
      "Fichiers prêts à publier",
    ],
    benefit: "Une page Instagram professionnelle qui reflète la qualité de votre travail.",
    idealFor: "Marques et entreprises qui veulent une page Instagram soignée.",
    note: "Ce service concerne les publications Instagram (posts et carrousels). Les stories, les reels et la gestion de publicités ne sont pas inclus.",
    projectType: "other",
  },
  {
    id: "maintenance",
    index: "09",
    category: "growth",
    title: "Maintenance et support",
    short: "Un site toujours à jour, sécurisé et rapide, avec un interlocuteur dédié.",
    description:
      "Votre site reste à jour, sécurisé et rapide. Vous avez un interlocuteur quand vous avez besoin d’un changement.",
    includes: ["Mises à jour techniques", "Sauvegardes et surveillance", "Petites évolutions de contenu", "Support réactif"],
    benefit: "Vous vous occupez de votre activité, nous nous occupons de votre site.",
    idealFor: "Sites en production qui doivent rester fiables.",
    projectType: "other",
  },
];

export const process = [
  { step: "01", title: "Échange", text: "Vous nous décrivez votre activité, vos objectifs et vos contraintes." },
  { step: "02", title: "Devis clair", text: "Nous vous envoyons une proposition détaillée, sans surprise." },
  { step: "03", title: "Conception", text: "Design, développement et validations à chaque étape clé." },
  { step: "04", title: "Mise en ligne", text: "Lancement, vérifications finales et accompagnement après livraison." },
];

/**
 * Prices supplied by MekWeb: website packages range from 2 300 DH to 5 000 DH (Premium includes hosting + domain).
 * Pack contents are a proposal — validate them before going live.
 */
export const pricing = {
  currencyNote: "Prix en dirhams marocains (DH). Pour les clients à l’international, le devis est établi dans la devise convenue ensemble.",
  packs: [
    {
      id: "essentiel",
      name: "Essentiel",
      price: "2 300 DH",
      prefix: "à partir de",
      summary: "Un site vitrine professionnel pour être présent en ligne rapidement.",
      features: ["Site vitrine sur mesure", "Responsive mobile", "Formulaire de contact et WhatsApp", "Bases SEO", "Mise en ligne"],
      /** Value sent to the existing quotation system (`packageId`). */
      packageId: "essential",
      projectType: "showcase",
      highlight: false,
    },
    {
      id: "premium",
      name: "Premium",
      price: "5 000 DH",
      prefix: "",
      summary: "Un site plus complet, plus de pages et des fonctionnalités avancées.",
      features: ["Tout le pack Essentiel", "Hébergement inclus", "Nom de domaine inclus", "Plus de pages et de sections", "Animations et design avancé", "SEO et performance optimisés", "Fonctionnalités selon votre besoin"],
      packageId: "business",
      projectType: "corporate",
      highlight: true,
    },
    {
      id: "sur-mesure",
      name: "Sur mesure",
      price: "Sur devis",
      prefix: "",
      summary: "E-commerce, applications web, CRM et automatisation IA.",
      features: ["Analyse détaillée du besoin", "Architecture adaptée", "Intégrations et automatisations", "Accompagnement dédié"],
      packageId: "",
      projectType: "webapp",
      highlight: false,
    },
  ],
  faq: [
    { q: "Comment est calculé le prix final ?", a: "Le prix dépend du nombre de pages, des fonctionnalités et des contenus à produire. Après un premier échange, nous vous envoyons un devis détaillé." },
    { q: "Travaillez-vous avec des clients hors du Maroc ?", a: "Oui. Basés au Maroc, nous travaillons à distance avec des clients partout dans le monde. Le devis peut être établi dans votre devise." },
    { q: "La maintenance est-elle incluse ?", a: "La maintenance est proposée séparément, selon vos besoins. Nous la précisons dans le devis." },
    { q: "Que dois-je préparer avant de demander un devis ?", a: "Une idée de vos objectifs, de vos pages et de vos contenus suffit. Nous vous aidons à préciser le reste." },
  ],
};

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

export type CaseStudy = {
  slug: string;
  title: string;
  kind: "Réalisation interne" | "Projet client";
  year: string;
  summary: string;
  challenge: string;
  solution: string[];
  stack: string[];
  visual: "platform" | "site";
  /** Real screenshots (desktop + phone) shown in device frames. Only of work we own or are allowed to show. */
  shots?: { desktop: string; mobile: string };
};

/**
 * Only real work. Client projects are added here once they are published with
 * the client's permission. The two entries below are MekWeb's own products.
 */
export const caseStudies: CaseStudy[] = [
  {
    slug: "plateforme-mekweb",
    title: "Plateforme MekWeb — CRM et devis",
    kind: "Réalisation interne",
    year: "2026",
    summary: "Notre propre plateforme de gestion : demandes de projet, clients, devis et documents PDF.",
    challenge:
      "Centraliser les demandes reçues depuis le site, les transformer en devis et suivre chaque client sans multiplier les outils.",
    solution: [
      "Formulaire de demande de projet structuré, protégé contre le spam",
      "Espace d’administration sécurisé avec authentification",
      "Création de devis versionnés et génération de PDF",
      "Notifications par e-mail et base de données Supabase",
    ],
    stack: ["React", "TypeScript", "Supabase", "PDF", "E-mail transactionnel"],
    visual: "platform",
  },
  {
    slug: "site-mekweb-v2",
    title: "MekWeb Agency — site V2",
    kind: "Réalisation interne",
    year: "2026",
    summary: "Le site que vous visitez : expérience 3D temps réel, navigation simple et demande de devis intégrée.",
    challenge:
      "Montrer notre savoir-faire créatif et technique sans sacrifier la lisibilité, la vitesse ni l’accessibilité.",
    solution: [
      "Scène 3D originale, entièrement générée en code",
      "Animations au défilement fluides et désactivées si l’utilisateur le souhaite",
      "Version allégée automatique pour les appareils moins puissants",
      "Formulaire de devis compatible avec notre plateforme existante",
    ],
    stack: ["React", "Three.js", "React Three Fiber", "GLSL", "GSAP", "Lenis"],
    visual: "site",
    shots: { desktop: "/work/site-v2-desktop.webp", mobile: "/work/site-v2-mobile.webp" },
  },
];

export const values = [
  { title: "Clarté", text: "Des devis lisibles, des étapes claires et un interlocuteur unique." },
  { title: "Exigence", text: "Un design soigné, un code propre et des sites rapides." },
  { title: "Proximité", text: "Une communication directe, en français, par WhatsApp, e-mail ou visio." },
  { title: "Durabilité", text: "Des solutions maintenables, pensées pour évoluer avec votre activité." },
];

/* ------------------------------------------------------------------ */
/* Conversion content (homepage). Every line is backed by a fact above: */
/* prices, pack contents, process and values. Nothing invented.        */
/* ------------------------------------------------------------------ */

/** Short trust points under the hero CTAs and in the proof bar. */
export const proofPoints = [
  { title: "Tarifs affichés", text: "Sites vitrines dès 2 300 DH" },
  { title: "Hébergement et domaine", text: "Inclus dans le pack Premium" },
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
    text: "Nous vous formons à la prise en main et restons disponibles. La maintenance peut être assurée selon vos besoins.",
  },
];

/** Business outcome used as the headline of each service category on the homepage. */
export const categoryOutcomes: Record<ServiceCategory, { title: string; text: string }> = {
  creation: { title: "Être trouvé et choisi", text: "Un site ou une boutique qui inspire confiance et transforme vos visiteurs en clients." },
  dev: { title: "Gagner du temps chaque semaine", text: "Des outils sur mesure et des automatisations qui prennent en charge le travail répétitif." },
  growth: { title: "Rester visible et fiable", text: "Plus de visibilité sur Google et Instagram, et un site toujours à jour." },
};

/**
 * Testimonials and client logos. EMPTY ON PURPOSE: add only real quotes and logos,
 * with the client's permission. While a list is empty, its section is not displayed.
 *   testimonials: { quote, name, role, company, url? }
 *   clientLogos:  { name, src (file in /public/clients/), url? }
 */
export const testimonials: { quote: string; name: string; role: string; company: string; url?: string }[] = [];
export const clientLogos: { name: string; src: string; url?: string }[] = [];

/* ------------------------------------------------------------------ */
/* SEO content (homepage). Facts only, taken from the content above.  */
/* ------------------------------------------------------------------ */

export const localSeo = {
  title: "Agence web à Rabat, au service de tout le Maroc",
  paragraphs: [
    "MekWeb Agency est une agence web basée à Rabat. Nous créons des sites internet professionnels, des boutiques e-commerce et des applications web sur mesure pour les entreprises, les commerces et les indépendants.",
    "Que votre entreprise soit à Rabat, Salé, Témara, Casablanca, Kénitra, Marrakech, Tanger, Fès, Agadir ou ailleurs au Maroc comme à l’international, nous pouvons vous accompagner à distance, par WhatsApp, e-mail ou visioconférence.",
  ],
  keywords: ["Création de site web au Maroc", "Agence web Rabat", "Site vitrine", "Site e-commerce", "Développement sur mesure", "Référencement SEO", "Automatisation IA", "CRM sur mesure"],
};

export const homeFaq = [
  {
    q: "Combien coûte la création d’un site web au Maroc ?",
    a: "Chez MekWeb Agency, un site vitrine professionnel commence à 2 300 DH avec le pack Essentiel. Le pack Premium, à 5 000 DH, inclut l’hébergement et le nom de domaine. Les boutiques e-commerce, applications web, CRM et projets d’automatisation IA sont sur devis.",
  },
  {
    q: "Où est située votre agence web ?",
    a: "Notre agence est basée à Rabat, au Maroc. Nous travaillons avec des clients dans tout le Maroc et à l’international, à distance.",
  },
  {
    q: "L’hébergement et le nom de domaine sont-ils inclus ?",
    a: "Oui, l’hébergement et le nom de domaine sont inclus dans le pack Premium. Pour les autres offres, nous les précisons dans le devis.",
  },
  {
    q: "Mon site sera-t-il visible sur Google ?",
    a: "Chaque site est livré avec les bases du référencement naturel (SEO) : structure, balises, vitesse et compatibilité mobile. Nous proposons aussi un service SEO et performance pour améliorer durablement votre visibilité.",
  },
  {
    q: "Créez-vous des boutiques en ligne ?",
    a: "Oui. Nous créons des sites e-commerce avec catalogue produits, panier, parcours de commande et intégration des moyens de paiement adaptés à votre marché.",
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
    a: "Nous effectuons les vérifications finales et vous accompagnons après la livraison. Si vous le souhaitez, la maintenance (mises à jour, sauvegardes, petites évolutions) est proposée séparément.",
  },
];
