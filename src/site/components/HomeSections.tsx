import { TLink } from "@site/components/Transition";
import { Arrow, Check } from "@site/components/Icons";
import { ServiceIcon } from "@site/components/ServiceIcon";
import { SectionHead } from "@site/components/Blocks";
import {
  categoryOutcomes,
  clientLogos,
  pricing,
  proofPoints,
  serviceCategories,
  services,
  testimonials,
  whyUs,
  type ServiceCategory,
} from "@site/content/site";

/** Factual trust points, right under the hero. */
export function ProofBar() {
  return (
    <section className="proof" aria-label="En bref">
      <div className="container">
        <ul className="proof__list" role="list">
          {proofPoints.map((p) => (
            <li key={p.title} className="proof__item">
              <Check size={18} />
              <span>
                <b>{p.title}</b>
                <span>{p.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Services organised by the business result they deliver. */
export function ServiceOutcomes() {
  return (
    <div className="outcomes">
      {(Object.keys(serviceCategories) as ServiceCategory[]).map((c, ci) => (
        <article key={c} className="outcome" data-reveal aria-labelledby={`out-${c}`}>
          <header className="outcome__head">
            <span className="outcome__n">0{ci + 1} · {serviceCategories[c]}</span>
            <h3 id={`out-${c}`}>{categoryOutcomes[c].title}</h3>
            <p>{categoryOutcomes[c].text}</p>
          </header>
          <ul role="list" className="outcome__list">
            {services
              .filter((s) => s.category === c)
              .map((s) => (
                <li key={s.id}>
                  <TLink to={`/services#${s.id}`} className="outcome__link">
                    <span className="outcome__icon">
                      <ServiceIcon id={s.id} size={20} />
                    </span>
                    <span className="outcome__text">
                      <b>{s.title}</b>
                      <span>{s.benefit}</span>
                    </span>
                    <Arrow />
                  </TLink>
                </li>
              ))}
          </ul>
        </article>
      ))}
    </div>
  );
}

/** "Pourquoi choisir MekWeb Agency ?" */
export function WhyUs() {
  return (
    <section className="section section--ruled" aria-labelledby="why-title">
      <div className="container">
        <SectionHead
          eyebrow="Pourquoi nous"
          title={<span id="why-title">Pourquoi choisir MekWeb Agency&nbsp;?</span>}
          lead="Un partenaire digital doit vous faire gagner du temps, pas vous en faire perdre. Voici ce sur quoi vous pouvez compter."
        />
        <ol className="why" role="list">
          {whyUs.map((w, i) => (
            <li key={w.title} className="why__item" data-reveal>
              <span className="why__n" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3>{w.title}</h3>
              <p>{w.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Real testimonials + client logos. Renders nothing until real entries exist in site.ts. */
export function SocialProof() {
  if (!testimonials.length && !clientLogos.length) return null;
  return (
    <section className="section section--ruled" aria-labelledby="proof-title">
      <div className="container">
        <SectionHead eyebrow="Ils nous font confiance" title={<span id="proof-title">Ce que disent nos clients</span>} />
        {clientLogos.length > 0 && (
          <ul className="logos" role="list" data-reveal>
            {clientLogos.map((l) => (
              <li key={l.name}>{l.url ? <a href={l.url} target="_blank" rel="noopener noreferrer"><img src={l.src} alt={l.name} loading="lazy" /></a> : <img src={l.src} alt={l.name} loading="lazy" />}</li>
            ))}
          </ul>
        )}
        {testimonials.length > 0 && (
          <div className="quotes">
            {testimonials.map((t) => (
              <figure key={t.name} className="quote" data-reveal>
                <blockquote>«&nbsp;{t.quote}&nbsp;»</blockquote>
                <figcaption>
                  <b>{t.name}</b> · {t.role}, {t.url ? <a href={t.url} target="_blank" rel="noopener noreferrer">{t.company}</a> : t.company}
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/** Pricing overview with deliverables; prices come from site.ts, unchanged. */
export function PricingPreview() {
  return (
    <section className="section section--ruled" aria-labelledby="price-title">
      <div className="container">
        <SectionHead
          eyebrow="Tarifs"
          title={<span id="price-title">Des prix clairs, avant de commencer</span>}
          lead={pricing.currencyNote}
        />
        <div className="plans plans--compact">
          {pricing.packs.map((p) => (
            <article key={p.id} className={`plan${p.highlight ? " plan--hl" : ""}`} data-reveal aria-labelledby={`hp-plan-${p.id}`}>
              {p.highlight && <span className="plan__badge">Hébergement + domaine inclus</span>}
              <h3 id={`hp-plan-${p.id}`} className="plan__name">
                {p.name}
              </h3>
              <p className="plan__price">
                <span className="plan__prefix" aria-hidden={!p.prefix || undefined}>
                  {p.prefix || " "}
                </span>
                {p.price}
              </p>
              <p className="plan__summary">{p.summary}</p>
              <ul role="list">
                {p.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <TLink to={`/devis?type=${p.projectType}${p.packageId ? `&pack=${p.packageId}` : ""}`} className={`btn${p.highlight ? "" : " btn--ghost"}`}>
                Démarrer mon projet <Arrow />
              </TLink>
            </article>
          ))}
        </div>
        <p className="plans__more">
          <TLink to="/tarifs" className="link">
            Comparer les offres en détail <Arrow />
          </TLink>
        </p>
      </div>
    </section>
  );
}
