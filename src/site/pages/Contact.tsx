import { useRef } from "react";
import { PageHero } from "@site/components/Blocks";
import { TLink } from "@site/components/Transition";
import { Arrow, WhatsApp } from "@site/components/Icons";
import { business } from "@site/content/site";
import { useReveal } from "@site/lib/useReveal";
import { useSeo } from "@site/lib/seo";

export default function Contact() {
  useSeo({
    title: "Contact — Agence web à Rabat",
    description: `Contactez MekWeb Agency par WhatsApp (${business.phones[0].display}), téléphone ou e-mail. Agence digitale à ${business.city}.`,
    path: "/contact",
  });
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  const channels: { label: string; value: string; href: string; external?: boolean }[] = [
    { label: "WhatsApp officiel", value: business.phones[0].display, href: business.whatsappQuote, external: true },
    { label: "E-mail", value: business.email, href: `mailto:${business.email}` },
    ...business.phones.map((p, i) => ({ label: i === 0 ? "Téléphone" : "Téléphone (second numéro)", value: p.display, href: `tel:${p.tel}` })),
    { label: "Instagram", value: business.instagram.handle, href: business.instagram.url, external: true },
  ];
  return (
    <div ref={root}>
      <PageHero
        eyebrow="Contact"
        title="Parlons de votre projet."
        lead="Choisissez le canal qui vous convient. Pour une proposition chiffrée, le formulaire de devis est le plus efficace."
        aside={
          <div className="btn-row">
            <TLink to="/devis" className="btn btn--lg">
              Démarrer mon projet <Arrow />
            </TLink>
            <a href={business.whatsappQuote} target="_blank" rel="noopener noreferrer" className="btn btn--ghost btn--lg">
              <WhatsApp size={18} /> WhatsApp
            </a>
          </div>
        }
      />
      <section className="section">
        <div className="container grid-2" style={{ alignItems: "start" }}>
          <ul className="channels" role="list">
            {channels.map((c) => (
              <li key={c.label + c.value} data-reveal>
                <a className="channel" href={c.href} {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  <span>
                    <small>{c.label}</small>
                    <strong>{c.value}</strong>
                  </span>
                  <span className="svc-row__go" aria-hidden="true">
                    <Arrow />
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <div data-reveal>
            <dl className="facts">
              <div>
                <dt>Adresse</dt>
                <dd>
                  {business.city}, {business.country}
                </dd>
              </div>
              <div>
                <dt>Zones</dt>
                <dd>{business.markets.join(" · ")}</dd>
              </div>
              <div>
                <dt>Langue</dt>
                <dd>Français</dd>
              </div>
            </dl>
            <p className="note" style={{ marginTop: "2rem" }}>
              Vous êtes hors du Maroc ? Nous travaillons entièrement à distance, partout dans le monde : échanges par WhatsApp, e-mail ou visioconférence.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
