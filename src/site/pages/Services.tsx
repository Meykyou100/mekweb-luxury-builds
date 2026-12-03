import { useEffect, useRef, useState } from "react";
import { CtaBand, PageHero, SectionHead } from "@site/components/Blocks";
import { TechStack } from "@site/components/TechStack";
import { TLink } from "@site/components/Transition";
import { Arrow, Check } from "@site/components/Icons";
import { ServiceIcon } from "@site/components/ServiceIcon";
import { categoryOutcomes, serviceCategories, services, type ServiceCategory } from "@site/content/site";
import { useReveal } from "@site/lib/useReveal";
import { useSeo } from "@site/lib/seo";
import { breadcrumbLd, servicesLd, useJsonLd } from "@site/lib/schema";

const groups = (Object.keys(serviceCategories) as ServiceCategory[]).map((c) => ({
  id: c,
  label: serviceCategories[c],
  items: services.filter((s) => s.category === c),
}));

/** The category currently under the sticky bar (scroll-spy); null above the first one. */
function useActiveCategory() {
  const [active, setActive] = useState<ServiceCategory | null>(null);
  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>("[data-cat]")];
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.4;
      let current: ServiceCategory | null = null;
      for (const el of els) if (el.getBoundingClientRect().top <= line) current = el.dataset.cat as ServiceCategory;
      setActive(current);
    };
    const onScroll = () => void (raf ||= requestAnimationFrame(update));
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  // Keep the active tab visible when the bar scrolls sideways (mobile).
  useEffect(() => {
    const tab = document.querySelector<HTMLElement>(".svc-bar__tab.is-active");
    const bar = tab?.closest<HTMLElement>(".svc-bar__tabs");
    if (tab && bar) bar.scrollTo({ left: tab.offsetLeft - 16, behavior: "smooth" });
  }, [active]);
  return active;
}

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
  const active = useActiveCategory();
  return (
    <div ref={root}>
      <PageHero
        eyebrow="Services"
        title="Création de sites web au Maroc, de A à Z."
        lead="Du site web à l’automatisation, jusqu’à vos publications Instagram : chaque service répond à un objectif précis, avec un seul interlocuteur."
        aside={
          <nav className="svc-index" aria-label="Catégories de services">
            {groups.map((g, gi) => (
              <TLink key={g.id} to={`/services#cat-${g.id}`} className="svc-index__row">
                <span className="svc-index__n">0{gi + 1}</span>
                <span className="svc-index__text">
                  <b>{g.label}</b>
                  <span>{g.items.map((s) => s.title).join(" · ")}</span>
                </span>
                <Arrow />
              </TLink>
            ))}
          </nav>
        }
      />

      <nav className="svc-bar" aria-label="Aller à une catégorie">
        <div className="container svc-bar__inner">
          <ul role="list" className="svc-bar__tabs">
            {groups.map((g, gi) => (
              <li key={g.id}>
                <TLink to={`/services#cat-${g.id}`} className={`svc-bar__tab${active === g.id ? " is-active" : ""}`} aria-current={active === g.id ? "true" : undefined}>
                  <span>0{gi + 1}</span> {g.label}
                </TLink>
              </li>
            ))}
          </ul>
          <TLink to="/devis" className="btn svc-bar__cta">
            Demander un devis <Arrow />
          </TLink>
        </div>
      </nav>

      <div className="container">
        {groups.map((g, gi) => (
          <section key={g.id} id={`cat-${g.id}`} data-cat={g.id} className="svc-cat" aria-labelledby={`grp-${g.id}`}>
            <header className="svc-cat__aside">
              <div className="svc-cat__sticky" data-reveal>
                <span className="svc-cat__n">
                  0{gi + 1} / 0{groups.length}
                </span>
                <h2 id={`grp-${g.id}`} className="svc-cat__title">
                  {g.label}
                </h2>
                <p className="svc-cat__outcome">
                  <b>{categoryOutcomes[g.id].title}.</b> {categoryOutcomes[g.id].text}
                </p>
                <span className="svc-cat__count">
                  {g.items.length} service{g.items.length > 1 ? "s" : ""}
                </span>
              </div>
            </header>
            <div className="svc-cat__list">
              {g.items.map((s) => (
                <article key={s.id} id={s.id} className="svc-row" aria-labelledby={`${s.id}-t`}>
                  <div className="svc-row__head" data-reveal>
                    <span className="svc-row__icon">
                      <ServiceIcon id={s.id} size={22} />
                    </span>
                    <div>
                      <span className="svc-row__idx">{s.index}</span>
                      <h3 id={`${s.id}-t`}>{s.title}</h3>
                    </div>
                  </div>
                  <p className="svc-row__desc" data-reveal>
                    {s.description}
                  </p>
                  <dl className="svc-row__facts" data-reveal>
                    <div>
                      <dt>Le résultat</dt>
                      <dd>{s.benefit}</dd>
                    </div>
                    <div>
                      <dt>Idéal pour</dt>
                      <dd>{s.idealFor}</dd>
                    </div>
                  </dl>
                  <div className="svc-row__inc" data-reveal>
                    <p className="svc-row__label">Ce qui est inclus</p>
                    <ul role="list">
                      {s.includes.map((i) => (
                        <li key={i}>
                          <Check size={14} /> {i}
                        </li>
                      ))}
                    </ul>
                    {s.note && <p className="svc-row__note">{s.note}</p>}
                  </div>
                  <TLink to={`/devis?type=${s.projectType}&service=${s.id}`} className="svc-row__cta" data-reveal>
                    Démarrer ce projet <Arrow />
                  </TLink>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
      <section className="section section--ruled" aria-labelledby="tech-title">
        <div className="container">
          <SectionHead
            eyebrow="Technologies"
            title={<span id="tech-title">Des outils fiables, choisis pour durer</span>}
            lead="Nous choisissons la technologie selon votre projet : rapide, sécurisée, maintenue et facile à faire évoluer."
          />
          <TechStack />
        </div>
      </section>
      <CtaBand title="Vous ne savez pas quel service choisir ?" text="Décrivez votre objectif. Nous vous recommandons la solution la plus adaptée, sans engagement." />
    </div>
  );
}
