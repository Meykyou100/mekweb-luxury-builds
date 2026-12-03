import { useRef } from "react";
import { CtaBand, SectionHead } from "@site/components/Blocks";
import { Stage } from "@site/components/Stage";
import { TLink } from "@site/components/Transition";
import { Arrow } from "@site/components/Icons";
import { aiSteps, aiUseCases } from "@site/content/site";
import { WorkflowDemo } from "@site/components/WorkflowDemo";
import { useReveal } from "@site/lib/useReveal";
import { useSeo } from "@site/lib/seo";

export default function Ai() {
  useSeo({
    title: "Automatisation IA pour entreprises au Maroc",
    description: "Automatisation IA pour les entreprises au Maroc : assistants IA, réponses aux prospects, traitement de documents, relances et connexion entre vos outils. Agence basée à Rabat.",
    path: "/ia-automatisation",
  });
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  return (
    <div ref={root}>
      <section className="section--dark ai-band" style={{ minHeight: "100svh", paddingTop: "var(--header-h)" }} aria-labelledby="ai-h1">
        <Stage scene="neural" className="ai-band__stage" fallback={null} />
        <div className="container ai-band__content">
          <p className="eyebrow" data-reveal>
            IA & Automatisation
          </p>
          <h1 id="ai-h1" style={{ marginTop: "1.5rem", fontSize: "var(--fs-hero)", maxWidth: "10ch", lineHeight: 0.9 }}>
            L’IA au service de <span className="yellow">votre métier.</span>
          </h1>
          <p className="lead" style={{ marginTop: "2rem" }} data-reveal>
            Pas de gadget : nous partons de vos tâches quotidiennes pour construire des automatisations utiles, mesurables et faciles à utiliser.
          </p>
          <div className="btn-row" style={{ marginTop: "2rem" }} data-reveal>
            <TLink to="/devis?type=other&service=ia" className="btn btn--yellow btn--lg">
              Démarrer mon projet <Arrow />
            </TLink>
            <TLink to="/realisations" className="btn btn--ghost btn--lg">
              Voir nos réalisations
            </TLink>
          </div>
        </div>
      </section>

      <section className="section section--dark" style={{ paddingTop: 0 }} aria-labelledby="uc-title">
        <div className="container">
          <SectionHead eyebrow="Cas d’usage" title={<span id="uc-title">Ce que nous pouvons automatiser</span>} lead="Quelques exemples de solutions possibles. Chaque projet est défini avec vous, selon vos outils et vos priorités." />
          <ul className="usecases" role="list">
            {aiUseCases.map((u) => (
              <li className="usecase" key={u.title} data-reveal>
                <h3>{u.title}</h3>
                <p>{u.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section--dark" style={{ paddingTop: 0 }} aria-labelledby="demo-title">
        <div className="container">
          <SectionHead eyebrow="Démonstration" title={<span id="demo-title">D’une demande à un client, sans ressaisie</span>} lead="Formulaire, qualification par l’IA, CRM, devis et relances : voici le parcours d’une demande automatisée." />
          <div data-reveal>
            <WorkflowDemo />
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="ai-steps">
        <div className="container">
          <SectionHead eyebrow="Démarche" title={<span id="ai-steps">Du diagnostic à l’intégration</span>} lead="Une approche progressive : on valide sur un cas concret avant d’aller plus loin." />
          <ol className="steps" role="list">
            {aiSteps.map((s, i) => (
              <li className="step" key={s.title} data-reveal>
                <span className="step__n" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container grid-2">
          <div>
            <p className="eyebrow" data-reveal>
              Et votre CRM ?
            </p>
            <h2 style={{ marginTop: "1.25rem" }} data-reveal>
              L’automatisation fonctionne mieux avec des données bien organisées.
            </h2>
          </div>
          <div data-reveal>
            <p className="lead">
              Nous concevons aussi des CRM et des outils de gestion sur mesure : clients, prospects, devis et documents au même endroit, prêts à être automatisés.
            </p>
            <p style={{ marginTop: "1.5rem" }}>
              <TLink to="/services#crm" className="link">
                CRM et gestion digitale <Arrow />
              </TLink>
            </p>
          </div>
        </div>
      </section>

      <CtaBand title="Quelle tâche vous prend le plus de temps ?" text="Dites-le-nous. Nous vous indiquons si elle peut être automatisée et comment." to="/devis?type=other&service=ia" />
    </div>
  );
}
