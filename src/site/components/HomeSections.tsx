import { useRef } from "react";
import { TLink } from "@site/components/Transition";
import { Arrow, Check, Wallet } from "@site/components/Icons";
import { PostRow } from "@site/components/PostRow";
import { ServiceIcon } from "@site/components/ServiceIcon";
import { useContent } from "@site/integrations/content";
import { useReveal } from "@site/lib/useReveal";
import { SectionHead } from "@site/components/Blocks";
import {
  categoryOutcomes,
  pricing,
  proofPoints,
  serviceCategories,
  services,
  startingPrice,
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

/** The nine services by result, one line each, with their starting price. */
export function ServiceGrid() {
  return (
    <div className="svg">
      {(Object.keys(serviceCategories) as ServiceCategory[]).map((c) => (
        <div key={c} data-reveal>
          <h3>{categoryOutcomes[c].title}</h3>
          <ul role="list">
            {services
              .filter((s) => s.category === c)
              .map((s) => (
                <li key={s.id}>
                  <TLink to={s.id === "ia" ? "/ia-automatisation" : `/services#${s.id}`}>
                    <span className="svg__icon">
                      <ServiceIcon id={s.id} size={24} />
                    </span>
                    <span className="svg__text">
                      <strong>{s.title}</strong>
                      <small>{startingPrice(s.id)}</small>
                    </span>
                    <Arrow />
                  </TLink>
                </li>
              ))}
          </ul>
        </div>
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

/** Pricing overview: the three website offers; everything else is on /tarifs. */
export function PricingPreview() {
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
            </article>
          ))}
        </div>
        <div className="plans__more">
          <PayNote />
          <TLink to="/tarifs" className="link">
            Tous les tarifs <Arrow />
          </TLink>
        </div>
      </div>
    </section>
  );
}

/** The three latest articles, once there are some. */
export function LatestPosts() {
  const { data } = useContent("posts");
  const root = useRef<HTMLElement>(null);
  useReveal(root, [data]);
  if (!data?.length) return null;
  return (
    <section ref={root} className="section section--ruled" aria-labelledby="posts-title">
      <div className="container">
        <div className="posts__head">
          <h2 id="posts-title" data-reveal>
            À lire sur le blog
          </h2>
          <TLink to="/blog" className="link">
            Tous les articles <Arrow />
          </TLink>
        </div>
        <ul className="posts posts--cards" role="list">
          {data.slice(0, 3).map((p) => (
            <PostRow key={p.slug} p={p} />
          ))}
        </ul>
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
