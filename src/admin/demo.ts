/** Invented data to try the admin on this computer. Never part of the published site. */
import { addDays, toIso } from "@site/integrations/booking";
import type { Quote, Request, Store } from "./store";

const now = new Date();
const ago = (hours: number) => new Date(now.getTime() - hours * 3_600_000).toISOString();
/** The next weekday, at least `n` days from now. */
const soon = (n: number) => {
  let d = addDays(now, n);
  while (d.getDay() === 0 || d.getDay() === 6) d = addDays(d, 1);
  return toIso(d);
};
const base = { company: "", service: "", message: "", email: "", meeting_type: null, meeting_date: null, meeting_moment: null, details: [], notes: "" } as const;

const demoRequests: Request[] = [
  { ...base, details: [], id: "1", created_at: ago(0.4), reference: "MW-7C1A90", kind: "rdv", status: "new", name: "Client Démo A", phone: "+212 600 000 001", email: "demo-a@example.com", service: "Sites vitrines", message: "J’ai un salon de coiffure, je veux un site avec les prix et la prise de rendez-vous.", meeting_type: "whatsapp", meeting_date: soon(1), meeting_moment: "matin" },
  {
    ...base, id: "2", created_at: ago(5), reference: "MW-20BE4F", kind: "devis", status: "new", name: "Client Démo B", phone: "0600000002", email: "demo-b@example.com", company: "Menuiserie Démo", service: "Site corporate", message: "Recevoir plus de demandes de devis",
    details: [["Projet", "Site corporate"], ["Entreprise", "Menuiserie Démo"], ["Secteur", "Menuiserie aluminium"], ["Objectif", "Recevoir plus de demandes de devis"], ["Langues", "Français"], ["Budget", "À définir"], ["Délai", "Dès que possible"]],
  },
  { ...base, details: [], id: "3", created_at: ago(30), reference: "MW-B8D312", kind: "rdv", status: "contacted", name: "Client Démo C", phone: "+33 6 00 00 00 03", service: "E-commerce", message: "Boutique de décoration, une centaine de produits.", meeting_type: "visio", meeting_date: soon(3), meeting_moment: "soir", notes: "Veut payer en deux fois." },
  { ...base, details: [], id: "4", created_at: ago(100), reference: "MW-5510AA", kind: "devis", status: "quoted", name: "Client Démo D", phone: "+212 600 000 004", email: "demo-d@example.com", company: "Garage Démo", service: "Site vitrine" },
  { ...base, details: [], id: "5", created_at: ago(400), reference: "MW-90F3C7", kind: "rdv", status: "won", name: "Client Démo E", phone: "+212 600 000 005", service: "Refonte de sites web", meeting_type: "telephone", meeting_date: toIso(addDays(now, -12)), meeting_moment: "apres-midi" },
];
const demoQuotes: Quote[] = [
  { id: "q1", number: `${now.getFullYear()}-001`, request_id: "4", client_name: "Garage Démo", client_contact: "Client Démo D\n+212 600 000 004", currency: "DH", lines: [{ label: "Site vitrine", qty: 1, price: 2300 }], note: "", issued_on: toIso(addDays(now, -3)), valid_until: toIso(addDays(now, 27)) },
];

export function demoStore(): Store {
  let requests = structuredClone(demoRequests);
  let quotes = structuredClone(demoQuotes);
  let count = quotes.length;
  const copy = async <T>(v: T) => structuredClone(v);
  return {
    demo: true,
    session: async () => "demo",
    signIn: async () => {},
    signOut: async () => {},
    requests: () => copy(requests),
    updateRequest: async (id, patch) => void (requests = requests.map((r) => (r.id === id ? { ...r, ...patch } : r))),
    deleteRequest: async (id) => {
      requests = requests.filter((r) => r.id !== id);
      quotes = quotes.map((q) => (q.request_id === id ? { ...q, request_id: null } : q));
    },
    quotes: () => copy(quotes),
    async saveQuote(q) {
      const saved = q.id ? q : { ...q, id: `q${++count}`, number: `${now.getFullYear()}-${String(count).padStart(3, "0")}` };
      quotes = q.id ? quotes.map((x) => (x.id === q.id ? saved : x)) : [saved, ...quotes];
      return copy(saved);
    },
    deleteQuote: async (id) => void (quotes = quotes.filter((q) => q.id !== id)),
  };
}
