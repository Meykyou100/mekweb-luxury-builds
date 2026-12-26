import { useRef } from "react";
import { CtaBand, PageHero } from "@site/components/Blocks";
import { ReviewCard, Stars } from "@site/components/Reviews";
import { VoiceReview } from "@site/components/VoiceReview";
import { useContent } from "@site/integrations/content";
import { useReveal } from "@site/lib/useReveal";
import { useSeo } from "@site/lib/seo";

const decimal = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export default function Reviews() {
  const { data } = useContent("reviews");
  const count = data?.length ?? 0;
  useSeo({
    title: "Avis clients — Agence web à Rabat",
    description: "Les avis des clients de MekWeb Agency, agence web à Rabat : ce qu’ils pensent de leur site et de notre façon de travailler.",
    path: "/avis",
  });
  const root = useRef<HTMLDivElement>(null);
  useReveal(root, [count > 1]); // the average arrives after the page when coming from another one
  const average = count ? data!.reduce((s, r) => s + r.rating, 0) / count : 0;
  return (
    <div ref={root}>
      <PageHero
        eyebrow="Avis clients"
        title="Ce que nos clients disent de nous."
        lead="Par message vocal ou par écrit, nos clients racontent comment s’est passé leur projet."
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
          <VoiceReview />
          {count > 0 && (
            <div className="reviews">
              {data!.map((r) => (
                <ReviewCard key={r.id} r={r} />
              ))}
            </div>
          )}
        </div>
      </section>
      <CtaBand title="Le prochain avis peut être le vôtre." />
    </div>
  );
}
