import { siGoogle } from "simple-icons";
import { business } from "@site/content/site";

const fr = (n: number, d = 1) => n.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });

/** Five stars filled to the exact rating (4.7 → 4 full + 70 % of the fifth). */
function Stars({ value }: { value: number }) {
  return (
    <span className="g-rating__stars" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, value - i));
        return (
          <svg key={i} viewBox="0 0 24 24">
            <defs>
              <linearGradient id={`g-star-${i}`}>
                <stop offset={fill} stopColor="var(--star)" />
                <stop offset={fill} stopColor="var(--star-off)" />
              </linearGradient>
            </defs>
            <path fill={`url(#g-star-${i})`} d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" />
          </svg>
        );
      })}
    </span>
  );
}

/**
 * "★ 4,9 sur Google" badge linking to the real Google reviews. Renders nothing until
 * business.googleReviews holds real values. In dev only, ?reviews=demo previews the
 * layout with placeholder numbers (never shipped in the production build).
 */
export function GoogleRating({ className = "" }: { className?: string }) {
  let { rating, count, url }: { rating: number; count: number; url: string } = business.googleReviews;
  if (import.meta.env.DEV && /[?&]reviews=demo\b/.test(location.search)) ({ rating, count, url } = { rating: 4.9, count: 27, url: "#" });
  if (!rating || !count) return null;

  const label = `Note Google : ${fr(rating)} sur 5, ${count} avis. Voir les avis`;
  return (
    <a className={`g-rating ${className}`} href={url || undefined} target="_blank" rel="noopener noreferrer" aria-label={label}>
      <svg className="g-rating__logo" viewBox="0 0 24 24" aria-hidden="true">
        <path d={siGoogle.path} />
      </svg>
      <span className="g-rating__body">
        <span className="g-rating__top">
          <b>{fr(rating)}</b>
          <Stars value={rating} />
        </span>
        <span className="g-rating__sub">
          {count} avis sur Google
        </span>
      </span>
    </a>
  );
}
