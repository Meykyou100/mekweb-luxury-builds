/**
 * Online sending for the two public forms (/contact and /devis).
 *
 * The server says whether it can save requests: GET /api/requests → { enabled: true }.
 * Until the database is connected it answers false (or 404), and the forms hand the
 * message off to WhatsApp / e-mail. A success is shown only when the server confirms
 * the request was saved and returns its reference.
 */

export type OnlineRequest = {
  kind: "rdv" | "devis";
  name: string;
  phone: string;
  email: string;
  company?: string;
  service?: string;
  message?: string;
  meeting?: { type: string; date: string; moment: string };
  /** Everything the visitor answered, as shown in the summary. */
  details?: [string, string][];
};

export class RequestError extends Error {}

const FALLBACK = "L’envoi a échoué. Réessayez, ou envoyez-nous votre demande sur WhatsApp.";

export async function requestsEnabled(signal?: AbortSignal): Promise<boolean> {
  try {
    const res = await fetch("/api/requests", { credentials: "same-origin", signal });
    if (!res.ok) return false;
    return ((await res.json()) as { enabled?: boolean }).enabled === true;
  } catch {
    return false;
  }
}

/** `key` identifies one filled form: sending twice after a network problem saves it once. */
export async function sendRequest(request: OnlineRequest, key: string, honeypot: string): Promise<{ reference: string }> {
  let res: Response;
  try {
    res = await fetch("/api/requests", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...request, key, website: honeypot }),
    });
  } catch {
    throw new RequestError(FALLBACK);
  }
  const data = (await res.json().catch(() => ({}))) as { saved?: boolean; reference?: string; message?: string };
  if (!res.ok || !data.saved || !data.reference) throw new RequestError(data.message || FALLBACK);
  return { reference: data.reference };
}

export function newRequestKey(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  // RFC4122 v4 fallback
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}
