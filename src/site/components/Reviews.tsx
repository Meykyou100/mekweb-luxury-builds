import { useRef } from "react";
import { SectionHead } from "./Blocks";
import { TLink } from "./Transition";
import { Arrow } from "./Icons";
import { VoiceReview } from "./VoiceReview";
import { useContent } from "@site/integrations/content";
import type { Review } from "@site/integrations/content-types";
import { clientLogos } from "@site/content/site";
import { useReveal } from "@site/lib/useReveal";

export function Stars({ value }: { value: number }) {
  return (
    <span className="stars" role="img" aria-label={`${value} sur 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <svg key={n} viewBox="0 0 24 24" data-on={n <= value ? "" : undefined} aria-hidden="true">
          <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" />
        </svg>
      ))}
    </span>
  );
}

const FROM: Record<Review["source"], string> = { lien: "", google: "Avis Google", whatsapp: "Reçu sur WhatsApp", email: "Reçu par e-mail" };

export function ReviewCard({ r }: { r: Review }) {
  return (
    <figure className="review">
      <Stars value={r.rating} />
      <blockquote>
        <p>{r.body}</p>
      </blockquote>
      <figcaption>
        <b>{r.name}</b>
        {r.company && <span>{r.company}</span>}
        {FROM[r.source] && <small>{FROM[r.source]}</small>}
      </figcaption>
      {r.reply && (
        <p className="review__reply">
          <b>Notre réponse</b> {r.reply}
        </p>
      )}
    </figure>
  );
}

/** Published reviews on other pages, after the voice message when `voice` is set. Shows nothing until there is something to show. */
export function ReviewsSection({ limit = 4, ruled = true, voice = false }: { limit?: number; ruled?: boolean; voice?: boolean }) {
  const { data } = useContent("reviews");
  const root = useRef<HTMLElement>(null);
  useReveal(root, [data]); // the section arrives after the rest of the page
  if (!voice && !data?.length && !clientLogos.length) return null;
  return (
    <section ref={root} className={`section${ruled ? " section--ruled" : ""}${voice ? " section--voice" : ""}`} aria-labelledby="proof-title">
      <div className="container">
        <SectionHead eyebrow="Avis clients" title={<span id="proof-title">Ce que disent nos clients</span>} />
        {clientLogos.length > 0 && (
          <ul className="logos" role="list">
            {clientLogos.map((l) => (
              <li key={l.name}>{l.url ? <a href={l.url} target="_blank" rel="noopener noreferrer"><img src={l.src} alt={l.name} loading="lazy" /></a> : <img src={l.src} alt={l.name} loading="lazy" />}</li>
            ))}
          </ul>
        )}
        {voice && <VoiceReview />}
        {data && data.length > 0 && (
          <>
            <div className="reviews">
              {data.slice(0, limit).map((r) => (
                <ReviewCard key={r.id} r={r} />
              ))}
            </div>
            <p className="reviews__more">
              <TLink to="/avis" className="link">
                {data.length > limit ? `Lire les ${data.length} avis` : "Tous les avis"} <Arrow />
              </TLink>
            </p>
          </>
        )}
      </div>
    </section>
  );
}
