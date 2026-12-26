/** What the admin reads and writes. The database itself refuses anyone who is not an admin (supabase/schema.sql). */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { ContactKind } from "@site/lib/contactEvents";

export const statuses = [
  { id: "new", label: "Nouvelle" },
  { id: "contacted", label: "Contactée" },
  { id: "quoted", label: "Devis envoyé" },
  { id: "won", label: "Acceptée" },
  { id: "lost", label: "Refusée" },
] as const;
export type Status = (typeof statuses)[number]["id"];

export type Request = {
  id: string;
  created_at: string;
  reference: string;
  kind: "rdv" | "devis";
  status: Status;
  name: string;
  phone: string;
  email: string;
  company: string;
  service: string;
  message: string;
  meeting_type: "telephone" | "whatsapp" | "visio" | null;
  meeting_date: string | null;
  meeting_moment: "matin" | "apres-midi" | "soir" | null;
  meeting_time: string; // "" until agreed, then "15:30"
  details: [string, string][];
  notes: string;
};
export type Line = { label: string; qty: number; price: number };
export type Quote = {
  id: string; // "" until saved
  number: string; // given by the database
  request_id: string | null;
  client_name: string;
  client_contact: string;
  currency: "DH" | "€";
  lines: Line[];
  note: string;
  issued_on: string;
  valid_until: string | null;
};
export type Review = {
  id: string;
  created_at: string;
  token: string;
  /** invited: the link was sent, nothing written yet. pending: waiting for your reading. */
  status: "invited" | "pending" | "published" | "hidden";
  source: "lien" | "google" | "whatsapp" | "email";
  request_id: string | null;
  name: string;
  company: string;
  rating: number | null;
  body: string;
  reply: string;
  submitted_at: string | null;
};
export type Post = {
  id: string; // "" until saved
  updated_at: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  cover: string;
  cover_alt: string;
  status: "draft" | "published";
  published_at: string | null;
};
export const projectStatuses = [
  { id: "active", label: "En cours" },
  { id: "paused", label: "En pause" },
  { id: "done", label: "Livré" },
] as const;
export const methods = [
  { id: "virement", label: "Virement" },
  { id: "especes", label: "Espèces" },
  { id: "carte", label: "Carte" },
  { id: "cheque", label: "Chèque" },
  { id: "autre", label: "Autre" },
] as const;
export type Payment = { id: string; paid_on: string; amount: number; method: (typeof methods)[number]["id"]; note: string };
export type Invoice = { id: string; created_at: string; name: string; path: string; size: number };
export type ProjectInfo = {
  status: (typeof projectStatuses)[number]["id"];
  client_name: string;
  client_contact: string;
  title: string;
  url: string;
  currency: "DH" | "€";
  price: number;
  started_on: string | null;
  delivered_on: string | null;
  notes: string;
};
export type Project = ProjectInfo & { id: string; created_at: string; payments: Payment[]; invoices: Invoice[] };
export type Activity = { id: number; created_at: string; kind: ContactKind; page: string };
export type Settings = { open_days: number[]; closed_dates: string[]; notify_clicks: boolean };
export type Device = { endpoint: string; keys: Record<string, string> };

export type Data = { requests: Request[]; quotes: Quote[]; reviews: Review[]; posts: Post[]; projects: Project[]; activity: Activity[]; settings: Settings };

