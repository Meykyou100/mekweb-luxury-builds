import { dayLabel, fromIso, meetingTypes, moments, toIso, addDays } from "@site/integrations/booking";
import { statuses, type Activity, type Line, type Project, type Quote, type Request, type Review, type Status } from "./store";

/** 4 000 or 1 250,50 */
export const amount = (n: number) => new Intl.NumberFormat("fr-FR", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }).format(n);
export const money = (n: number, currency: string) => `${amount(n)} ${currency}`;
export const total = (lines: Line[]) => Math.round(lines.reduce((sum, l) => sum + l.qty * l.price, 0) * 100) / 100;
/** What people type: "2300", "2 300", "2.300" or "1 250,5". */
export function toAmount(text: string): number {
  const t = text.replace(/[\s\u00a0\u202f]/g, "");
  const n = Number(/^\d{1,3}(\.\d{3})+(,\d*)?$/.test(t) ? t.replace(/\./g, "").replace(",", ".") : t.replace(",", "."));
  return Math.max(0, Math.min(9_999_999, Math.round((n || 0) * 100) / 100));
}
const cents = (n: number) => Math.round(n * 100) / 100;
export const received = (p: Project) => cents(p.payments.reduce((sum, x) => sum + x.amount, 0));
/** Below zero when the client paid more than the price. */
export const remaining = (p: Project) => cents(p.price - received(p));
/** One amount per currency: "3 500 DH", or "3 500 DH et 900 €". */
export function sums(projects: Project[], of: (p: Project) => number): string {
  const all = (["DH", "€"] as const).map((c) => [cents(projects.filter((p) => p.currency === c).reduce((sum, p) => sum + of(p), 0)), c] as const).filter(([n]) => n > 0);
  return all.length ? all.map(([n, c]) => money(n, c).replace(/ /g, "\u00a0")).join(" et ") : "0 DH";
}
export const fileSize = (bytes: number) => (bytes < 1_000_000 ? `${Math.max(1, Math.round(bytes / 1000))} Ko` : `${amount(Math.round(bytes / 100_000) / 10)} Mo`);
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

/** "15 h" or "15 h 30" */
export const hour = (time: string) => time.replace(/^0/, "").replace(/:00$/, " h").replace(":", " h ");

/** "Demain, le matin, sur WhatsApp", or "Demain à 10 h, sur WhatsApp" once the hour is set */
export function meeting(r: Request, now = new Date()): string {
  if (!r.meeting_date) return "";
  const day = r.meeting_date === toIso(now) ? "aujourd’hui" : r.meeting_date === toIso(addDays(now, 1)) ? "demain" : dayLabel(fromIso(r.meeting_date));
  const moment = moments.find((m) => m.id === r.meeting_moment)?.text ?? "";
  const type = meetingTypes.find((t) => t.id === r.meeting_type)?.text ?? "";
  return `${day[0].toUpperCase()}${day.slice(1)}${r.meeting_time ? ` à ${hour(r.meeting_time)}` : `, ${moment}`}, ${type}`;
}
export const byMeeting = (a: Request, b: Request) => `${a.meeting_date} ${a.meeting_time || "99"}`.localeCompare(`${b.meeting_date} ${b.meeting_time || "99"}`);
export const isUpcoming = (r: Request, now = new Date()) => r.kind === "rdv" && !!r.meeting_date && r.meeting_date >= toIso(now) && r.status !== "lost" && r.status !== "won";

/** Digits for wa.me. A local Moroccan number (06…, 07…) gets its country code. */
export function whatsappNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "").replace(/^00/, "");
  return digits.startsWith("0") ? `212${digits.slice(1)}` : digits;
}
export function firstMessage(r: Request): string {
  const hello = `Bonjour ${r.name}, c’est MekWeb Agency. Merci pour votre demande.`;
  if (!r.meeting_date) return `${hello} J’ai bien reçu les détails de votre projet. `;
  return `${hello} Je vous confirme notre appel ${dayLabel(fromIso(r.meeting_date))} à ${r.meeting_time ? hour(r.meeting_time) : "… h"} (heure du Maroc). `;
}

/** A calendar file any phone or computer can open, with a reminder 30 minutes before. */
export function calendarFile(r: Request, now = new Date()): File {
  const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d+/g, "");
  const local = `${r.meeting_date!.replace(/-/g, "")}T${r.meeting_time.replace(":", "")}00`;
  const [h, m] = r.meeting_time.split(":").map(Number);
  const end = new Date(2000, 0, 1, h, m + 30);
  const endLocal = `${toIso(addDays(fromIso(r.meeting_date!), end.getDate() - 1)).replace(/-/g, "")}T${String(end.getHours()).padStart(2, "0")}${String(end.getMinutes()).padStart(2, "0")}00`;
  const text = (v: string) => v.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
  const type = meetingTypes.find((t) => t.id === r.meeting_type)?.text ?? "";
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//MekWeb Agency//Admin//FR",
    "BEGIN:VEVENT", `UID:${r.id}@mekwebagency.com`, `DTSTAMP:${stamp(now)}`,
    `DTSTART;TZID=Africa/Casablanca:${local}`, `DTEND;TZID=Africa/Casablanca:${endLocal}`,
    `SUMMARY:${text(`Appel avec ${r.name}, ${type}`)}`,
    `DESCRIPTION:${text([r.phone, r.email, r.service, r.message].filter(Boolean).join("\n"))}`,
    "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:-PT30M", `DESCRIPTION:${text(`Appel avec ${r.name}`)}`, "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ];
  // the format allows 75 bytes a line: longer ones continue after a space
  const fold = (l: string) => (new TextEncoder().encode(l).length <= 75 ? l : l.replace(/(.{36})(?=.)/gu, "$1\r\n "));
  return new File([lines.map(fold).join("\r\n") + "\r\n"], `appel-${r.reference}.ics`, { type: "text/calendar" });
}

/** For Excel: semicolons, accents kept, and no cell that Excel could run as a formula. */
export function csv(rows: string[][]): string {
  const cell = (v: string) => {
    const safe = /^[=+\-@\t\r]/.test(v) && !/^\+?[\d\s().-]+$/.test(v) ? `'${v}` : v;
    return /[";\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  return "\ufeff" + rows.map((r) => r.map(cell).join(";")).join("\r\n");
}
export function download(file: File) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
}

export const reviewLink = (r: Review) => `${location.origin}/votre-avis?t=${r.token}`;
export const reviewMessage = (r: Review) => `Bonjour ${r.name}, merci pour votre confiance. Votre avis nous aide beaucoup : une minute suffit, sur ce lien personnel : ${reviewLink(r)}`;

const PAGES: Record<string, string> = { "/": "l’accueil", "/contact": "Contact", "/devis": "Devis", "/tarifs": "Tarifs", "/services": "Services", "/realisations": "Réalisations", "/agence": "L’agence", "/ia-automatisation": "IA", "/blog": "Blog", "/avis": "Avis" };
export const pageName = (path: string) => PAGES[path] ?? (path.startsWith("/blog/") ? "un article du blog" : path);
export const activityLabel: Record<Activity["kind"], string> = {
  whatsapp: "Quelqu’un a ouvert WhatsApp",
  telephone: "Quelqu’un a cliqué sur votre numéro",
  email: "Quelqu’un a cliqué sur votre e-mail",
  instagram: "Quelqu’un a ouvert votre Instagram",
  abandon: "Formulaire d’appel commencé, puis quitté",
};

/** "Combien coûte un site ?" → "combien-coute-un-site" */
export const slugify = (title: string) =>
  title
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 80)
    .replace(/^-+|-+$/g, "");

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
