import { useRef } from "react";
import { CtaBand, PageHero } from "@site/components/Blocks";
import { PostRow } from "@site/components/PostRow";
import { useContent } from "@site/integrations/content";
import { useReveal } from "@site/lib/useReveal";
import { useSeo } from "@site/lib/seo";

export default function Blog() {
  const { data, failed } = useContent("posts");
  useSeo({
    title: "Blog — Web, IA et Google expliqués aux entreprises",
    description: "IA, Google, paiement en ligne, sécurité, prix d’un site : ce qui change pour les entreprises au Maroc, expliqué simplement par MekWeb Agency, agence web à Rabat.",
    path: "/blog",
    noindex: data?.length === 0,
  });
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  return (
    <div ref={root}>
      <PageHero eyebrow="Blog" title="Ce qui change pour votre entreprise." lead="IA, Google, paiement, sécurité, prix d’un site : l’essentiel en français simple, avec les sources." />
      <section className="section section--tight">
        <div className="container">
          {data?.length ? (
            <ul className="posts" role="list">
              {data.map((p, i) => (
                <PostRow key={p.slug} p={p} lead={i === 0} />
              ))}
            </ul>
          ) : (
            <p className="lead">{failed ? "Les articles ne se chargent pas pour le moment. Réessayez dans un instant." : data ? "Les premiers articles arrivent bientôt." : "Chargement des articles…"}</p>
          )}
        </div>
      </section>
      <CtaBand title="Une question sur votre projet ?" text="Racontez-nous ce que vous voulez faire. Nous vous répondons avec une proposition claire, sans engagement." />
    </div>
  );
}
