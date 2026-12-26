import { useRef, useState } from "react";
import { CtaBand, SectionHead } from "@site/components/Blocks";
import { Arrow, Check } from "@site/components/Icons";
import { Obj, type ObjName } from "@site/components/Obj";
import { ServiceDemo } from "@site/components/ServiceDemo";
import { TechStack } from "@site/components/TechStack";
import { TLink } from "@site/components/Transition";
import { categoryOutcomes, serviceCategories, services, startingPrice, type Service, type ServiceCategory, type ServiceId } from "@site/content/site";
import { needOfService, quoteLink, type Choice } from "@site/integrations/quote";
import { useReveal } from "@site/lib/useReveal";
import { useSeo } from "@site/lib/seo";
import { breadcrumbLd, servicesLd, useJsonLd } from "@site/lib/schema";

const groups = (Object.keys(serviceCategories) as ServiceCategory[]).map((c) => ({ id: c, items: services.filter((s) => s.category === c) }));
const objects: Record<ServiceId, ObjName> = {
  vitrine: "site", ecommerce: "boutique", refonte: "refonte", "sur-mesure": "application", crm: "document", ia: "ia", seo: "seo", "design-marketing": "instagram", maintenance: "maintenance",
};
const Plus = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <path d="M2 8h12" />
    <path d="M8 2v12" />
  </svg>
);
const titleOf = (id: ServiceId) => services.find((s) => s.id === id)!.title;

function Scene({ s, chosen, others, onToggle, onGoal }: { s: Service; chosen?: Choice; others: Choice[]; onToggle: () => void; onGoal: (goal: string) => void }) {
  const need = needOfService(s.id);
  const [open, setOpen] = useState(false);
  return (
    <article id={s.id} className="svc" aria-labelledby={`${s.id}-t`}>
      <header className="svc__head" data-reveal>
        <h3 id={`${s.id}-t`}>{s.title}</h3>
        <p>{s.benefit}</p>
      </header>
      <div className="svc__demo" data-reveal>
        <ServiceDemo id={s.id} />
      </div>
      <div className="svc__body" data-reveal>
        {/* folded on phones, always open on larger screens */}
        <button type="button" className="svc__more" aria-expanded={open} aria-controls={`${s.id}-inc`} onClick={() => setOpen(!open)}>
          Ce qui est inclus <Plus />
        </button>
        <div className="svc__details" id={`${s.id}-inc`} data-open={open ? "" : undefined}>
        <p>{s.description}</p>
        <ul role="list" className="svc__inc" aria-label="Ce qui est inclus">
          {s.includes.map((i) => (
            <li key={i}>
              <Check size={14} /> {i}
            </li>
          ))}
        </ul>
        {s.note && <p className="svc__note">{s.note}</p>}
        </div>
        <fieldset className="svc__goals">
          <legend>{need.ask}</legend>
          <div className="picks">
            {need.options.map((o) => (
              <label className="pick" key={o}>
                <input type="checkbox" checked={!!chosen?.goals.includes(o)} onChange={() => onGoal(o)} />
                <span>{o}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="svc__go">
          <TLink to={quoteLink([chosen ?? { service: s.id, goals: [] }, ...others])} className="btn btn--lg" aria-label={`Demander un devis : ${s.title}`}>
            Demander un devis <Arrow />
          </TLink>
          <button type="button" className="svc__add" aria-pressed={!!chosen} onClick={onToggle} aria-describedby={`${s.id}-t`}>
            {chosen ? (
              <>
                <Check size={16} /> Ajouté à votre devis
              </>
            ) : (
              "Ajouter à mon devis"
            )}
          </button>
          <p className="svc__price">
            {s.id === "vitrine" ? (
              <TLink to="/tarifs" className="link">
                Offres {startingPrice}
              </TLink>
            ) : s.id === "ia" ? (
              <TLink to="/ia-automatisation" className="link">
                Voir des exemples
              </TLink>
            ) : (
              "Prix sur devis"
            )}
          </p>
        </div>
      </div>
    </article>
  );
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
  // What the visitor wants, in the order it was chosen: the quote form opens with all of it.
  const [choices, setChoices] = useState<Choice[]>([]);
  const toggle = (id: ServiceId) => setChoices((all) => (all.some((c) => c.service === id) ? all.filter((c) => c.service !== id) : [...all, { service: id, goals: [] }]));
  const goal = (id: ServiceId, g: string) =>
    setChoices((all) =>
      all.some((c) => c.service === id)
        ? all.map((c) => (c.service === id ? { ...c, goals: c.goals.includes(g) ? c.goals.filter((x) => x !== g) : [...c.goals, g] } : c))
        : [...all, { service: id, goals: [g] }],
    );
  return (
    <div ref={root}>
      <section className="svc-hero">
        <div className="container svc-hero__grid">
          <div>
            <h1>Création de sites web au Maroc, de A à Z.</h1>
            <p className="lead">Regardez ce que vous allez recevoir, cochez ce qu’il vous faut : votre demande de devis se remplit toute seule.</p>
            <TLink to="/devis" className="btn btn--lg">
              Demander un devis <Arrow />
            </TLink>
          </div>
          <nav aria-label="Nos services">
            <ul role="list" className="shelf">
              {services.map((s) => (
                <li key={s.id}>
                  <TLink to={`/services#${s.id}`}>
                    <Obj name={objects[s.id]} sizes="(min-width: 1000px) 130px, 84px" eager />
                    <span>{s.title}</span>
                  </TLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      {groups.map((g) => (
        <section key={g.id} id={`cat-${g.id}`} className="container svc-group" aria-labelledby={`grp-${g.id}`}>
          <header className="svc-group__head" data-reveal>
            <h2 id={`grp-${g.id}`}>{categoryOutcomes[g.id].title}</h2>
            <p className="lead">{categoryOutcomes[g.id].text}</p>
          </header>
          {g.items.map((s) => (
            <Scene key={s.id} s={s} chosen={choices.find((c) => c.service === s.id)} others={choices.filter((c) => c.service !== s.id)} onToggle={() => toggle(s.id)} onGoal={(x) => goal(s.id, x)} />
          ))}
        </section>
      ))}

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

      <div className="dock" data-open={choices.length ? "" : undefined} role="region" aria-label="Votre devis" aria-live="polite">
        {choices.length > 0 && (
          <div>
            <p>
              <b>Votre devis{choices.length > 1 && ` : ${choices.length} services`}</b>
              <span>{choices.map((c) => titleOf(c.service)).join(", ")}</span>
            </p>
            <TLink to={quoteLink(choices)} className="btn btn--yellow">
              Continuer <Arrow />
            </TLink>
          </div>
        )}
      </div>
    </div>
  );
}
