import { dayLabel, fromIso, meetingTypes, moments, toIso, addDays } from "@site/integrations/booking";
import { statuses, type Line, type Quote, type Request, type Status } from "./store";

/** 4 000 or 1 250,50 */
export const amount = (n: number) => new Intl.NumberFormat("fr-FR", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }).format(n);
export const money = (n: number, currency: string) => `${amount(n)} ${currency}`;
export const total = (lines: Line[]) => Math.round(lines.reduce((sum, l) => sum + l.qty * l.price, 0) * 100) / 100;
export const statusLabel = (s: Status) => statuses.find((x) => x.id === s)!.label;
export const shortDate = (iso: string) => new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" }).format(fromIso(iso.slice(0, 10)));

/** "à l’instant", "il y a 5 h", then the date. */
export function since(iso: string, now = new Date()): string {
  const minutes = Math.round((now.getTime() - new Date(iso).getTime()) / 60_000);
  if (minutes < 2) return "à l’instant";
  if (minutes < 60) return `il y a ${minutes} min`;
  if (minutes < 60 * 24) return `il y a ${Math.round(minutes / 60)} h`;
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" }).format(new Date(iso));
}

/** "Demain matin, sur WhatsApp" */
export function meeting(r: Request, now = new Date()): string {
  if (!r.meeting_date) return "";
  const day = r.meeting_date === toIso(now) ? "aujourd’hui" : r.meeting_date === toIso(addDays(now, 1)) ? "demain" : dayLabel(fromIso(r.meeting_date));
  const moment = moments.find((m) => m.id === r.meeting_moment)?.text ?? "";
  const type = meetingTypes.find((t) => t.id === r.meeting_type)?.text ?? "";
  return `${day[0].toUpperCase()}${day.slice(1)}, ${moment}, ${type}`;
}
export const isUpcoming = (r: Request, now = new Date()) => r.kind === "rdv" && !!r.meeting_date && r.meeting_date >= toIso(now) && r.status !== "lost" && r.status !== "won";

/** Digits for wa.me. A local Moroccan number (06…, 07…) gets its country code. */
export function whatsappNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "").replace(/^00/, "");
  return digits.startsWith("0") ? `212${digits.slice(1)}` : digits;
}
export function firstMessage(r: Request): string {
  const hello = `Bonjour ${r.name}, c’est MekWeb Agency. Merci pour votre demande.`;
  if (!r.meeting_date) return `${hello} J’ai bien reçu les détails de votre projet. `;
  return `${hello} Je vous confirme notre appel ${dayLabel(fromIso(r.meeting_date))} à … h (heure du Maroc). `;
}

export const blankQuote = (r?: Request, today = new Date()): Quote => ({
  id: "",
  number: "",
  request_id: r?.id ?? null,
  client_name: r ? r.company || r.name : "",
  client_contact: r ? [r.company ? r.name : "", r.phone, r.email].filter(Boolean).join("\n") : "",
  currency: "DH",
  lines: [],
  note: "",
  issued_on: toIso(today),
  valid_until: toIso(addDays(today, 30)),
});