export interface Store {
  demo?: boolean;
  /** The signed-in admin's e-mail, or null. */
  session(): Promise<string | null>;
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
  /** Everything the screens show, except the text of the articles. */
  load(): Promise<Data>;
  updateRequest(id: string, patch: Partial<Pick<Request, "status" | "notes" | "meeting_date" | "meeting_time">>): Promise<void>;
  deleteRequest(id: string): Promise<void>;
  saveQuote(q: Quote): Promise<Quote>;
  deleteQuote(id: string): Promise<void>;
  addProject(p: ProjectInfo): Promise<string>;
  updateProject(id: string, patch: Partial<ProjectInfo>): Promise<void>;
  /** With its payments and the files of its invoices. */
  deleteProject(p: Project): Promise<void>;
  addPayment(project: string, p: Omit<Payment, "id">): Promise<void>;
  deletePayment(id: string): Promise<void>;
  addInvoice(project: string, file: File): Promise<void>;
  deleteInvoice(i: Invoice): Promise<void>;
  /** A private address that works for one minute. */
  invoiceUrl(i: Invoice): Promise<string>;
  addReview(r: Partial<Review> & { name: string }): Promise<Review>;
  updateReview(id: string, patch: Partial<Review>): Promise<void>;
  deleteReview(id: string): Promise<void>;
  postBody(id: string): Promise<string>;
  /** Throws SLUG_TAKEN when another article has the same address. */
  savePost(p: Post & { body: string }): Promise<Post>;
  deletePost(id: string): Promise<void>;
  /** Puts files online and returns the address of the first one. */
  upload(files: { name: string; blob: Blob }[]): Promise<string>;
  removeFiles(names: string[]): Promise<void>;
  saveSettings(patch: Partial<Settings>): Promise<void>;
  addDevice(d: Device): Promise<void>;
  removeDevice(endpoint: string): Promise<void>;
  /** Sends a notification to every device; returns how many received it. */
  testNotification(): Promise<number>;
}
export const SLUG_TAKEN = "slug taken";

const REQUEST = "id,created_at,reference,kind,status,name,phone,email,company,service,message,meeting_type,meeting_date,meeting_moment,meeting_time,details,notes";
const QUOTE = "id,number,request_id,client_name,client_contact,currency,lines,note,issued_on,valid_until";
const REVIEW = "id,created_at,token,status,source,request_id,name,company,rating,body,reply,submitted_at";
const POST = "id,updated_at,slug,title,excerpt,category,cover,cover_alt,status,published_at";
const PROJECT = "id,created_at,status,client_name,client_contact,title,url,currency,price,started_on,delivered_on,notes,payments:site_payments(id,paid_on,amount,method,note),invoices:site_invoices(id,created_at,name,path,size)";
const BUCKET = "site-media";
const INVOICES = "site-invoices"; // private

