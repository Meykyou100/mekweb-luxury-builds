import { useRef } from "react";
import { useParams } from "react-router-dom";
import { CtaBand, PageHero } from "@site/components/Blocks";
import { ProjectMedia } from "@site/components/CaseMedia";
import { TLink } from "@site/components/Transition";
import { Arrow, Check } from "@site/components/Icons";
import { caseStudies } from "@site/content/site";
import { useReveal } from "@site/lib/useReveal";
import { useSeo } from "@site/lib/seo";
import NotFound from "./NotFound";

export default function Portfolio() {
  useSeo({
    title: "Réalisations — Sites web et plateformes",
    description: "Études de cas MekWeb Agency : plateformes web, CRM, devis automatisés et sites immersifs.",
    path: "/realisations",
  });
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  return (
    <div ref={root}>
      <PageHero
        eyebrow="Réalisations"
        title="Des projets construits pour durer."
        lead="Uniquement des travaux réels : nos propres outils, conçus et utilisés au quotidien. Les projets clients seront ajoutés ici, avec l’accord de chacun."
      />
      <section className="section">
        <div className="container features">
          {caseStudies.map((c, n) => (
            <article className={`feature${n % 2 ? " feature--alt" : ""}`} key={c.slug} aria-labelledby={`case-${c.slug}`}>
              <TLink to={`/realisations/${c.slug}`} className="feature__media" aria-label={`Étude de cas : ${c.title}`} data-reveal>
                <ProjectMedia c={c} />
              </TLink>
              <div className="feature__body">
                <div className="feature__intro" data-reveal>
                  <p className="feature__meta">
                    <span className="case__tag">{c.kind}</span>
                    <span>{c.year}</span>
                  </p>
                  <h2 id={`case-${c.slug}`}>{c.title}</h2>
                  <p className="lead">{c.summary}</p>
                  <div className="btn-row">
                    <TLink to={`/realisations/${c.slug}`} className="btn">
                      Lire l’étude de cas <Arrow />
                    </TLink>
                  </div>
                </div>
                <dl className="feature__facts" data-reveal>
                  <div>
                    <dt>Livrables</dt>
                    <dd>
                      <ul className="checklist" role="list">
                        {c.solution.map((d) => (
                          <li key={d}>
                            <Check /> {d}
                          </li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                  <div>
                    <dt>Technologies</dt>
                    <dd>
                      <div className="stack">
                        {c.stack.map((t) => (
                          <span key={t}>{t}</span>
                        ))}
                      </div>
                    </dd>
                  </div>
                </dl>
              </div>
            </article>
          ))}
        </div>
      </section>
      <CtaBand title="Votre projet pourrait être le prochain." secondary={{ to: "/services", label: "Découvrir nos services" }} />
    </div>
  );
}

export function CaseStudyPage() {
  const { slug } = useParams();
  const c = caseStudies.find((x) => x.slug === slug);
  const root = useRef<HTMLDivElement>(null);
  useSeo({
    title: c ? c.title : "Étude de cas introuvable",
    description: c ? c.summary : "",
    path: `/realisations/${slug ?? ""}`,
    noindex: !c,
  });
  useReveal(root, [slug]);
  if (!c) return <NotFound />;
  const next = caseStudies[(caseStudies.indexOf(c) + 1) % caseStudies.length];
  return (
    <div ref={root}>
      <PageHero eyebrow={`${c.kind} · ${c.year}`} title={c.title} lead={c.summary} />
      <section className="section section--tight">
        <div className="container">
          <div className="feature__media" data-reveal>
            <ProjectMedia c={c} />
          </div>
        </div>
      </section>
      <section className="section section--flush-top">
        <div className="container grid-2">
          <div data-reveal>
            <p className="eyebrow">Contexte</p>
            <h2 className="case-h">Le besoin</h2>
            <p className="lead">{c.challenge}</p>
          </div>
          <div data-reveal>
            <p className="eyebrow">Ce que nous avons livré</p>
            <h2 className="case-h">La solution</h2>
            <ul className="checklist case-list" role="list">
              {c.solution.map((s) => (
                <li key={s}>
                  <Check /> {s}
                </li>
              ))}
            </ul>
            <h3 className="case-sub">Technologies</h3>
            <div className="stack">
              {c.stack.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </div>
        </div>
      </section>
      {next.slug !== c.slug && (
        <section className="section section--tight section--ruled">
          <div className="container">
            <p className="eyebrow">Étude suivante</p>
            <TLink to={`/realisations/${next.slug}`} className="svc-row" style={{ marginTop: "1rem" }}>
              <span className="svc-row__idx">→</span>
              <span className="svc-row__title">{next.title}</span>
              <span className="svc-row__desc">{next.summary}</span>
              <span className="svc-row__go" aria-hidden="true">
                <Arrow />
              </span>
            </TLink>
          </div>
        </section>
      )}
      <CtaBand secondary={{ to: "/realisations", label: "Toutes nos réalisations" }} />
    </div>
  );
}
