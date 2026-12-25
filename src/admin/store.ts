/** What the admin reads and writes. The database itself refuses anyone who is not an admin (supabase/schema.sql). */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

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

export interface Store {
  demo?: boolean;
  /** The signed-in admin's e-mail, or null. */
  session(): Promise<string | null>;
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
  requests(): Promise<Request[]>;
  updateRequest(id: string, patch: Partial<Pick<Request, "status" | "notes">>): Promise<void>;
  deleteRequest(id: string): Promise<void>;
  quotes(): Promise<Quote[]>;
  saveQuote(q: Quote): Promise<Quote>;
  deleteQuote(id: string): Promise<void>;
}

const REQUEST = "id,created_at,reference,kind,status,name,phone,email,company,service,message,meeting_type,meeting_date,meeting_moment,details,notes";
const QUOTE = "id,number,request_id,client_name,client_contact,currency,lines,note,issued_on,valid_until";

function supabaseStore(db: SupabaseClient): Store {
  const check = <T>({ data, error }: { data: T; error: { message: string } | null }) => {
    if (error) throw new Error(error.message);
    return data;
  };
  const isAdmin = async () => check(await db.rpc("is_site_admin")) === true;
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
    requests: async () => check(await db.from("site_requests").select(REQUEST).order("created_at", { ascending: false }).limit(1000)) as unknown as Request[],
    updateRequest: async (id, patch) => void check(await db.from("site_requests").update(patch).eq("id", id).select("id").single()),
    deleteRequest: async (id) => void check(await db.from("site_requests").delete().eq("id", id)),
    quotes: async () => check(await db.from("site_quotes").select(QUOTE).order("created_at", { ascending: false }).limit(1000)) as unknown as Quote[],
    async saveQuote({ id, number: _number, ...values }) {
      const query = id ? db.from("site_quotes").update(values).eq("id", id) : db.from("site_quotes").insert(values);
      return check(await query.select(QUOTE).single()) as unknown as Quote;
    },
    deleteQuote: async (id) => void check(await db.from("site_quotes").delete().eq("id", id)),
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
