/**
 * The client's side of a review. The admin creates a personal link (/votre-avis?t=…), so only
 * real clients can write one, and it is published only after the admin has read it.
 *
 * GET  ?t=token → { name, company, done }
 * POST { t, rating, body, name, company } → { saved: true }
 */
import { configured, database, isRefusal, json, readForm, rows, text, UUID } from "../server/lib.js";
import { notifyDevices } from "../server/push.js";

type Row = { id: string; status: string; name: string; company: string };
const refuse = (message: string, status: number) => json({ saved: false, message }, status);
const UNKNOWN = "Ce lien n’est pas valable. Demandez-nous-en un nouveau.";
const find = (token: string) => rows<Row>(database(`site_reviews?select=id,status,name,company&token=eq.${token}&source=eq.lien`));

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("t") ?? "";
  if (!UUID.test(token)) return refuse(UNKNOWN, 404);
  if (!configured()) return refuse("Service indisponible.", 503);
  try {
    const [row] = await find(token);
    return row ? json({ name: row.name, company: row.company, done: row.status !== "invited" }) : refuse(UNKNOWN, 404);
  } catch (e) {
    console.error("review link not read:", e instanceof Error ? e.message : e);
    return refuse("Service indisponible. Réessayez dans un moment.", 502);
  }
}

export async function POST(request: Request) {
  if (!configured()) return refuse("Service indisponible.", 503);
  const form = await readForm(request, 10_000);
  if (isRefusal(form)) return refuse(form.message, form.status);
  const token = text(form.t, 36);
  const review = { rating: Number(form.rating), body: text(form.body, 1500), name: text(form.name, 160), company: text(form.company, 160) };
  if (!UUID.test(token)) return refuse(UNKNOWN, 404);
  if (!Number.isInteger(review.rating) || review.rating < 1 || review.rating > 5) return refuse("Choisissez une note.", 422);
  if (!review.body) return refuse("Écrivez quelques mots.", 422);
  if (!review.name) return refuse("Indiquez votre nom.", 422);
  try {
    // status=invited in the address: a link can only be used once, even with two clicks at the same time
    const changed = await rows<Row>(
      database(`site_reviews?select=id&token=eq.${token}&source=eq.lien&status=eq.invited`, { method: "PATCH", body: JSON.stringify({ ...review, status: "pending", submitted_at: new Date().toISOString() }) }, "return=representation"),
    );
    if (changed.length) {
      await notifyDevices({ title: `Nouvel avis de ${review.name}`, body: `${review.rating} sur 5. Lisez-le avant de le publier.`, open: `avis/${changed[0].id}` });
      return json({ saved: true }, 201);
    }
    const [row] = await find(token);
    return row ? json({ saved: true }) : refuse(UNKNOWN, 404);
  } catch (e) {
    console.error("review not saved:", e instanceof Error ? e.message : e);
    return refuse("L’envoi a échoué. Réessayez.", 502);
  }
}
