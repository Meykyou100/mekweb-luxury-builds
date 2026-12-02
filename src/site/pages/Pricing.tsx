import { useRef } from "react";
import { CtaBand, PageHero, SectionHead } from "@site/components/Blocks";
import { TLink } from "@site/components/Transition";
import { Faq } from "@site/components/Faq";
import { Arrow } from "@site/components/Icons";
import { pricing } from "@site/content/site";
import { useReveal } from "@site/lib/useReveal";
import { useSeo } from "@site/lib/seo";
import { breadcrumbLd, faqLd, pricingLd, useJsonLd } from "@site/lib/schema";

export default function Pricing() {
  useSeo({
    title: "Prix d’un site web au Maroc — Tarifs",
    description: `Prix création de site web au Maroc : dès ${pricing.packs[0].price}, pack Premium ${pricing.packs[1].price} avec hébergement et nom de domaine inclus. E-commerce, CRM et IA sur devis.`,
    path: "/tarifs",
  });
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  useJsonLd("pricing", [pricingLd, faqLd(pricing.faq), breadcrumbLd([{ name: "Tarifs", path: "/tarifs" }])]);
  return (
    <div ref={root}>
      <PageHero
        eyebrow="Tarifs"
        title="Prix d’un site web au Maroc, sans surprise."
        lead={`Sites vitrines à partir de ${pricing.packs[0].price}, pack Premium à ${pricing.packs[1].price} avec hébergement et nom de domaine. E-commerce, applications, CRM et IA : sur devis. Vous recevez toujours un devis détaillé avant de commencer.`}
      />
      <section className="section">
        <div className="container">
          <div className="plans">
            {pricing.packs.map((p) => (
              <article key={p.id} className={`plan${p.highlight ? " plan--hl" : ""}`} data-reveal aria-labelledby={`plan-${p.id}`}>
                {p.highlight && <span className="plan__badge">Hébergement + domaine inclus</span>}
                <h2 id={`plan-${p.id}`} className="plan__name plan__name--label">
                  {p.name}
                </h2>
                <p className="plan__price">
                  <span className="plan__prefix" aria-hidden={!p.prefix || undefined}>{p.prefix || " "}</span>
                  {p.price}
                </p>
                <p className="plan__summary">{p.summary}</p>
                <ul role="list">
                  {p.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <TLink to={`/devis?type=${p.projectType}${p.packageId ? `&pack=${p.packageId}` : ""}`} className="btn btn--lg">
                  {p.packageId ? `Choisir ${p.name}` : "Démarrer mon projet"} <Arrow />
                </TLink>
              </article>
            ))}
          </div>
          <p className="muted" style={{ marginTop: "1.5rem", fontSize: "var(--fs-sm)" }}>
            {pricing.currencyNote}
          </p>
        </div>
      </section>
      <section className="section section--flush-top" aria-labelledby="faq-title">
        <div className="container grid-2" style={{ alignItems: "start" }}>
          <SectionHead eyebrow="Questions fréquentes" title={<span id="faq-title">Bon à savoir</span>} split={false} />
          <Faq items={pricing.faq} />
        </div>
      </section>
      <CtaBand title="Obtenez votre devis personnalisé." />
    </div>
  );
}
