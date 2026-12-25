/**
 * Saves the requests of /contact and /devis, then warns the agency by e-mail.
 *
 * GET  → { enabled } : the forms ask this first and use WhatsApp / e-mail when it is false.
 *        /admin also reads { url, key } here: both are public by design (the publishable
 *        key opens nothing by itself, the database decides who can read).
 * POST → { saved: true, reference }
 *
 * Server variables (Vercel → Settings → Environment Variables), never in the code:
 *   SUPABASE_URL, SUPABASE_SECRET_KEY, SUPABASE_PUBLISHABLE_KEY   required
 *   RESEND_API_KEY, NOTIFY_EMAIL                                 optional, for the e-mail
 */
import { createHash } from "node:crypto";

const MAX_PER_HOUR = 5;
const env = (name: string) => process.env[name]?.trim() ?? "";
const configured = () => Boolean(env("SUPABASE_URL") && env("SUPABASE_SECRET_KEY"));

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const refuse = (message: string, status: number) => json({ saved: false, message }, status);

function database(path: string, init: RequestInit = {}, prefer = "") {
  const key = env("SUPABASE_SECRET_KEY");
  return fetch(`${env("SUPABASE_URL").replace(/\/$/, "")}/rest/v1/${path}`, {
    ...init,
    signal: AbortSignal.timeout(8000),
    headers: {
      apikey: key,
      // the older keys are tokens and must also be sent this way; the newer sb_secret_ ones must not
      ...(key.startsWith("eyJ") ? { Authorization: `Bearer ${key}` } : {}),
      "Content-Type": "application/json",
      ...(prefer ? { Prefer: prefer } : {}),
    },
  });
}
async function rows<T>(res: Response): Promise<T[]> {
  if (!res.ok) throw new Error(`database ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return (await res.json()) as T[];
}

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const oneOf = (v: unknown, list: string[]) => (typeof v === "string" && list.includes(v) ? v : "");
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Returns the row to save, or the message to show when something is missing. */
function read(body: Record<string, unknown>): Record<string, unknown> | string {
  const kind = oneOf(body.kind, ["rdv", "devis"]);
  const key = text(body.key, 36);
  const name = text(body.name, 160);
  const phone = text(body.phone, 40);
  const email = text(body.email, 200);
  if (!kind || !UUID.test(key)) return "La demande est incomplète. Rechargez la page et réessayez.";
  if (!name) return "Indiquez votre nom.";
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return "Vérifiez l’adresse e-mail.";
  const digits = phone.replace(/\D/g, "").length;
  if (phone && (digits < 8 || digits > 15)) return "Vérifiez le numéro de téléphone.";
  if (!phone && !email) return "Indiquez un numéro ou un e-mail pour que nous puissions vous répondre.";

  const row: Record<string, unknown> = {
    kind, key, name, phone, email,
    company: text(body.company, 160),
    service: text(body.service, 120),
    message: text(body.message, 4000),
    details: (Array.isArray(body.details) ? body.details : [])
      .slice(0, 30)
      .filter((d): d is unknown[] => Array.isArray(d))
      .map(([k, v]) => [text(k, 60), text(v, 2000)])
      .filter(([k, v]) => k && v),
  };
  if (kind === "rdv") {
    const m = (body.meeting ?? {}) as Record<string, unknown>;
    const date = text(m.date, 10);
    const time = /^\d{4}-\d{2}-\d{2}$/.test(date) ? Date.parse(`${date}T12:00:00Z`) : NaN;
    const day = 86_400_000;
    row.meeting_type = oneOf(m.type, ["telephone", "whatsapp", "visio"]);
    row.meeting_moment = oneOf(m.moment, ["matin", "apres-midi", "soir"]);
    row.meeting_date = date;
    if (!row.meeting_type || !row.meeting_moment || !phone || !(time > Date.now() - day && time < Date.now() + 120 * day)) return "Choisissez un jour, un moment et un numéro.";
  }
  return row;
}

async function notify(row: Record<string, unknown>, reference: string) {
  if (!env("RESEND_API_KEY") || !env("NOTIFY_EMAIL")) return;
  const what = row.kind === "rdv" ? `Appel le ${String(row.meeting_date).split("-").reverse().join("/")} (${row.meeting_moment}, ${row.meeting_type})` : "Demande de devis";
  const lines = [what, `Nom : ${row.name}`, `Téléphone : ${row.phone}`, `E-mail : ${row.email}`, `Entreprise : ${row.company}`, `Besoin : ${row.service}`, `Message : ${row.message}`, "", "https://www.mekwebagency.com/admin"];
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(5000),
      headers: { Authorization: `Bearer ${env("RESEND_API_KEY")}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: env("RESEND_FROM") || "Site MekWeb <onboarding@resend.dev>",
        to: [env("NOTIFY_EMAIL")],
        ...(row.email ? { reply_to: row.email } : {}),
        subject: `${what} : ${String(row.name).replace(/\s+/g, " ")} (${reference})`,
        text: lines.filter((l) => !/ : $/.test(l)).join("\n"),
      }),
    });
    if (!res.ok) console.error("e-mail not sent:", res.status);
  } catch (e) {
    console.error("e-mail not sent:", e instanceof Error ? e.name : "unknown"); // the request itself is already saved
  }
}

