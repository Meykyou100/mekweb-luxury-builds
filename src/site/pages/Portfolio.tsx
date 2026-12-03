import { useRef } from "react";
import { CtaBand, PageHero } from "@site/components/Blocks";
import { ProjectCard } from "@site/components/ProjectCard";
import { projects } from "@site/content/site";
import { useReveal } from "@site/lib/useReveal";
import { useSeo } from "@site/lib/seo";

export default function Portfolio() {
  useSeo({
    title: "Réalisations — Sites web de nos clients",
    description: "Les sites réalisés par MekWeb Agency, en ligne : parcourez chaque site directement dans sa carte, puis visitez-le.",
    path: "/realisations",
  });
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  return (
    <div ref={root}>
      <PageHero
        eyebrow="Réalisations"
        title="Des sites en ligne, au travail pour nos clients."
        lead="Faites défiler chaque site directement dans sa carte. Un clic, et vous le visitez en vrai."
      />
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container projects">
          {projects.map((p) => (
            <ProjectCard key={p.slug} p={p} headingLevel={2} />
          ))}
        </div>
      </section>
      <CtaBand title="Votre projet pourrait être le prochain." secondary={{ to: "/services", label: "Découvrir nos services" }} />
    </div>
  );
}
