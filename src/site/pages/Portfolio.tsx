import { useRef } from "react";
import { CtaBand, PageHero } from "@site/components/Blocks";
import { ProjectCard } from "@site/components/ProjectCard";
import { projects } from "@site/content/site";
import { useReveal } from "@site/lib/useReveal";
import { useSeo } from "@site/lib/seo";

export default function Portfolio() {
  useSeo({
    title: "Réalisations — Nos sites web en ligne",
    description: "Les sites réalisés par MekWeb Agency, en ligne : sites de clients, plateforme SaaS et concept. Parcourez chacun dans sa carte, puis visitez-le.",
    path: "/realisations",
  });
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  return (
    <div ref={root}>
      <PageHero
        eyebrow="Réalisations"
        title="Des sites en ligne, à parcourir ici."
        lead="Faites défiler chaque site directement dans sa carte. Un clic, et vous le visitez en vrai. Les concepts, créés sans client, sont signalés."
      />
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container projects">
          {projects.map((p, i) => (
            <ProjectCard key={p.slug} p={p} headingLevel={2} priority={i === 0} />
          ))}
        </div>
      </section>
      <CtaBand title="Votre projet pourrait être le prochain." secondary={{ to: "/apercu", label: "Voir l’aperçu de mon site" }} />
    </div>
  );
}
