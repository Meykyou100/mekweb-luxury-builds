import { useRef } from "react";
import { CtaBand, PageHero } from "@site/components/Blocks";
import { ReviewCard, Stars } from "@site/components/Reviews";
import { TLink } from "@site/components/Transition";
import { useContent } from "@site/integrations/content";
import { useReveal } from "@site/lib/useReveal";
import { useSeo } from "@site/lib/seo";

const decimal = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export default function Reviews() {
  const { data, failed } = useContent("reviews");
  const count = data?.length ?? 0;
  useSeo({
    title: "Avis clients — Agence web à Rabat",
    description: "Les avis des clients de MekWeb Agency, agence web à Rabat : ce qu’ils pensent de leur site et de notre façon de travailler.",
    path: "/avis",
    noindex: data !== undefined && count === 0,
  });
  const root = useRef<HTMLDivElement>(null);
  useReveal(root, [count > 1]); // the average arrives after the page when coming from another one
  const average = count ? data!.reduce((s, r) => s + r.rating, 0) / count : 0;
  return (
    <div ref={root}>
      <PageHero
        eyebrow="Avis clients"
        title="Ce que nos clients disent de nous."
        lead="Chaque client reçoit un lien personnel pour donner son avis. Nous le relisons avant de le publier, sans en changer un mot."
        aside={
          count > 1 && (
            <p className="score">
              <strong>{decimal.format(average)}</strong>
              <span>
                <Stars value={Math.round(average)} />
                {count} avis
              </span>
            </p>
          )
        }
      />
      <section className="section section--tight">
        <div className="container">
          {count > 0 ? (
            <div className="reviews">
              {data!.map((r) => (
                <ReviewCard key={r.id} r={r} />
              ))}
            </div>
          ) : (
            <p className="lead">
              {failed ? "Les avis ne se chargent pas pour le moment. Réessayez dans un instant." : data ? <>Les premiers avis arrivent bientôt. En attendant, regardez <TLink to="/realisations" className="link">les sites que nous avons réalisés</TLink>.</> : "Chargement des avis…"}
            </p>
          )}
        </div>
      </section>
      <CtaBand title="Le prochain avis peut être le vôtre." />
    </div>
  );
}
