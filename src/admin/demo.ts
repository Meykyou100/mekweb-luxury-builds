/** Invented data to try the admin on this computer. Never part of the published site. */
import { addDays, toIso } from "@site/integrations/booking";
import type { Activity, Post, Project, Quote, Request, Review, Settings, Store } from "./store";

const now = new Date();
const ago = (hours: number) => new Date(now.getTime() - hours * 3_600_000).toISOString();
/** The next weekday, at least `n` days from now. */
const soon = (n: number) => {
  let d = addDays(now, n);
  while (d.getDay() === 0 || d.getDay() === 6) d = addDays(d, 1);
  return toIso(d);
};
const base = { company: "", service: "", message: "", email: "", meeting_type: null, meeting_date: null, meeting_moment: null, meeting_time: "", details: [], notes: "" } as const;

const demoRequests: Request[] = [
  { ...base, details: [], id: "1", created_at: ago(0.4), reference: "MW-7C1A90", kind: "rdv", status: "new", name: "Client Démo A", phone: "+212 600 000 001", email: "demo-a@example.com", service: "Sites vitrines", message: "J’ai un salon de coiffure, je veux un site avec les prix et la prise de rendez-vous.", meeting_type: "whatsapp", meeting_date: soon(1), meeting_moment: "matin" },
  {
    ...base, id: "2", created_at: ago(5), reference: "MW-20BE4F", kind: "devis", status: "new", name: "Client Démo B", phone: "0600000002", email: "demo-b@example.com", company: "Menuiserie Démo", service: "Site corporate", message: "Recevoir plus de demandes de devis",
    details: [["Projet", "Site corporate"], ["Entreprise", "Menuiserie Démo"], ["Secteur", "Menuiserie aluminium"], ["Objectif", "Recevoir plus de demandes de devis"], ["Langues", "Français"], ["Budget", "À définir"], ["Délai", "Dès que possible"]],
  },
  { ...base, details: [], id: "3", created_at: ago(30), reference: "MW-B8D312", kind: "rdv", status: "contacted", name: "Client Démo C", phone: "+33 6 00 00 00 03", service: "E-commerce", message: "Boutique de décoration, une centaine de produits.", meeting_type: "visio", meeting_date: soon(3), meeting_moment: "soir", meeting_time: "19:00", notes: "Veut payer en deux fois." },
  { ...base, details: [], id: "4", created_at: ago(100), reference: "MW-5510AA", kind: "devis", status: "quoted", name: "Client Démo D", phone: "+212 600 000 004", email: "demo-d@example.com", company: "Garage Démo", service: "Site vitrine" },
  { ...base, details: [], id: "5", created_at: ago(400), reference: "MW-90F3C7", kind: "rdv", status: "won", name: "Client Démo E", phone: "+212 600 000 005", service: "Refonte de sites web", meeting_type: "telephone", meeting_date: toIso(addDays(now, -12)), meeting_moment: "apres-midi" },
];
const demoQuotes: Quote[] = [
  { id: "q1", number: `${now.getFullYear()}-001`, request_id: "4", client_name: "Garage Démo", client_contact: "Client Démo D\n+212 600 000 004", currency: "DH", lines: [{ label: "Site vitrine", qty: 1, price: 2300 }], note: "", issued_on: toIso(addDays(now, -3)), valid_until: toIso(addDays(now, 27)) },
];

const review = { created_at: ago(200), company: "", reply: "", request_id: null, rating: null, body: "", submitted_at: null } as const;
const demoReviews: Review[] = [
  { ...review, id: "r1", token: "demo-1", status: "pending", source: "lien", name: "Client Démo E", company: "Commerce Démo", rating: 5, body: "Texte inventé pour l’essai. Le site est clair et les clients trouvent tout de suite notre numéro.", submitted_at: ago(3) },
  { ...review, id: "r2", token: "demo-2", status: "published", source: "google", name: "Client Démo F", rating: 4, body: "Texte inventé pour l’essai. Bon suivi du début à la fin.", submitted_at: ago(300) },
  { ...review, id: "r3", token: "demo-3", status: "invited", source: "lien", name: "Client Démo G" },
];
const bodies: Record<string, string> = { p1: "Texte inventé pour l’essai.\n\n## Un titre\n\nUn paragraphe avec **du gras** et [un lien](/contact).\n\n- Premier point\n- Deuxième point" };
const demoPosts: Post[] = [{ id: "p1", updated_at: ago(50), slug: "article-de-demonstration", title: "Article de démonstration", excerpt: "Un article inventé pour essayer l’éditeur.", category: "Conseils", cover: "", cover_alt: "", status: "draft", published_at: null }];
const demoProjects: Project[] = [
  { id: "j1", created_at: ago(200), status: "active", client_name: "Menuiserie Démo", client_contact: "Client Démo B\n0600000002", title: "Site professionnel", url: "", currency: "DH", price: 4000, started_on: toIso(addDays(now, -9)), delivered_on: null, notes: "Attend les photos de l’atelier.", payments: [{ id: "y1", paid_on: toIso(addDays(now, -9)), amount: 2000, method: "virement", note: "Acompte" }], invoices: [] },
  { id: "j2", created_at: ago(900), status: "done", client_name: "Garage Démo", client_contact: "", title: "Site vitrine", url: "https://example.com", currency: "€", price: 900, started_on: toIso(addDays(now, -60)), delivered_on: toIso(addDays(now, -31)), notes: "", payments: [{ id: "y2", paid_on: toIso(addDays(now, -60)), amount: 450, method: "virement", note: "" }, { id: "y3", paid_on: toIso(addDays(now, -31)), amount: 450, method: "especes", note: "Solde" }], invoices: [{ id: "i1", created_at: ago(740), name: "facture-garage-demo.pdf", path: "demo", size: 84000 }] },
];
const demoActivity: Activity[] = [
  { id: 4, created_at: ago(0.2), kind: "whatsapp", page: "/contact" },
  { id: 3, created_at: ago(2), kind: "abandon", page: "/contact" },
  { id: 2, created_at: ago(26), kind: "telephone", page: "/tarifs" },
  { id: 1, created_at: ago(200), kind: "instagram", page: "/" },
];

