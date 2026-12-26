/** Notifications on the admin's phone and computer (Web Push), even when the admin is closed. */
import { createECDH, hkdfSync } from "node:crypto";
import { sendNotification } from "web-push";
import { database, env, rows } from "./lib.js";

type Subscription = { endpoint: string; keys: { p256dh: string; auth: string } };
export type Message = { title: string; body: string; /** where a tap leads, inside /admin */ open: string };

/**
 * The key pair that signs our notifications. It is derived from the server's secret key, so there is
 * no extra secret to set. If that key is ever replaced, the admin subscribes again by itself.
 */
export function pushKeys() {
  const ecdh = createECDH("prime256v1");
  ecdh.setPrivateKey(Buffer.from(hkdfSync("sha256", env("SUPABASE_SECRET_KEY"), "mekweb-admin", "web-push-v1", 32)));
  const text = (b: Buffer) => b.toString("base64url");
  return { publicKey: text(ecdh.getPublicKey()), privateKey: text(ecdh.getPrivateKey()) };
}

/** Never throws: what triggered the notification is already saved. Returns how many devices were reached. */
export async function notifyDevices(message: Message): Promise<number> {
  try {
    const devices = await rows<Subscription>(database("site_push?select=endpoint,keys&limit=20"));
    const vapidDetails = { subject: "https://www.mekwebagency.com", ...pushKeys() };
    const sent = await Promise.all(
      devices.map((d) =>
        sendNotification({ endpoint: d.endpoint, keys: d.keys }, JSON.stringify(message), { vapidDetails, TTL: 86_400, urgency: "high", timeout: 5000 }).then(
          () => true,
          async (e: { statusCode?: number }) => {
            console.error("notification not sent:", e?.statusCode ?? "network");
            // this device removed the admin, or belongs to an older key
            if ([403, 404, 410].includes(e?.statusCode ?? 0)) await database(`site_push?endpoint=eq.${encodeURIComponent(d.endpoint)}`, { method: "DELETE" }).catch(() => {});
            return false;
          },
        ),
      ),
    );
    return sent.filter(Boolean).length;
  } catch (e) {
    console.error("notifications:", e instanceof Error ? e.message : e);
    return 0;
  }
}
