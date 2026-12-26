import { useEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Stage } from "@site/components/Stage";
import { MarkSvg } from "@site/components/MarkSvg";
import { TLink } from "@site/components/Transition";
import { Arrow, WhatsApp } from "@site/components/Icons";
import { CtaBand, SectionHead } from "@site/components/Blocks";
import { ProjectCard } from "@site/components/ProjectCard";
import { business, homeFaq, projects } from "@site/content/site";
import { Faq } from "@site/components/Faq";
import { GoogleRating } from "@site/components/GoogleRating";
import { PricingPreview, ProofBar, ServiceOutcomes, WhyUs } from "@site/components/HomeSections";
import { ReviewsSection } from "@site/components/Reviews";
import { photos } from "@site/content/photos";
import { Img } from "@site/components/Photo";
import { faqLd, useJsonLd } from "@site/lib/schema";
import { heroState } from "@site/three/heroState";
import { introDone } from "@site/lib/intro";
import { prefersReducedMotion } from "@site/lib/capabilities";
import { useReveal } from "@site/lib/useReveal";
import { useSeo } from "@site/lib/seo";

// The questions that matter before contacting us; the rest live on /tarifs and /contact.
const FAQ_KEYS = ["Combien coûte", "modalités de paiement", "hébergement", "Combien de temps", "textes ni mes photos", "après la mise en ligne"];
const faq = homeFaq.filter((f) => FAQ_KEYS.some((k) => f.q.includes(k)));

export default function Home() {
  useSeo({
    title: "Agence web à Rabat — Création de site internet au Maroc | MekWeb Agency",
    description:
      "MekWeb Agency, agence web à Rabat : création de sites internet dès 2 300 DH, sites vitrines, e-commerce, applications sur mesure, CRM, SEO et automatisation IA au Maroc.",
    path: "/",
  });
  const root = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLElement>(null);
  useReveal(root);
  useJsonLd("home-faq", faqLd(faq));

  // Pointer → 3D scene (no React re-render).
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      heroState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      heroState.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    heroState.intro = 0;
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: hero.current,
        start: "top top",
        end: "bottom top",
        onUpdate: (s) => void (heroState.scroll = s.progress),
      });
      if (prefersReducedMotion()) return;
      const intro = gsap
        .timeline({ delay: 0.25, paused: true })
        .from(".hero__title .line > span", { yPercent: 110, duration: 1.3, ease: "expo.out", stagger: 0.09 })
        .from(".hero [data-hero-fade]", { opacity: 0, y: 20, duration: 1, ease: "expo.out", stagger: 0.08 }, "-=0.9");
      // Hold the entrance until the opening intro lifts (resolves at once when there is none).
      introDone.then(() => intro.play());
      gsap.to(".hero__content", {
        yPercent: -18,
        opacity: 0.15,
        ease: "none",
        scrollTrigger: { trigger: hero.current, start: "top top", end: "bottom top", scrub: true },
      });
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      {/* ---------- Hero ---------- */}
      <section className="hero" ref={hero} aria-labelledby="hero-title" data-zone="hero">
        {photos.hero.name && (
          <div className="hero__photo" aria-hidden="true">
            <Img photo={{ ...photos.hero, alt: "" }} priority />
          </div>
        )}
        <Stage scene="hero" className="hero__stage" fallback={<div className="mark-fallback"><MarkSvg /></div>} />
        <div className="container hero__content">
          <h1 id="hero-title" className="hero__meta" data-hero-fade>
            <span>Agence web à {business.city}</span>
            <span>Création de sites internet au Maroc et à l’international</span>
          </h1>
          <p className="display hero-title hero__title">
            <span className="line"><span>Votre site web,</span></span>
            <span className="line"><span>votre meilleur</span></span>
            <span className="line"><span><span className="mark">commercial.</span></span></span>
          </p>
          <div className="hero__bottom">
            <div>
              <p className="lead" data-hero-fade>
                Sites vitrines, boutiques en ligne, CRM et automatisations sur mesure. Nous créons des outils digitaux qui inspirent confiance, se chargent vite et transforment vos visiteurs en demandes concrètes.
              </p>
              <div className="hero__proof" data-hero-fade>
                <GoogleRating />
              </div>
            </div>
            <div className="hero__actions" data-hero-fade>
              <div className="btn-row">
                <TLink to="/devis" className="btn btn--lg">
                  Démarrer mon projet <Arrow />
                </TLink>
                <TLink to="/realisations" className="btn btn--ghost btn--lg">
                  Voir nos réalisations
                </TLink>
              </div>
              <a className="hero__wa" href={business.whatsappQuote} target="_blank" rel="noopener noreferrer">
                <WhatsApp size={16} /> Une question&nbsp;? Écrivez-nous sur WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      <ProofBar />

      {/* ---------- Services, by business outcome ---------- */}
      <section className="section section--dark svc-band" aria-labelledby="svc-title" data-zone="services">
        <div className="container">
          <SectionHead
            eyebrow="Services"
            title={<span id="svc-title">Des solutions pensées pour vos résultats</span>}
            lead="Neuf expertises, un seul interlocuteur. Choisissez un service pour voir ce qui est inclus, nous nous occupons de la technique."
          />
          <ServiceOutcomes />
        </div>
      </section>

      {/* ---------- Featured work ---------- */}
      <section className="section section--ruled" aria-labelledby="work-title" data-zone="work">
        <div className="container">
          <SectionHead
            eyebrow="Réalisations"
            title={<span id="work-title">Nos réalisations, en ligne</span>}
            lead="Faites défiler chaque site directement dans sa carte, puis touchez-le ou cliquez pour le visiter."
          />
          <div className="projects">
            {projects.map((p) => (
              <ProjectCard key={p.slug} p={p} />
            ))}
          </div>
        </div>
      </section>

      {/* ---------- AI & automation, with an interactive demo ---------- */}
      <section className="section section--dark ai-band" aria-labelledby="ai-title" data-zone="ai">
        <Stage scene="neural" className="ai-band__stage" fallback={null} />
        <div className="container ai-band__content">
          <div className="ai-band__head">
            <div>
              <p className="eyebrow" data-reveal>
                IA & Automatisation
              </p>
              <h2 id="ai-title" data-reveal>
                Moins de tâches répétitives. <span className="yellow">Plus de clients suivis.</span>
              </h2>
            </div>
            <div data-reveal>
              <p className="lead">Voici comment une demande peut devenir un client, sans ressaisie ni oubli : formulaire, qualification par l’IA, CRM, devis et relances.</p>
              <TLink to="/ia-automatisation" className="link ai-band__link">
                Découvrir l’automatisation IA <Arrow />
              </TLink>
            </div>
          </div>
        </div>
      </section>

      <WhyUs />

      <ReviewsSection />

      <PricingPreview />

      {/* ---------- FAQ ---------- */}
      <section className="section section--ruled" aria-labelledby="faq-home">
        <div className="container grid-2" style={{ alignItems: "start" }}>
          <SectionHead
            eyebrow="Questions fréquentes"
            title={<span id="faq-home">Vos questions, nos réponses</span>}
            lead="Prix, délais, contenus, suivi : tout ce qu’il faut savoir avant de démarrer."
            split={false}
          />
          <Faq items={faq} />
        </div>
      </section>

      <CtaBand title="Parlons de votre projet." />
    </div>
  );
}
