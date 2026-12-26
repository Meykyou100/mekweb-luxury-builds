/** Call booking on the contact page: which days are open, checks, and the message sent. */
import { business } from "../content/site";
import type { OnlineRequest } from "./requests";

export type Availability = { openDays: number[]; closed: string[]; firstDay: number; lastDay: number };
/** Used until the days chosen in /admin arrive (Réglages). */
export const availability: Availability = {
  /** 0 = Sunday … 6 = Saturday */
  openDays: [1, 2, 3, 4, 5],
  /** Days off, yyyy-mm-dd */
  closed: [],
  /** First bookable day, counted from today (1 = tomorrow). */
  firstDay: 1,
  /** How far ahead a visitor can book, in days. */
  lastDay: 60,
};

export const moments = [
  { id: "matin", label: "Matin", text: "le matin" },
  { id: "apres-midi", label: "Après-midi", text: "l’après-midi" },
  { id: "soir", label: "Soir", text: "le soir" },
] as const;

export const meetingTypes = [
  { id: "telephone", label: "Téléphone", text: "par téléphone" },
  { id: "whatsapp", label: "WhatsApp", text: "sur WhatsApp" },
  { id: "visio", label: "Visio", text: "en visio" },
] as const;

export type Booking = {
  date: string; // yyyy-mm-dd, "" until chosen
  moment: (typeof moments)[number]["id"] | "";
  type: (typeof meetingTypes)[number]["id"];
  name: string;
  phone: string;
  email: string;
  service: string;
  message: string;
};
export const emptyBooking: Booking = { date: "", moment: "", type: "whatsapp", name: "", phone: "", email: "", service: "", message: "" };

/* Dates are handled as local calendar days: no time zone can shift them. */
const pad = (n: number) => String(n).padStart(2, "0");
export const toIso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromIso = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

export function isOpen(day: Date, today: Date, rules = availability): boolean {
  return rules.openDays.includes(day.getDay()) && !rules.closed.includes(toIso(day)) && day >= addDays(today, rules.firstDay) && day <= addDays(today, rules.lastDay);
}

/** null when every day is closed. */
export function firstOpenDay(today: Date, rules = availability): Date | null {
  for (let n = rules.firstDay; n <= rules.lastDay; n++) if (isOpen(addDays(today, n), today, rules)) return addDays(today, n);
  return null;
}

/** Six full weeks starting on a Monday, so the calendar never changes height. */
export function monthDays(year: number, month: number): Date[] {
  const first = new Date(year, month, 1);
  const start = addDays(first, -((first.getDay() + 6) % 7));
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

const longDay = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" });
const monthName = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" });
export const dayLabel = (d: Date) => longDay.format(d).replace(/ 1 /, " 1er ");
export const monthLabel = (year: number, month: number) => monthName.format(new Date(year, month, 1));

export type BookingErrors = Partial<Record<keyof Booking, string>>;
export function validateBooking(b: Booking, today: Date, rules = availability): BookingErrors {
  const e: BookingErrors = {};
  if (!b.date || !isOpen(fromIso(b.date), today, rules)) e.date = "Choisissez un jour disponible";
  if (!b.moment) e.moment = "Choisissez un moment de la journée";
  if (!b.name.trim()) e.name = "Indiquez votre nom";
  const digits = b.phone.replace(/\D/g, "");
  if (!digits) e.phone = "Indiquez le numéro à appeler";
  else if (digits.length < 8 || digits.length > 15) e.phone = "Ce numéro semble incomplet";
  if (b.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(b.email.trim())) e.email = "Vérifiez l’adresse e-mail";
  return e;
}

/** "Mardi 5 janvier, le matin, sur WhatsApp": grows as the visitor chooses. */
export function bookingSentence(b: Booking): string {
  if (!b.date) return "";
  const day = dayLabel(fromIso(b.date));
  const moment = moments.find((m) => m.id === b.moment)?.text;
  const type = meetingTypes.find((t) => t.id === b.type)?.text;
  return [day[0].toUpperCase() + day.slice(1), moment, type].filter(Boolean).join(", ");
}

export function bookingText(b: Booking): string {
  const lines = [
    ["Rendez-vous", bookingSentence(b)],
    ["Nom", b.name],
    ["Téléphone", b.phone],
    ["E-mail", b.email],
    ["Besoin", b.service],
    ["Message", b.message],
  ].filter(([, v]) => v.trim());
  return ["Bonjour MekWeb Agency, je souhaite réserver un appel :", "", ...lines.map(([k, v]) => `• ${k} : ${v.trim()}`)].join("\n");
}
export const bookingWhatsapp = (b: Booking) => `${business.whatsapp}?text=${encodeURIComponent(bookingText(b))}`;
export const bookingMailto = (b: Booking) =>
  `mailto:${business.email}?subject=${encodeURIComponent(`Demande d’appel : ${b.name.trim()}`)}&body=${encodeURIComponent(bookingText(b))}`;

export const bookingRequest = (b: Booking): OnlineRequest => ({
  kind: "rdv",
  name: b.name.trim(),
  phone: b.phone.trim(),
  email: b.email.trim(),
  service: b.service,
  message: b.message.trim(),
  meeting: { type: b.type, date: b.date, moment: b.moment },
});
