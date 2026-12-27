import { useId } from "react";
import { french } from "@site/lib/french";

export type FaqItem = { q: string; a: string };

/**
 * Shared FAQ accordion. Native <details>: works without JS, crawlers read every
 * answer, and the shared `name` keeps one question open at a time (where supported).
 * The open/close height animation is pure CSS (::details-content), ignored by older browsers.
 */
export function Faq({ items }: { items: FaqItem[] }) {
  const group = useId();
  return (
    <div className="faq" data-reveal>
      {items.map((f, i) => (
        <details key={f.q} name={group}>
          <summary>
            <span className="faq__n" aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="faq__q">{french(f.q)}</span>
            <span className="faq__icon" aria-hidden="true" />
          </summary>
          <div className="faq__a">
            {f.a.split("\n\n").map((para) => (
              <p key={para.slice(0, 24)}>{french(para)}</p>
            ))}
          </div>
        </details>
      ))}
    </div>
  );
}
