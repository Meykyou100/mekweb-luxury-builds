/**
 * Privacy-conscious conversion tracking.
 *
 * Off by default. Turn it on with ONE of these env variables (.env.production):
 *   VITE_PLAUSIBLE_DOMAIN=mekwebagency.com                    (Plausible, cookieless)
 *   VITE_PLAUSIBLE_SRC=https://plausible.io/js/script.js      (optional: self-hosted script URL)
 *   VITE_UMAMI_WEBSITE_ID=xxxxxxxx-xxxx-…                     (Umami, cookieless)
 *   VITE_UMAMI_SRC=https://cloud.umami.is/script.js           (optional: self-hosted script URL)
 *
 * Neither tool sets cookies or stores personal data, so no consent banner is needed
 * for this setup. Never pass names, e-mails, phone numbers or message text to track().
 * Visitors with Do Not Track / Global Privacy Control enabled are not tracked.
 */

type Props = Record<string, string | number | boolean>;
type Win = Window & {
  plausible?: ((e: string, o?: { props?: Props }) => void) & { q?: unknown[] };
  umami?: { track: (e: string, p?: Props) => void };
};

const env = import.meta.env;
const PLAUSIBLE = env.VITE_PLAUSIBLE_DOMAIN as string | undefined;
const UMAMI = env.VITE_UMAMI_WEBSITE_ID as string | undefined;
/** True when an analytics provider is configured (used by the privacy policy text). */
export const analyticsEnabled = Boolean(PLAUSIBLE || UMAMI);

export function optedOut(): boolean {
  const n = navigator as Navigator & { globalPrivacyControl?: boolean };
  return n.doNotTrack === "1" || n.globalPrivacyControl === true;
}

let started = false;

/** Loads the analytics script after the page is idle (never blocks first paint). */
export function initAnalytics() {
  if (started || typeof window === "undefined" || (!PLAUSIBLE && !UMAMI) || optedOut()) return;
  started = true;
  const w = window as Win;
  const load = () => {
    const s = document.createElement("script");
    s.defer = true;
    if (PLAUSIBLE) {
      s.src = (env.VITE_PLAUSIBLE_SRC as string) || "https://plausible.io/js/script.js";
      s.dataset.domain = PLAUSIBLE;
      // queue events fired before the script arrives
      w.plausible = w.plausible || Object.assign((...a: unknown[]) => void (w.plausible!.q = w.plausible!.q || []).push(a), {});
    } else {
      s.src = (env.VITE_UMAMI_SRC as string) || "https://cloud.umami.is/script.js";
      s.dataset.websiteId = UMAMI!;
    }
    document.head.appendChild(s);
  };
  if ("requestIdleCallback" in window) requestIdleCallback(load, { timeout: 4000 });
  else setTimeout(load, 2000);
  document.addEventListener("click", onClick, { capture: true, passive: true });
}

/** Sends a custom event (no-op when analytics is off). */
export function track(event: string, props?: Props) {
  if (!started) return;
  const w = window as Win;
  if (PLAUSIBLE) w.plausible?.(event, props ? { props } : undefined);
  else w.umami?.track(event, props);
}

/**
 * Conversion clicks are captured automatically: any link to the quote page,
 * WhatsApp, phone or e-mail, plus any element with data-track="event-name".
 * `location` says where on the site the click happened (header, hero, cta-band…).
 */
function onClick(e: MouseEvent) {
  const el = (e.target as Element | null)?.closest<HTMLElement>("a, button, [data-track]");
  if (!el) return;
  const zone = el.closest<HTMLElement>("[data-zone]")?.dataset.zone;
  const where = zone ?? (el.closest("header") ? "header" : el.closest("footer") ? "footer" : "page");
  const custom = el.dataset.track;
  if (custom) return track(custom, { location: where });
  const href = el.getAttribute("href") ?? "";
  if (href.startsWith("/devis")) track("CTA Démarrer mon projet", { location: where, page: location.pathname });
  else if (href.includes("wa.me/")) track("WhatsApp", { location: where, page: location.pathname });
  else if (href.startsWith("tel:")) track("Téléphone", { location: where });
  else if (href.startsWith("mailto:")) track("E-mail", { location: where });
}