export async function GET() {
  if (!configured() || !env("SUPABASE_PUBLISHABLE_KEY")) return json({ enabled: false });
  // A paused or empty database must not take requests: ask it before saying yes.
  const ready = await database("site_requests?select=id&limit=1").then((r) => r.ok, () => false);
  return json(ready ? { enabled: true, url: env("SUPABASE_URL"), key: env("SUPABASE_PUBLISHABLE_KEY") } : { enabled: false });
}

export async function POST(request: Request) {
  if (!configured()) return refuse("L’envoi en ligne n’est pas disponible. Écrivez-nous sur WhatsApp.", 503);
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? new URL(request.url).host;
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) return refuse("Envoi refusé.", 403);

  const raw = await request.text();
  if (raw.length > 40_000) return refuse("La demande est trop longue.", 413);
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error();
  } catch {
    return refuse("La demande est illisible. Rechargez la page et réessayez.", 400);
  }
  if (text(body.website, 10)) return refuse("Envoi refusé.", 400); // hidden field: only robots fill it

  const row = read(body);
  if (typeof row === "string") return refuse(row, 422);

  try {
    const ip = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "";
    row.ip_hash = createHash("sha256").update(`${ip}|${env("SUPABASE_SECRET_KEY")}`).digest("hex").slice(0, 32);
    const saved = (key: unknown) => database(`site_requests?select=reference&key=eq.${key}`).then((r) => rows<{ reference: string }>(r));

    const [already] = await saved(row.key);
    if (already) return json({ saved: true, reference: already.reference });

    const since = encodeURIComponent(new Date(Date.now() - 3_600_000).toISOString());
    const recent = await rows(await database(`site_requests?select=id&ip_hash=eq.${row.ip_hash}&created_at=gte.${since}&limit=${MAX_PER_HOUR}`));
    if (recent.length >= MAX_PER_HOUR) return refuse("Vous avez déjà envoyé plusieurs demandes. Écrivez-nous plutôt sur WhatsApp.", 429);

    const [created] = await rows<{ reference: string }>(
      await database("site_requests?on_conflict=key&select=reference", { method: "POST", body: JSON.stringify(row) }, "return=representation,resolution=ignore-duplicates"),
    );
    if (created) await notify(row, created.reference);
    const reference = created?.reference ?? (await saved(row.key))[0]?.reference; // the same form arrived twice at once
    if (!reference) throw new Error("no reference returned");
    return json({ saved: true, reference }, 201);
  } catch (e) {
    console.error("request not saved:", e instanceof Error ? e.message : e);
    return refuse("L’enregistrement a échoué. Réessayez, ou envoyez-nous votre demande sur WhatsApp.", 502);
  }
}
