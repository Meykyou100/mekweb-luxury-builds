import { useRef } from "react";
import { CtaBand, PageHero, SectionHead, Statement } from "@site/components/Blocks";
import { business, localSeo, process, values } from "@site/content/site";
import { useReveal } from "@site/lib/useReveal";
import { useSeo } from "@site/lib/seo";

export default function About() {
  useSeo({
    title: "Agence web à Rabat — Qui sommes-nous",
    description: `MekWeb Agency, agence digitale fondée par ${business.founder} à ${business.city}. Sites web, applications, CRM et IA pour des clients au Maroc et dans le monde entier.`,
    path: "/agence",
  });
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  return (
    <div ref={root}>
      <PageHero
        eyebrow="L’agence"
        title="Une agence digitale moderne, basée à Rabat."
        lead="MekWeb Agency conçoit des sites web et des outils digitaux premium pour les entreprises, les agences et les indépendants."
      />
      <section className="section">
        <div className="container grid-2" style={{ alignItems: "start" }}>
          <Statement text="Notre conviction : un site doit être aussi beau qu’utile. Le design attire, la clarté convertit, la technique fait durer." />
          <dl className="facts" data-reveal>
            <div>
              <dt>Fondateur</dt>
              <dd>{business.founder}</dd>
            </div>
            <div>
              <dt>Basée à</dt>
              <dd>
                {business.city}, {business.country}
              </dd>
            </div>
            <div>
              <dt>Clients</dt>
              <dd>{business.markets.join(" · ")}</dd>
            </div>
            <div>
              <dt>Langue de travail</dt>
              <dd>Français</dd>
            </div>
            <div>
              <dt>Expertise</dt>
              <dd>{business.sector}</dd>
            </div>
          </dl>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 0 }} aria-labelledby="values-title">
        <div className="container">
          <SectionHead eyebrow="Valeurs" title={<span id="values-title">Ce qui guide notre travail</span>} />
          <div className="values">
            {values.map((v) => (
              <div className="value" key={v.title} data-reveal>
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section section--ruled" aria-labelledby="local-title">
        <div className="container grid-2" style={{ alignItems: "start" }}>
          <div>
            <p className="eyebrow" data-reveal>
              Agence web au Maroc
            </p>
            <h2 id="local-title" className="local__title" data-reveal>
              {localSeo.title}
            </h2>
          </div>
          <div>
            <div className="local__text" data-reveal>
              {localSeo.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <ul className="local__tags" role="list" data-reveal>
              {localSeo.keywords.map((k) => (
                <li key={k}>{k}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <section className="section section--dark" aria-labelledby="how-title">
        <div className="container">
          <SectionHead eyebrow="Comment nous travaillons" title={<span id="how-title">Un seul interlocuteur, du devis à la mise en ligne</span>} lead="Nous travaillons avec nos clients au Maroc et partout dans le monde, à distance, par WhatsApp, e-mail ou visioconférence." />
          <ol className="steps" role="list">
            {process.map((p) => (
              <li className="step" key={p.step} data-reveal>
                <span className="step__n" aria-hidden="true">
                  {p.step}
                </span>
                <div>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <CtaBand title="Travaillons ensemble." />
    </div>
  );
}
