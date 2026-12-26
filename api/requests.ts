/**
 * Saves the requests of /contact and /devis, then warns the agency (phone notification, e-mail).
 *
 * GET  → { enabled } : the forms ask this first and use WhatsApp / e-mail when it is false.
 *        /admin also reads { url, key } here: both are public by design (the publishable
 *        key opens nothing by itself, the database decides who can read).
 *        A daily visit (crons in vercel.json) keeps the free database awake and clears old activity.
 * POST → { saved: true, reference }
 *
 * Server variables (Vercel → Settings → Environment Variables), never in the code:
 *   SUPABASE_URL, SUPABASE_SECRET_KEY, SUPABASE_PUBLISHABLE_KEY   required
 *   RESEND_API_KEY, NOTIFY_EMAIL                                 optional, for the e-mail
 */
import { configured, database, env, ipHash, isRefusal, json, oneOf, readForm, rows, text, UUID } from "../server/lib.js";
import { notifyDevices } from "../server/push.js";

const MAX_PER_HOUR = 5;
const DAY = 86_400_000;
const refuse = (message: string, status: number) => json({ saved: false, message }, status);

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
    row.meeting_type = oneOf(m.type, ["telephone", "whatsapp", "visio"]);
    row.meeting_moment = oneOf(m.moment, ["matin", "apres-midi", "soir"]);
    row.meeting_date = date;
    if (!row.meeting_type || !row.meeting_moment || !phone || !(time > Date.now() - DAY && time < Date.now() + 120 * DAY)) return "Choisissez un jour, un moment et un numéro.";
  }
  return row;
}

const dayMonth = (iso: unknown) => String(iso).split("-").reverse().join("/");
const MOMENTS: Record<string, string> = { matin: "matin", "apres-midi": "après-midi", soir: "soir" };
const TYPES: Record<string, string> = { telephone: "téléphone", whatsapp: "WhatsApp", visio: "visio" };

async function email(row: Record<string, unknown>, reference: string, what: string) {
  if (!env("RESEND_API_KEY") || !env("NOTIFY_EMAIL")) return;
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

export async function GET(request?: Request) {
  if (!configured() || !env("SUPABASE_PUBLISHABLE_KEY")) return json({ enabled: false });
  // A paused or empty database must not take requests: ask it before saying yes.
  const ready = await database("site_requests?select=id&limit=1").then((r) => r.ok, () => false);
  if (ready && request?.headers.get("user-agent")?.startsWith("vercel-cron")) {
    const old = encodeURIComponent(new Date(Date.now() - 90 * DAY).toISOString());
    await database(`site_events?created_at=lt.${old}`, { method: "DELETE" }).catch(() => {});
  }
  return json(ready ? { enabled: true, url: env("SUPABASE_URL"), key: env("SUPABASE_PUBLISHABLE_KEY") } : { enabled: false });
}

export async function POST(request: Request) {
  if (!configured()) return refuse("L’envoi en ligne n’est pas disponible. Écrivez-nous sur WhatsApp.", 503);
  const body = await readForm(request, 40_000);
  if (isRefusal(body)) return refuse(body.message, body.status);
  const row = read(body);
  if (typeof row === "string") return refuse(row, 422);

  try {
    row.ip_hash = ipHash(request);
    const saved = (key: unknown) => rows<{ reference: string }>(database(`site_requests?select=reference&key=eq.${key}`));

    const [already] = await saved(row.key);
    if (already) return json({ saved: true, reference: already.reference });

    const since = encodeURIComponent(new Date(Date.now() - 3_600_000).toISOString());
    const recent = await rows(database(`site_requests?select=id&ip_hash=eq.${row.ip_hash}&created_at=gte.${since}&limit=${MAX_PER_HOUR}`));
    if (recent.length >= MAX_PER_HOUR) return refuse("Vous avez déjà envoyé plusieurs demandes. Écrivez-nous plutôt sur WhatsApp.", 429);

    if (row.kind === "rdv") {
      const [open] = await rows<{ open_days: number[]; closed_dates: string[] }>(database("site_settings?select=open_days,closed_dates"));
      const date = String(row.meeting_date);
      if (open && (!open.open_days.includes(new Date(`${date}T12:00:00Z`).getUTCDay()) || open.closed_dates.includes(date))) return refuse("Ce jour n’est plus disponible. Choisissez-en un autre dans le calendrier.", 409);
    }

    const [created] = await rows<{ id: string; reference: string }>(
      database("site_requests?on_conflict=key&select=id,reference", { method: "POST", body: JSON.stringify(row) }, "return=representation,resolution=ignore-duplicates"),
    );
    if (created) {
      const what = row.kind === "rdv" ? `Appel le ${dayMonth(row.meeting_date)} (${MOMENTS[String(row.meeting_moment)]}, ${TYPES[String(row.meeting_type)]})` : "Demande de devis";
      await Promise.all([email(row, created.reference, what), notifyDevices({ title: `Nouvelle demande : ${row.name}`, body: [what, row.service].filter(Boolean).join(", "), open: `demandes/${created.id}` })]);
    }
    const reference = created?.reference ?? (await saved(row.key))[0]?.reference; // the same form arrived twice at once
    if (!reference) throw new Error("no reference returned");
    return json({ saved: true, reference }, 201);
  } catch (e) {
    console.error("request not saved:", e instanceof Error ? e.message : e);
    return refuse("L’enregistrement a échoué. Réessayez, ou envoyez-nous votre demande sur WhatsApp.", 502);
  }
}
