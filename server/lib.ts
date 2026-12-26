/** Shared by the functions in /api. Runs on the server only. */
import { createHash } from "node:crypto";

export const env = (name: string) => process.env[name]?.trim() ?? "";
export const configured = () => Boolean(env("SUPABASE_URL") && env("SUPABASE_SECRET_KEY"));

export const json = (body: unknown, status = 200, cache = "no-store") => Response.json(body, { status, headers: { "Cache-Control": cache } });

export function database(path: string, init: RequestInit = {}, prefer = "") {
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
export async function rows<T>(res: Response | Promise<Response>): Promise<T[]> {
  const r = await res;
  if (!r.ok) throw new Error(`database ${r.status}: ${(await r.text()).slice(0, 300)}`);
  return (await r.json()) as T[];
}

export const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
export const oneOf = (v: unknown, list: readonly string[]) => (typeof v === "string" && list.includes(v) ? v : "");
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The body of a form sent by this very site, or the answer that refuses it. */
export async function readForm(request: Request, max: number): Promise<Record<string, unknown> | { status: number; message: string }> {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? new URL(request.url).host;
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) return { status: 403, message: "Envoi refusé." };
  const raw = await request.text();
  if (raw.length > max) return { status: 413, message: "Votre message est trop long." };
  try {
    const body = JSON.parse(raw);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error();
    if (text(body.website, 10)) return { status: 400, message: "Envoi refusé." }; // hidden field: only robots fill it
    return { ...body, status: undefined };
  } catch {
    return { status: 400, message: "Votre message est illisible. Rechargez la page et réessayez." };
  }
}
export const isRefusal = (f: object): f is { status: number; message: string } => typeof (f as { status?: unknown }).status === "number";

/** Recognises a repeated sender for an hour without keeping the address. */
export function ipHash(request: Request): string {
  const ip = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "";
  return createHash("sha256").update(`${ip}|${env("SUPABASE_SECRET_KEY")}`).digest("hex").slice(0, 32);
}
