/**
 * GET  → { key } : the public key a phone needs to accept our notifications.
 * POST → { sent } : a test notification, for a signed-in admin only.
 */
import { configured, env, json } from "../server/lib.js";
import { notifyDevices, pushKeys } from "../server/push.js";

export function GET() {
  return configured() ? json({ key: pushKeys().publicKey }) : json({ message: "Service indisponible." }, 503);
}

export async function POST(request: Request) {
  if (!configured()) return json({ message: "Service indisponible." }, 503);
  const authorization = request.headers.get("authorization") ?? "";
  // The database itself says whether this session belongs to an admin.
  const admin = await fetch(`${env("SUPABASE_URL").replace(/\/$/, "")}/rest/v1/rpc/is_site_admin`, {
    method: "POST",
    signal: AbortSignal.timeout(8000),
    headers: { apikey: env("SUPABASE_PUBLISHABLE_KEY"), Authorization: authorization, "Content-Type": "application/json" },
    body: "{}",
  }).then(async (r) => r.ok && (await r.json()) === true, () => false);
  if (!admin) return json({ message: "Accès refusé." }, 403);
  return json({ sent: await notifyDevices({ title: "Les notifications fonctionnent", body: "Vous serez prévenu ici à chaque nouvelle demande.", open: "accueil" }) });
}
