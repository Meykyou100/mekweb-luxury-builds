import { useState } from "react";
import { Arrow } from "@site/components/Icons";
import { ServiceDemo } from "@site/components/ServiceDemo";
import { TLink } from "@site/components/Transition";
import { services } from "@site/content/site";
import { quoteLink } from "@site/integrations/quote";

/**
 * Home page: the three services, each shown at work. On a computer the names on the left
 * change the scene; on a phone the scenes sit side by side and are swiped.
 */
export function ServiceShowcase() {
  const [active, setActive] = useState(services[0].id);
  return (
    <div className="show" data-reveal>
      <ul className="show__names" role="list">
        {services.map((s) => (
          <li key={s.id}>
            <button type="button" aria-current={s.id === active ? "true" : undefined} onClick={() => setActive(s.id)}>
              <b>{s.title}</b>
              <span>{s.short}</span>
            </button>
          </li>
        ))}
      </ul>
      <ul className="show__scenes" role="list" aria-label="Nos services">
        {services.map((s) => (
          <li key={s.id} className="show__scene" data-active={s.id === active ? "" : undefined}>
            <ServiceDemo id={s.id} />
            <div className="show__foot">
              <div>
                <h3>{s.title}</h3>
                <p>{s.short}</p>
              </div>
              <div className="btn-row">
                <TLink to={quoteLink([{ service: s.id, goals: [] }])} className="btn btn--yellow" aria-label={`Demander un devis : ${s.title}`}>
                  Demander un devis <Arrow />
                </TLink>
                <TLink to={`/services#${s.id}`} className="btn btn--ghost" aria-label={`Voir le détail : ${s.title}`}>
                  Voir le détail
                </TLink>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
