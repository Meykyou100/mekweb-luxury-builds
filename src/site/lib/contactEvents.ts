/**
 * Tells the admin that a contact link was used (WhatsApp, phone, e-mail, Instagram) or that the call
 * form was left half filled. Only the kind of action and the page are sent: nothing about the visitor,
 * and never what they typed. Skipped for the agency itself and for browsers that ask not to be tracked.
 */
import { business } from "@site/content/site";
import { optedOut } from "./analytics";

export type ContactKind = "whatsapp" | "telephone" | "email" | "instagram" | "abandon";
/** Set by /admin on the agency's own devices. */
export const OWN_DEVICE = "mw-own-device";

export function contactKind(href: string): ContactKind | null {
  if (href.startsWith(business.whatsapp)) return "whatsapp";
  if (href.startsWith("tel:")) return "telephone";
  if (href.startsWith("mailto:")) return "email";
  if (href.startsWith(business.instagram.url)) return "instagram";
  return null;
}

/** At most once per kind and page during a visit. */
export function contactEvent(kind: ContactKind) {
  if (import.meta.env.DEV || optedOut()) return;
  const page = location.pathname.replace(/(.)\/$/, "$1");
  try {
    if (localStorage.getItem(OWN_DEVICE)) return;
    const key = `mw-contact:${kind}:${page}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
  } catch {
    /* storage refused: it may count twice */
  }
  navigator.sendBeacon?.("/api/events", JSON.stringify({ kind, page }));
}

export function initContactEvents() {
  document.addEventListener(
    "click",
    (e) => {
      const kind = contactKind((e.target as Element | null)?.closest?.("a")?.getAttribute("href") ?? "");
      if (kind) contactEvent(kind);
    },
    { capture: true, passive: true },
  );
}
