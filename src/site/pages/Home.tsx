import { useEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Stage } from "@site/components/Stage";
import { MarkSvg } from "@site/components/MarkSvg";
import { TLink } from "@site/components/Transition";
import { Arrow, Check, WhatsApp } from "@site/components/Icons";
import { CtaBand, SectionHead } from "@site/components/Blocks";
import { ProjectMedia } from "@site/components/CaseMedia";
import { business, caseStudies, homeFaq, localSeo, process } from "@site/content/site";
import { TechStack } from "@site/components/TechStack";
import { Faq } from "@site/components/Faq";
import { GoogleRating } from "@site/components/GoogleRating";
import { PricingPreview, ProofBar, ServiceOutcomes, SocialProof, WhyUs } from "@site/components/HomeSections";
import { WorkflowDemo } from "@site/components/WorkflowDemo";
import { photos } from "@site/content/photos";
import { Img, PhotoBand } from "@site/components/Photo";
import { faqLd, useJsonLd } from "@site/lib/schema";
import { heroState } from "@site/three/heroState";
import { introDone } from "@site/lib/intro";
import { prefersReducedMotion } from "@site/lib/capabilities";
import { useReveal } from "@site/lib/useReveal";
import { useSeo } from "@site/lib/seo";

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
  useJsonLd("home-faq", faqLd(homeFaq));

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
              <a className="hero__wa" href={business.whatsapp} target="_blank" rel="noopener noreferrer">
                <WhatsApp size={16} /> Une question&nbsp;? Écrivez-nous sur WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      <ProofBar />

      {/* ---------- Services, by business outcome ---------- */}
      <section className="section" aria-labelledby="svc-title" data-zone="services">
        <div className="container">
          <SectionHead
            eyebrow="Services"
            title={<span id="svc-title">Des solutions pensées pour vos résultats</span>}
            lead="Neuf expertises, un seul interlocuteur. Choisissez ce que vous voulez obtenir : nous nous occupons de la technique."
          />
          <ServiceOutcomes />
        </div>
      </section>

      {/* ---------- Featured work ---------- */}
      <section className="section section--ruled" aria-labelledby="work-title" data-zone="work">
        <div className="container">
          <SectionHead
            eyebrow="Réalisations"
            title={<span id="work-title">Notre savoir-faire, en production</span>}
            lead="Nos propres outils, conçus et utilisés au quotidien. Les projets clients seront présentés ici avec l’accord de chacun."
          />
          <div className="features">
            {caseStudies.map((c, n) => (
              <article key={c.slug} className={`feature${n % 2 ? " feature--alt" : ""}`} aria-labelledby={`feature-${c.slug}`}>
                <TLink to={`/realisations/${c.slug}`} className="feature__media" aria-label={`Voir l’étude de cas : ${c.title}`} data-reveal>
                  <ProjectMedia c={c} />
                  {n === 0 && (
                    <span className="feature__status">
                      <i aria-hidden="true" /> En production
                    </span>
                  )}
                </TLink>
                <div className="feature__body">
                  <div className="feature__intro" data-reveal>
                    <p className="feature__meta">
                      <span className="case__tag">{c.kind}</span>
                      <span>{c.year}</span>
                    </p>
                    <h3 id={`feature-${c.slug}`}>{c.title}</h3>
                    <p className="lead">{c.summary}</p>
                    <div className="btn-row">
                      <TLink to={`/realisations/${c.slug}`} className="btn btn--ghost">
                        Voir l’étude de cas <Arrow />
                      </TLink>
                    </div>
                  </div>
                  <dl className="feature__facts" data-reveal>
                    <div>
                      <dt>Le besoin</dt>
                      <dd>{c.challenge}</dd>
                    </div>
                    <div>
                      <dt>Livrables</dt>
                      <dd>
                        <ul className="checklist" role="list">
                          {c.solution.map((d) => (
                            <li key={d}>
                              <Check /> {d}
                            </li>
                          ))}
                        </ul>
                      </dd>
                    </div>
                  </dl>
                </div>
              </article>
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
          <div data-reveal>
            <WorkflowDemo />
          </div>
        </div>
      </section>

      <WhyUs />

      {/* ---------- Process ---------- */}
      <section className="section section--ruled" aria-labelledby="process-title">
        <div className="container">
          <SectionHead eyebrow="Méthode" title={<span id="process-title">Un processus simple et transparent</span>} lead="Vous savez à chaque étape ce qui est fait, ce qui reste à faire et ce que cela coûte." />
          <ol className="steps" role="list">
            {process.map((p) => (
              <li className="step" key={p.step} data-reveal>
                <span className="step__n" aria-hidden="true">
                  {p.step}
                </span>
                <div>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <SocialProof />

      <PricingPreview />

      {/* ---------- Technologies ---------- */}
      <section className="section section--ruled" aria-labelledby="tech-title">
        <div className="container">
          <SectionHead
            eyebrow="Technologies"
            title={<span id="tech-title">Des outils fiables, choisis pour durer</span>}
            lead="Nous choisissons la technologie selon votre projet : rapide, sécurisée, maintenue et facile à faire évoluer."
          />
          <TechStack />
        </div>
      </section>

      <PhotoBand photo={photos.band} eyebrow={`${business.city} · Maroc`} title="Des sites pensés au Maroc, conçus pour être vus partout." />

      {/* ---------- Local SEO ---------- */}
      <section className="section" aria-labelledby="local-title">
        <div className={`container ${photos.studio.name ? "grid-2" : ""}`} style={{ alignItems: "center" }}>
          <div>
            <p className="eyebrow" data-reveal>
              Agence web au Maroc
            </p>
            <h2 id="local-title" className="local__title" data-reveal>
              {localSeo.title}
            </h2>
            <div className="local__text" data-reveal>
              {localSeo.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <ul className="local__tags" role="list" data-reveal>
              {localSeo.keywords.map((k) => (
                <li key={k}>{k}</li>
              ))}
            </ul>
          </div>
          {photos.studio.name && (
            <div className="local__photo" data-reveal>
              <Img photo={photos.studio} sizes="(min-width: 900px) 50vw, 100vw" />
            </div>
          )}
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section className="section section--ruled" aria-labelledby="faq-home">
        <div className="container grid-2" style={{ alignItems: "start" }}>
          <SectionHead
            eyebrow="Questions fréquentes"
            title={<span id="faq-home">Vos questions, nos réponses</span>}
            lead="Prix, délais, contenus, suivi : tout ce qu’il faut savoir avant de démarrer."
            split={false}
          />
          <Faq items={homeFaq} />
        </div>
      </section>

      <CtaBand title="Parlons de votre projet." />
    </div>
  );
}