function supabaseStore(db: SupabaseClient): Store {
  const check = <T>({ data, error }: { data: T; error: { message: string; code?: string } | null }) => {
    if (error) throw new Error(error.code === "23505" ? SLUG_TAKEN : error.message);
    return data;
  };
  const isAdmin = async () => check(await db.rpc("is_site_admin")) === true;
  const list = async (table: string, columns: string, order = "created_at", limit = 1000) => check(await db.from(table).select(columns).order(order, { ascending: false }).limit(limit)) as unknown;
  const change = async (table: string, id: string, patch: object) => void check(await db.from(table).update(patch).eq("id", id).select("id").single());
  const remove = async (table: string, id: string) => void check(await db.from(table).delete().eq("id", id));
  return {
    async session() {
      const { data } = await db.auth.getSession();
      return data.session && (await isAdmin()) ? (data.session.user.email ?? "admin") : null;
    },
    async signIn(email, password) {
      const { error } = await db.auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.status === 400 ? "E-mail ou mot de passe incorrect." : "Connexion impossible. Vérifiez votre réseau et réessayez.");
      if (!(await isAdmin())) {
        await db.auth.signOut();
        throw new Error("Ce compte n’a pas accès à l’admin.");
      }
    },
    signOut: async () => void (await db.auth.signOut({ scope: "local" })),
    async load() {
      const [requests, quotes, reviews, posts, projects, activity, settings] = await Promise.all([
        list("site_requests", REQUEST),
        list("site_quotes", QUOTE),
        list("site_reviews", REVIEW),
        list("site_posts", POST),
        list("site_projects", PROJECT),
        list("site_events", "id,created_at,kind,page", "created_at", 500),
        db.from("site_settings").select("open_days,closed_dates,notify_clicks").single().then(check),
      ]);
      return { requests, quotes, reviews, posts, projects, activity, settings } as Data;
    },
    updateRequest: (id, patch) => change("site_requests", id, patch),
    deleteRequest: (id) => remove("site_requests", id),
    async saveQuote({ id, number: _number, ...values }) {
      const query = id ? db.from("site_quotes").update(values).eq("id", id) : db.from("site_quotes").insert(values);
      return check(await query.select(QUOTE).single()) as unknown as Quote;
    },
    deleteQuote: (id) => remove("site_quotes", id),
    addProject: async (p) => (check(await db.from("site_projects").insert(p).select("id").single()) as { id: string }).id,
    updateProject: (id, patch) => change("site_projects", id, patch),
    async deleteProject(p) {
      await remove("site_projects", p.id);
      if (p.invoices.length) await db.storage.from(INVOICES).remove(p.invoices.map((i) => i.path));
    },
    addPayment: async (project_id, p) => void check(await db.from("site_payments").insert({ project_id, ...p }).select("id").single()),
    deletePayment: (id) => remove("site_payments", id),
    async addInvoice(project_id, file) {
      const path = `${project_id}/${crypto.randomUUID()}.${file.name.split(".").pop()!.toLowerCase()}`;
      check(await db.storage.from(INVOICES).upload(path, file, { contentType: file.type }));
      const { error } = await db.from("site_invoices").insert({ project_id, name: file.name.slice(-200), path, size: file.size }).select("id").single();
      if (!error) return;
      await db.storage.from(INVOICES).remove([path]); // no file without its line
      throw new Error(error.message);
    },
    async deleteInvoice(i) {
      await remove("site_invoices", i.id);
      await db.storage.from(INVOICES).remove([i.path]);
    },
    invoiceUrl: async (i) => check(await db.storage.from(INVOICES).createSignedUrl(i.path, 60))!.signedUrl,
    addReview: async (r) => check(await db.from("site_reviews").insert(r).select(REVIEW).single()) as unknown as Review,
    updateReview: (id, patch) => change("site_reviews", id, patch),
    deleteReview: (id) => remove("site_reviews", id),
    postBody: async (id) => (check(await db.from("site_posts").select("body").eq("id", id).single()) as { body: string }).body,
    async savePost({ id, ...values }) {
      const query = id ? db.from("site_posts").update(values).eq("id", id) : db.from("site_posts").insert(values);
      return check(await query.select(POST).single()) as unknown as Post;
    },
    deletePost: (id) => remove("site_posts", id),
    async upload(files) {
      await Promise.all(files.map(async ({ name, blob }) => check(await db.storage.from(BUCKET).upload(name, blob, { contentType: blob.type, cacheControl: "31536000" }))));
      return db.storage.from(BUCKET).getPublicUrl(files[0].name).data.publicUrl;
    },
    removeFiles: async (names) => void check(await db.storage.from(BUCKET).remove(names)),
    saveSettings: async (patch) => void check(await db.from("site_settings").update(patch).eq("id", true).select("id").single()),
    addDevice: async (d) => void check(await db.from("site_push").upsert(d, { onConflict: "endpoint" })),
    removeDevice: async (endpoint) => void check(await db.from("site_push").delete().eq("endpoint", endpoint)),
    async testNotification() {
      const { data } = await db.auth.getSession();
      const res = await fetch("/api/push", { method: "POST", headers: { Authorization: `Bearer ${data.session?.access_token}` } });
      if (!res.ok) throw new Error(`push ${res.status}`);
      return ((await res.json()) as { sent: number }).sent;
    },
  };
}

/** null while the database is not connected. The demo (invented data, nothing saved) exists only in local development. */
export async function openStore(): Promise<Store | null> {
  const res = await fetch("/api/requests", { credentials: "same-origin" });
  const { url, key } = (await res.json().catch(() => ({}))) as { url?: string; key?: string };
  if (url && key) return supabaseStore(createClient(url, key));
  if (import.meta.env.DEV) return (await import("./demo")).demoStore();
  return null;
}
