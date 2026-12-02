import { useRef } from "react";
import { CtaBand, PageHero } from "@site/components/Blocks";
import { TLink } from "@site/components/Transition";
import { Arrow } from "@site/components/Icons";
import { ServiceIcon } from "@site/components/ServiceIcon";
import { serviceCategories, services, type ServiceCategory } from "@site/content/site";
import { useReveal } from "@site/lib/useReveal";
import { useSeo } from "@site/lib/seo";
import { breadcrumbLd, servicesLd, useJsonLd } from "@site/lib/schema";

const groups = (Object.keys(serviceCategories) as ServiceCategory[]).map((c) => ({
  id: c,
  label: serviceCategories[c],
  items: services.filter((s) => s.category === c),
}));

export default function Services() {
  useSeo({
    title: "Services web : sites, e-commerce, CRM et IA au Maroc",
    description:
      "Création de sites vitrines et e-commerce, refonte, développement sur mesure, CRM, automatisation IA, SEO, design de publications Instagram et maintenance, à Rabat et partout au Maroc.",
    path: "/services",
  });
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  useJsonLd("services", [...servicesLd, breadcrumbLd([{ name: "Services", path: "/services" }])]);
  return (
    <div ref={root}>
      <PageHero
        eyebrow="Services"
        title="Création de sites web au Maroc, de A à Z."
        lead="Du site web à l’automatisation, jusqu’à vos publications Instagram : chaque service répond à un objectif précis, avec un seul interlocuteur."
        aside={
          <nav className="toc" aria-label="Accès rapide aux services">
            {services.map((s) => (
              <TLink key={s.id} to={`/services#${s.id}`}>
                <ServiceIcon id={s.id} size={16} />
                {s.title}
              </TLink>
            ))}
          </nav>
        }
      />
      <div className="container">
        {groups.map((g, gi) => (
          <section key={g.id} className="svc-group" aria-labelledby={`grp-${g.id}`}>
            <header className="svc-group__head" data-reveal>
              <span className="svc-group__num">0{gi + 1}</span>
              <h2 id={`grp-${g.id}`} className="svc-group__title">
                {g.label}
              </h2>
              <span className="svc-group__count">
                {g.items.length} service{g.items.length > 1 ? "s" : ""}
              </span>
            </header>
            {g.items.map((s) => (
              <article key={s.id} id={s.id} className="svc-detail" aria-labelledby={`${s.id}-t`}>
                <div className="svc-detail__main" data-reveal>
                  <div className="svc-detail__badge">
                    <span className="svc-detail__icon">
                      <ServiceIcon id={s.id} size={30} />
                    </span>
                    <span className="svc-detail__idx">{s.index}</span>
                  </div>
                  <h3 id={`${s.id}-t`}>{s.title}</h3>
                  <p className="lead">{s.description}</p>
                  <dl className="svc-detail__facts">
                    <div>
                      <dt>Le résultat</dt>
                      <dd>{s.benefit}</dd>
                    </div>
                    <div>
                      <dt>Idéal pour</dt>
                      <dd>{s.idealFor}</dd>
                    </div>
                  </dl>
                </div>
                <div className="svc-detail__side" data-reveal>
                  <p className="svc-detail__label">Ce qui est inclus</p>
                  <ul role="list">
                    {s.includes.map((i) => (
                      <li key={i}>{i}</li>
                    ))}
                  </ul>
                  {s.note && <p className="svc-detail__note">{s.note}</p>}
                  <TLink to={`/devis?type=${s.projectType}&service=${s.id}`} className="btn">
                    Démarrer mon projet <Arrow />
                  </TLink>
                </div>
              </article>
            ))}
          </section>
        ))}
      </div>
      <div className="section section--tight" />
      <CtaBand title="Vous ne savez pas quel service choisir ?" text="Décrivez votre objectif. Nous vous recommandons la solution la plus adaptée, sans engagement." />
    </div>
  );
}
