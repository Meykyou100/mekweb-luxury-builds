import { brand } from "@site/config/brand";
import { business, services } from "@site/content/site";
import { TLink } from "./Transition";
import { nav } from "./Header";
import { BrandLogo } from "./BrandLogo";

/** The prerendered page may date from last year: the browser corrects it. */
const currentYear = (el: HTMLElement | null) => {
  if (el) el.textContent = String(new Date().getFullYear());
};

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div>
            <TLink to="/" className="footer__logo" aria-label={`${brand.name} — accueil`}>
              <BrandLogo />
            </TLink>
            <p style={{ marginTop: "1.25rem", maxWidth: "30ch" }}>
              {business.sector} basée à {business.city}, au Maroc. Nous accompagnons des entreprises au Maroc et partout dans le monde.
            </p>
          </div>
          <nav aria-label="Pages">
            <h3>Agence</h3>
            <ul role="list">
              {nav.map((n) => (
                <li key={n.to}>
                  <TLink to={n.to}>{n.label}</TLink>
                </li>
              ))}
              <li>
                <TLink to="/apercu">Aperçu de votre site</TLink>
              </li>
              <li>
                <TLink to="/devis">Démarrer mon projet</TLink>
              </li>
            </ul>
          </nav>
          <nav aria-label="Services">
            <h3>Services</h3>
            <ul role="list">
              {services.map((s) => (
                <li key={s.id}>
                  <TLink to={`/services#${s.id}`}>{s.title}</TLink>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h3>Contact</h3>
            <ul role="list">
              {business.phones.map((p) => (
                <li key={p.tel}>
                  <a href={`tel:${p.tel}`}>{p.display}</a>
                </li>
              ))}
              <li>
                <a href={business.whatsappQuote} target="_blank" rel="noopener noreferrer">
                  WhatsApp
                </a>
              </li>
              <li>
                <a href={`mailto:${business.email}`}>{business.email}</a>
              </li>
              <li>
                <a href={business.instagram.url} target="_blank" rel="noopener noreferrer">
                  Instagram {business.instagram.handle}
                </a>
              </li>
              <li>
                {business.city}, {business.country}
              </li>
            </ul>
          </div>
        </div>
        <div className="footer__bottom">
          <span>
            © <span ref={currentYear} suppressHydrationWarning>{new Date().getFullYear()}</span> {brand.name}. Tous droits réservés.
          </span>
          <span style={{ display: "flex", gap: "1.5rem" }}>
            <TLink to="/mentions-legales">Mentions légales</TLink>
            <TLink to="/confidentialite">Confidentialité</TLink>
          </span>
        </div>
      </div>
    </footer>
  );
}