export function demoStore(): Store {
  const d = structuredClone({ requests: demoRequests, quotes: demoQuotes, reviews: demoReviews, posts: demoPosts, projects: demoProjects, activity: demoActivity, settings: { open_days: [1, 2, 3, 4, 5], closed_dates: [], notify_clicks: true } as Settings });
  let count = 10;
  const patch = <T extends { id: string }>(list: T[], id: string, p: Partial<T>) => void Object.assign(list.find((x) => x.id === id)!, p);
  const drop = <T extends { id: string }>(list: T[], id: string) => void list.splice(list.findIndex((x) => x.id === id), 1);
  return {
    demo: true,
    session: async () => "demo",
    signIn: async () => {},
    signOut: async () => {},
    load: async () => structuredClone(d),
    updateRequest: async (id, p) => patch<Request>(d.requests, id, p),
    async deleteRequest(id) {
      drop(d.requests, id);
      for (const x of [...d.quotes, ...d.reviews]) if (x.request_id === id) x.request_id = null;
    },
    async saveQuote(q) {
      const saved = q.id ? q : { ...q, id: `q${++count}`, number: `${now.getFullYear()}-${String(count).padStart(3, "0")}` };
      if (q.id) patch(d.quotes, q.id, saved);
      else d.quotes.unshift(structuredClone(saved));
      return structuredClone(saved);
    },
    deleteQuote: async (id) => drop(d.quotes, id),
    async addProject(p) {
      d.projects.unshift({ ...p, id: `j${++count}`, created_at: new Date().toISOString(), payments: [], invoices: [] });
      return `j${count}`;
    },
    updateProject: async (id, p) => patch<Project>(d.projects, id, p),
    deleteProject: async (p) => drop(d.projects, p.id),
    addPayment: async (id, p) => void d.projects.find((x) => x.id === id)!.payments.push({ ...p, id: `y${++count}` }),
    deletePayment: async (id) => d.projects.forEach((p) => (p.payments = p.payments.filter((x) => x.id !== id))),
    addInvoice: async (id, file) => void d.projects.find((x) => x.id === id)!.invoices.push({ id: `i${++count}`, created_at: new Date().toISOString(), name: file.name, path: URL.createObjectURL(file), size: file.size }),
    deleteInvoice: async (i) => d.projects.forEach((p) => (p.invoices = p.invoices.filter((x) => x.id !== i.id))),
    invoiceUrl: async (i) => i.path,
    async addReview(r) {
      const saved: Review = { ...review, id: `r${++count}`, token: `demo-${count}`, status: "invited", source: "lien", ...r, created_at: new Date().toISOString() };
      d.reviews.unshift(saved);
      return structuredClone(saved);
    },
    updateReview: async (id, p) => patch(d.reviews, id, p),
    deleteReview: async (id) => drop(d.reviews, id),
    postBody: async (id) => bodies[id] ?? "",
    async savePost({ body, ...p }) {
      const saved = p.id ? p : { ...p, id: `p${++count}` };
      bodies[saved.id] = body;
      if (p.id) patch(d.posts, p.id, saved);
      else d.posts.unshift(structuredClone(saved));
      return structuredClone(saved);
    },
    deletePost: async (id) => drop(d.posts, id),
    upload: async (files) => URL.createObjectURL(files[0].blob),
    removeFiles: async () => {},
    saveSettings: async (p) => void Object.assign(d.settings, p),
    addDevice: async () => {},
    removeDevice: async () => {},
    testNotification: async () => 0,
  };
}
