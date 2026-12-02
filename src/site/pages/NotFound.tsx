import { TLink } from "@site/components/Transition";
import { Arrow } from "@site/components/Icons";
import { useSeo } from "@site/lib/seo";

export default function NotFound() {
  useSeo({ title: "Page introuvable", description: "Cette page n’existe pas.", path: "/404", noindex: true });
  return (
    <section className="nf">
      <div className="container">
        <b aria-hidden="true">404</b>
        <h1 style={{ fontSize: "var(--fs-xl)", marginTop: "1rem" }}>Cette page n’existe pas.</h1>
        <div className="btn-row" style={{ justifyContent: "center", marginTop: "2rem" }}>
          <TLink to="/devis" className="btn btn--lg">
            Démarrer mon projet <Arrow />
          </TLink>
          <TLink to="/" className="btn btn--ghost btn--lg">
            Retour à l’accueil
          </TLink>
        </div>
      </div>
    </section>
  );
}
