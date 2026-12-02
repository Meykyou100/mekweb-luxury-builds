import type { CSSProperties } from "react";
import { techGroups } from "@site/content/tech";

/** Near-black logos (Next.js, Three.js…) would vanish in dark mode: they follow the text colour instead. */
function isDark(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 60;
}

/** Technologies organised by role: one card per group, logos in brand colour. */
export function TechStack() {
  return (
    <div className="tech-grid">
      {techGroups.map((g, gi) => (
        <section key={g.title} className="tech-card" data-reveal aria-labelledby={`tech-g${gi}`}>
          <header className="tech-card__head">
            <span className="tech-card__n" aria-hidden="true">
              {String(gi + 1).padStart(2, "0")}
            </span>
            <h3 id={`tech-g${gi}`}>{g.title}</h3>
          </header>
          <p className="tech-card__text">{g.text}</p>
          <ul className="tech-card__list" role="list">
            {g.items.map((tech) => (
              <li key={tech.name} className="tech-item" style={{ "--c": isDark(tech.hex) ? "currentColor" : tech.hex } as CSSProperties}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={tech.path} />
                </svg>
                {tech.name}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
