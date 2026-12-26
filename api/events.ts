/**
 * POST { kind, page } : someone used a contact link, or left the call form half filled.
 * Nothing about the person is received or saved. Always answers 204: the visitor never waits for it.
 */
import { configured, database, isRefusal, oneOf, readForm, rows, text } from "../server/lib.js";
import { notifyDevices } from "../server/push.js";

const MAX_PER_MINUTE = 30; // for the whole site: beyond that it is a robot
const MAX_NOTICES = 3; // a minute
const kinds = ["whatsapp", "telephone", "email", "instagram", "abandon"] as const;
const NOTICE: Record<string, string> = {
  whatsapp: "Quelqu’un vient d’ouvrir WhatsApp",
  telephone: "Quelqu’un vient de cliquer sur votre numéro",
  email: "Quelqu’un vient de cliquer sur votre e-mail",
  instagram: "Quelqu’un vient d’ouvrir votre Instagram",
  abandon: "Un formulaire d’appel a été commencé, puis quitté",
};

export async function POST(request: Request) {
  const done = new Response(null, { status: 204 });
  if (!configured()) return done;
  const body = await readForm(request, 500);
  if (isRefusal(body)) return done;
  const kind = oneOf(body.kind, kinds);
  const page = text(body.page, 120);
  if (!kind || !/^\/[a-z0-9/-]*$/.test(page)) return done;
  try {
    const since = encodeURIComponent(new Date(Date.now() - 60_000).toISOString());
    const recent = await rows(database(`site_events?select=id&created_at=gte.${since}&limit=${MAX_PER_MINUTE}`));
    if (recent.length >= MAX_PER_MINUTE) return done;
    await rows(database("site_events?select=id", { method: "POST", body: JSON.stringify({ kind, page }) }, "return=representation"));
    if (recent.length >= MAX_NOTICES) return done;
    const [settings] = await rows<{ notify_clicks: boolean }>(database("site_settings?select=notify_clicks"));
    if (settings?.notify_clicks) await notifyDevices({ title: NOTICE[kind], body: `Depuis la page ${page === "/" ? "d’accueil" : page.slice(1)}.`, open: "accueil" });
  } catch (e) {
    console.error("event not saved:", e instanceof Error ? e.message : e);
  }
  return done;
}
