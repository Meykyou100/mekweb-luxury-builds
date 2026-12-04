import { useRef } from "react";
import { CtaBand, PageHero, SectionHead } from "@site/components/Blocks";
import { TLink } from "@site/components/Transition";
import { Faq } from "@site/components/Faq";
import { Arrow, Check } from "@site/components/Icons";
import { ServiceIcon } from "@site/components/ServiceIcon";
import { PayNote, PaymentTerms } from "@site/components/HomeSections";
import { pricing, services, whyUs, type ServiceRate } from "@site/content/site";
import { useReveal } from "@site/lib/useReveal";
import { useSeo } from "@site/lib/seo";
import { breadcrumbLd, faqLd, pricingLd, useJsonLd } from "@site/lib/schema";

const [vitrine, pro, entreprise] = pricing.websites;

/** Features of each website offer: the first one lists everything, the next ones only what they add. */
function offerFeatures(i: number) {
  return pricing.compare.filter((row) => row.in[i] && (i === 0 || !row.in[i - 1])).map((row) => row.label);
}

function RateRow({ r }: { r: ServiceRate }) {
  const s = services.find((x) => x.id === r.service)!;
  return (
    <li className="rate" data-reveal>
      <span className="rate__icon">
        <ServiceIcon id={s.id} size={22} />
      </span>
      <div className="rate__body">
        <h3 className="rate__name">
          <TLink to={`/services#${s.id}`}>{s.title}</TLink>
        </h3>
        <p className="rate__detail">{r.detail}</p>
      </div>
      <p className="rate__price">
        {r.prefix && <span className="rate__prefix">{r.prefix}</span>}
        <span className={/\d/.test(r.price) ? "rate__amount" : "rate__amount rate__amount--quote"}>{r.price}</span>
        {r.unit && <span className="rate__unit">{r.unit}</span>}
      </p>
      <TLink to={`/devis?type=${s.projectType}&service=${s.id}`} className="rate__cta" aria-label={`Demander un devis : ${s.title}`}>
        <span>Demander un devis</span> <Arrow />
      </TLink>
    </li>
  );
}

