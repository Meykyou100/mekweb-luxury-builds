import { useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import { TLink } from "./Transition";
import { Arrow, WhatsApp } from "./Icons";
import { business } from "@site/content/site";

export function PageHero({ eyebrow, title, lead, aside }: { eyebrow: string; title: ReactNode; lead?: ReactNode; aside?: ReactNode }) {
  return (
    <section className="page-hero">
      <div className="container page-hero__row">
        <div>
          <p className="eyebrow" data-reveal>
            {eyebrow}
          </p>
          {/* the page title is the LCP element: visible immediately, never gated on JS */}
          <h1 className="page-hero__title">{title}</h1>
          {lead && (
            <p className="lead" data-reveal>
              {lead}
            </p>
          )}
        </div>
        {aside && <div data-reveal>{aside}</div>}
      </div>
    </section>
  );
}

export function SectionHead({ eyebrow, title, lead, split = true }: { eyebrow: string; title: ReactNode; lead?: ReactNode; split?: boolean }) {
  return (
    <div className={`section-head${split ? " section-head--split" : ""}`}>
      <div>
        <p className="eyebrow" data-reveal>
          {eyebrow}
        </p>
        <h2 style={{ marginTop: "1.25rem" }} data-reveal>
          {title}
        </h2>
      </div>
      {lead && (
        <p className="lead" data-reveal>
          {lead}
        </p>
      )}
    </div>
  );
}

/** Text whose words light up as the reader scrolls through it. */
export function Statement({ text }: { text: string }) {
  return (
    <p className="statement">
      {/* the readable sentence for assistive tech; the animated words are decorative */}
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((w, i) => (
          <span key={i}>
            <span className="w">{w}</span>{" "}
          </span>
        ))}
      </span>
    </p>
  );
}

export function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {row.map((t, i) => (
          <span key={i}>{t}</span>
        ))}
      </div>
    </div>
  );
}

/**
 * The single closing call-to-action of a page (the footer has none).
 * Primary: "Démarrer mon projet". Secondary: "Voir nos réalisations" by default;
 * pass `secondary` to point elsewhere (e.g. on the portfolio pages), or null to hide it.
 */
export function CtaBand({
  title = "Parlons de votre projet.",
  text,
  to = "/devis",
  state,
  secondary = { to: "/realisations", label: "Voir nos réalisations" },
}: {
  title?: string;
  text?: string;
  to?: string;
  /** Carried to the page of the main button. */
  state?: unknown;
  secondary?: { to: string; label: string } | null;
}) {
  return (
    <section className="cta-band" aria-labelledby="cta-title" data-zone="cta-band">
      <div className="container cta-band__inner">
        <div>
          <h2 id="cta-title" data-reveal>
            {title}
          </h2>
          <p className="lead cta-band__lead" data-reveal>
            {text ?? "Décrivez votre besoin en quelques minutes. Vous recevez une proposition claire et détaillée, sans engagement."}
          </p>
        </div>
        <div className="cta-band__actions" data-reveal>
          <div className="btn-row">
            <TLink to={to} state={state} className="btn btn--lg">
              Démarrer mon projet <Arrow />
            </TLink>
            {secondary && (
              <TLink to={secondary.to} className="btn btn--ghost btn--lg">
                {secondary.label}
              </TLink>
            )}
          </div>
          <p className="cta-band__contact">
            <a href={business.whatsappQuote} target="_blank" rel="noopener noreferrer" className="cta-band__wa">
              <WhatsApp size={16} /> WhatsApp
            </a>
            <span aria-hidden="true"> · </span>
            <a href={`mailto:${business.email}`}>{business.email}</a>
            <span aria-hidden="true"> · </span>
            <a href={`tel:${business.phones[0].tel}`}>{business.phones[0].display}</a>
          </p>
        </div>
      </div>
    </section>
  );
}

export function WhatsAppFab() {
  // The quote and contact forms have their own WhatsApp button; on phones the floating
  // one would cover their fields, so it steps aside there. On /apercu it would cover the preview.
  const { pathname } = useLocation();
  return (
    <a className={`wa-fab${["/devis", "/contact", "/votre-avis"].includes(pathname) ? " wa-fab--quiet" : pathname === "/apercu" ? " wa-fab--away" : ""}`} href={business.whatsappQuote} target="_blank" rel="noopener noreferrer" aria-label="Écrire à MekWeb Agency sur WhatsApp">
      <WhatsApp size={26} />
    </a>
  );
}
