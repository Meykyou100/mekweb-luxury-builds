import { Fragment, useEffect, useRef, useState } from "react";
import { TLink } from "@site/components/Transition";
import { Arrow, Check, Wallet } from "@site/components/Icons";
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
  type ServiceId,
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

/**
 * Service index: the nine services in large type, grouped by outcome.
 * Desktop: hovering or focusing a service swaps the detail panel on the right
 * (all panels share one grid cell, only the active one is shown).
 * Mobile: the same buttons work as an accordion, the panel opens under its row.
 */
export function ServiceOutcomes() {
  const [active, setActive] = useState<ServiceId | null>(services[0].id);
  const wide = useRef(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 960px)");
    const sync = () => {
      wide.current = mq.matches;
      // the desktop index always shows one service
      if (mq.matches) setActive((a) => a ?? services[0].id);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  const fine = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  return (
    <div className="svx">
      {(Object.keys(serviceCategories) as ServiceCategory[]).map((c) => (
        <Fragment key={c}>
          <p className="svx__cat" data-reveal>
            <span aria-hidden="true" /> {serviceCategories[c]}
            <em>{categoryOutcomes[c].title}</em>
          </p>
          {services
            .filter((s) => s.category === c)
            .map((s) => {
              const on = active === s.id;
              return (
                <div key={s.id} className={`svx__item${on ? " is-active" : ""}`}>
                  <button
                    type="button"
                    className="svx__row"
                    id={`svx-btn-${s.id}`}
                    aria-expanded={on}
                    aria-controls={`svx-panel-${s.id}`}
                    onMouseEnter={() => fine() && wide.current && setActive(s.id)}
                    onFocus={() => wide.current && setActive(s.id)}
                    onClick={() => setActive(on && !wide.current ? null : s.id)}
                    data-reveal
                  >
                    <span className="svx__n">{s.index}</span>
                    <span className="svx__title">{s.title}</span>
                    <span className="svx__short">{s.short}</span>
                    <span className="svx__plus" aria-hidden="true" />
                  </button>
                  <div
                    className="svx__panel"
                    id={`svx-panel-${s.id}`}
                    role="region"
                    aria-labelledby={`svx-btn-${s.id}`}
                    hidden={!on}
                  >
                    <div className="svx__card">
                      <span className="svx__ghost" aria-hidden="true">{s.index}</span>
                      <div className="svx__top">
                        <span className="svx__icon">
                          <ServiceIcon id={s.id} size={26} />
                        </span>
                        <span className="svx__kicker">{serviceCategories[c]}</span>
                      </div>
                      <h3 className="svx__h">{s.title}</h3>
                      <p className="svx__desc">{s.description}</p>
                      <p className="svx__label">Ce qui est inclus</p>
                      <ul role="list" className="svx__inc">
                        {s.includes.map((i) => (
                          <li key={i}>
                            <Check size={15} />
                            {i}
                          </li>
                        ))}
                      </ul>
                      <p className="svx__ideal">
                        <b>Idéal pour</b> {s.idealFor}
                      </p>
                      <div className="svx__actions">
                        <TLink to={`/devis?service=${s.id}`} className="btn btn--yellow">
                          Démarrer mon projet <Arrow />
                        </TLink>
                        <TLink to={`/services#${s.id}`} className="svx__more">
                          En savoir plus <Arrow />
                        </TLink>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
        </Fragment>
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

/** Pricing overview: the three website offers, then the other services' starting prices. */
export function PricingPreview() {
  const others = [...pricing.projects, ...pricing.monthly].filter((r) => /\d/.test(r.price));
  return (
    <section className="section section--ruled" aria-labelledby="price-title">
      <div className="container">
        <SectionHead
          eyebrow="Tarifs"
          title={<span id="price-title">Des prix clairs, avant de commencer</span>}
          lead="Trois offres de site, des prix fixes. Le nom de domaine et l’hébergement sont inclus dès le Site professionnel."
        />
        <div className="offers offers--compact">
          {pricing.websites.map((o) => (
            <article key={o.id} className={`offer${o.highlight ? " offer--hl" : ""}`} data-reveal aria-labelledby={`hp-offer-${o.id}`}>
              <div className="offer__head">
                <p className="offer__tagline">{o.tagline}</p>
                {o.highlight && <span className="offer__badge">Recommandé</span>}
              </div>
              <h3 id={`hp-offer-${o.id}`} className="offer__name">
                {o.name}
              </h3>
              <p className="offer__price">{o.price}</p>
              <p className="offer__hosting">
                {o.hosting ? (
                  <>
                    <Check size={14} /> Domaine + hébergement inclus
                  </>
                ) : (
                  "Domaine et hébergement précisés dans le devis"
                )}
              </p>
              <p className="offer__summary">{o.summary}</p>
              <TLink to={`/devis?type=${o.projectType}&offre=${o.id}`} className={`btn${o.highlight ? " btn--yellow" : " btn--ghost"}`}>
                Choisir cette offre <Arrow />
              </TLink>
              <PayNote />
            </article>
          ))}
        </div>
        <PaymentTerms />
        <ul className="rate-strip" role="list" data-reveal>
          {others.map((r) => (
            <li key={r.service}>
              <span>{services.find((s) => s.id === r.service)?.title}</span>
              <b>
                {r.unit ? r.price : `dès ${r.price}`}
                {r.unit && <small> {r.unit}</small>}
              </b>
            </li>
          ))}
        </ul>
        <p className="plans__more">
          <TLink to="/tarifs" className="link">
            Voir tous les tarifs et comparer les offres <Arrow />
          </TLink>
        </p>
      </div>
    </section>
  );
}

/** One-line payment mention inside a pricing card. */
export function PayNote() {
  return (
    <p className="pay-note">
      <Wallet size={15} /> {pricing.payment.cardNote}
    </p>
  );
}

/** Compact payment-flexibility band, placed right under the pricing cards. */
export function PaymentTerms() {
  const p = pricing.payment;
  return (
    <aside className="pay" aria-labelledby="pay-title" data-reveal>
      <span className="pay__icon">
        <Wallet size={22} />
      </span>
      <div className="pay__text">
        <h3 id="pay-title" className="pay__title">
          {p.title}
        </h3>
        <p>{p.text}</p>
      </div>
      <ul role="list" className="pay__points">
        {p.points.map((x) => (
          <li key={x}>
            <Check size={14} /> {x}
          </li>
        ))}
      </ul>
    </aside>
  );
}