export default function Pricing() {
  useSeo({
    title: "Prix d’un site web au Maroc — Tarifs",
    description: `Tarifs MekWeb Agency : site vitrine ${vitrine.price}, site professionnel ${pro.price} et site d’entreprise ${entreprise.price} avec domaine et hébergement. E-commerce dès 4 800 DH, CRM dès 5 000 DH, automatisation IA dès 2 500 DH.`,
    path: "/tarifs",
  });
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  useJsonLd("pricing", [pricingLd, faqLd(pricing.faq), breadcrumbLd([{ name: "Tarifs", path: "/tarifs" }])]);
  const promises = [whyUs[1], whyUs[4], whyUs[0], whyUs[5]].filter(Boolean);

  return (
    <div ref={root}>
      <PageHero
        eyebrow="Tarifs"
        title="Des tarifs clairs, service par service."
        lead="Chaque prix est affiché avant de commencer. Choisissez votre offre, nous vous envoyons un devis détaillé et vous validez chaque étape."
        aside={
          <nav className="price-jump" aria-label="Catégories de tarifs">
            <a href="#sites-web">
              <span>Sites web</span>
              <b>dès {vitrine.price}</b>
            </a>
            <a href="#projets">
              <span>Projets digitaux</span>
              <b>dès 2 500 DH</b>
            </a>
            <a href="#mensuel">
              <span>Accompagnement mensuel</span>
              <b>dès 500 DH / mois</b>
            </a>
          </nav>
        }
      />

      {/* ---------- Websites: three offers + comparison ---------- */}
      <section className="section" id="sites-web" aria-labelledby="web-title">
        <div className="container">
          <SectionHead
            eyebrow="Sites web"
            title={<span id="web-title">Choisissez votre site</span>}
            lead="Trois niveaux, trois prix fixes. Le nom de domaine et l’hébergement sont inclus dès le Site professionnel."
          />
          <div className="offers">
            {pricing.websites.map((o, i) => (
              <article key={o.id} className={`offer${o.highlight ? " offer--hl" : ""}`} data-reveal aria-labelledby={`offer-${o.id}`}>
                <div className="offer__head">
                  <p className="offer__tagline">{o.tagline}</p>
                  {o.highlight && <span className="offer__badge">Recommandé</span>}
                </div>
                <h3 id={`offer-${o.id}`} className="offer__name">
                  {o.name}
                </h3>
                <p className="offer__price">
                  {o.price}
                </p>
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
                <TLink to={`/devis?type=${o.projectType}&offre=${o.id}`} className={`btn btn--lg${o.highlight ? " btn--yellow" : ""}`}>
                  Choisir cette offre <Arrow />
                </TLink>
                <PayNote />
                <div className="offer__features">
                  <p>{i === 0 ? "Inclus" : `Tout le ${pricing.websites[i - 1].name}, plus :`}</p>
                  <ul role="list">
                    {offerFeatures(i).map((f) => (
                      <li key={f}>
                        <Check size={15} /> {f}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>

          <PaymentTerms />

          <div className="compare" data-reveal>
            <h3 className="compare__title">Comparer les sites en détail</h3>
            <div className="compare__scroll">
              <table>
                <thead>
                  <tr>
                    <th scope="col">
                      <span className="sr-only">Fonctionnalité</span>
                    </th>
                    {pricing.websites.map((o) => (
                      <th key={o.id} scope="col" className={o.highlight ? "is-hl" : undefined}>
                        <span className="compare__long">{o.name}</span>
                        <span className="compare__short" aria-hidden="true">{o.name.replace(/^Site (d’)?/, "").replace(/^./, (c) => c.toUpperCase())}</span>
                        <b>{o.price}</b>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pricing.compare.map((row) => (
                    <tr key={row.label}>
                      <th scope="row">{row.label}</th>
                      {row.in.map((yes, i) => (
                        <td key={i} className={pricing.websites[i].highlight ? "is-hl" : undefined}>
                          {yes ? (
                            <span className="compare__yes">
                              <Check size={14} />
                              <span className="sr-only">Inclus</span>
                            </span>
                          ) : (
                            <span className="compare__no">
                              <span aria-hidden="true">—</span>
                              <span className="sr-only">Non inclus</span>
                            </span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Digital projects ---------- */}
      <section className="section section--ruled" id="projets" aria-labelledby="proj-title">
        <div className="container">
          <SectionHead
            eyebrow="Projets digitaux"
            title={<span id="proj-title">Boutiques, outils et automatisation</span>}
            lead="Un prix de départ clair. Le devis final dépend de vos fonctionnalités : vous le recevez et le validez avant tout développement."
          />
          <ul className="rates" role="list">
            {pricing.projects.map((r) => (
              <RateRow key={r.service} r={r} />
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- Monthly services ---------- */}
      <section className="section section--dark" id="mensuel" aria-labelledby="month-title">
        <div className="container">
          <SectionHead
            eyebrow="Accompagnement mensuel"
            title={<span id="month-title">Votre présence en ligne, suivie chaque mois</span>}
            lead="Des services mensuels pour rester visible, actif sur Instagram et toujours à jour."
          />
          <div className="monthly">
            {pricing.monthly.map((r) => {
              const s = services.find((x) => x.id === r.service)!;
              return (
                <article key={r.service} className="month" data-reveal aria-labelledby={`m-${s.id}`}>
                  <span className="month__icon">
                    <ServiceIcon id={s.id} size={24} />
                  </span>
                  <h3 id={`m-${s.id}`} className="month__name">
                    {s.title}
                  </h3>
                  <p className="month__price">
                    {r.price} <span>{r.unit}</span>
                  </p>
                  <p className="month__detail">{r.detail}</p>
                  <ul role="list" className="month__inc">
                    {s.includes.slice(0, 4).map((x) => (
                      <li key={x}>
                        <Check size={14} /> {x}
                      </li>
                    ))}
                  </ul>
                  <TLink to={`/devis?type=${s.projectType}&service=${s.id}`} className="btn btn--ghost">
                    Démarrer <Arrow />
                  </TLink>
                </article>
              );
            })}
          </div>
          <p className="monthly__note">{pricing.currencyNote}</p>
        </div>
      </section>

      {/* ---------- What every client gets ---------- */}
      <section className="section" aria-labelledby="promise-title">
        <div className="container">
          <SectionHead eyebrow="Avec chaque offre" title={<span id="promise-title">Ce qui ne change jamais</span>} split={false} />
          <ul className="promises" role="list">
            {promises.map((w) => (
              <li key={w.title} data-reveal>
                <Check size={18} />
                <h3>{w.title}</h3>
                <p>{w.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section--ruled" aria-labelledby="faq-title">
        <div className="container grid-2" style={{ alignItems: "start" }}>
          <SectionHead eyebrow="Questions fréquentes" title={<span id="faq-title">Bon à savoir</span>} split={false} />
          <Faq items={pricing.faq} />
        </div>
      </section>
      <CtaBand title="Obtenez votre devis personnalisé." />
    </div>
  );
}
