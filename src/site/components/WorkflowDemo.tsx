import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { prefersReducedMotion } from "@site/lib/capabilities";

/*
 * Interactive demonstration of an automated sales workflow (form → AI qualification →
 * CRM + quote → follow-up). An example flow (no real client data), stated in the footer line. Pure DOM (no WebGL), keyboard-accessible tabs, auto-play paused on hover/focus,
 * off-screen and with reduced motion.
 */

type Step = { id: string; label: string; title: string; text: string; panel: ReactNode };

const Tick = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const STEPS: Step[] = [
  {
    id: "lead",
    label: "Demande",
    title: "Un prospect remplit votre formulaire",
    text: "La demande arrive structurée : besoin, contenus, délai et coordonnées. Plus d’e-mails à déchiffrer.",
    panel: (
      <>
        <div className="wf-head">
          <span className="wf-avatar" aria-hidden="true">R</span>
          <div>
            <b>Nouvelle demande · Site web</b>
            <span>Formulaire du site · il y a 2 min</span>
          </div>
          <span className="wf-pill wf-pill--new">Nouveau</span>
        </div>
        <dl className="wf-fields">
          <div><dt>Activité</dt><dd>Restaurant · Rabat</dd></div>
          <div><dt>Besoin</dt><dd>Site vitrine + réservation en ligne</dd></div>
          <div><dt>Contenus</dt><dd>Menu, photos et horaires</dd></div>
          <div><dt>Délai</dt><dd>Lancement sous 6 semaines</dd></div>
        </dl>
      </>
    ),
  },
  {
    id: "ai",
    label: "Qualification IA",
    title: "L’IA qualifie la demande",
    text: "Type de projet, priorité et prochaine action sont proposés automatiquement. Vous gardez la décision finale.",
    panel: (
      <>
        <div className="wf-score">
          <div className="wf-ring" style={{ ["--v" as string]: 82 }} aria-label="Score de qualification : 82 sur 100">
            <b>82</b>
            <span>/100</span>
          </div>
          <div>
            <b className="wf-score__title">Prospect qualifié</b>
            <ul className="wf-tags" role="list">
              <li>Site vitrine</li>
              <li>Réservation</li>
              <li className="is-hot">Priorité haute</li>
            </ul>
          </div>
        </div>
        <ul className="wf-checks" role="list">
          <li><Tick /> Le besoin correspond au Site d’entreprise</li>
          <li><Tick /> Besoin clair et délai réaliste</li>
          <li><Tick /> Coordonnées complètes et vérifiées</li>
        </ul>
        <p className="wf-action">Action suggérée : <b>appeler aujourd’hui et préparer le devis</b></p>
      </>
    ),
  },
  {
    id: "crm",
    label: "CRM & devis",
    title: "La fiche client et le devis sont prêts",
    text: "Le contact est créé dans le CRM et un devis PDF est généré à partir de vos modèles, en un clic.",
    panel: (
      <>
        <ol className="wf-pipe" role="list">
          <li className="is-done"><span>Nouveau</span><b>12</b></li>
          <li className="is-done"><span>Qualifié</span><b>7</b></li>
          <li className="is-now"><span>Devis envoyé</span><b>4</b></li>
          <li><span>Gagné</span><b>9</b></li>
        </ol>
        <div className="wf-doc">
          <span className="wf-doc__icon" aria-hidden="true">PDF</span>
          <span className="wf-doc__txt">
            <b>Devis D-0142 · Site d’entreprise</b>
            <span>Généré automatiquement · v1</span>
          </span>
          <span className="wf-doc__amt">5 000 DH</span>
        </div>
        <p className="wf-sync"><i aria-hidden="true" /> Fiche client créée et synchronisée</p>
      </>
    ),
  },
  {
    id: "follow",
    label: "Suivi",
    title: "Les relances partent toutes seules",
    text: "Rappel programmé si le devis reste sans réponse, notification à votre équipe : aucune opportunité oubliée.",
    panel: (
      <ul className="wf-timeline" role="list">
        <li className="is-done"><span className="wf-dot"><Tick /></span><div><b>Devis envoyé par e-mail</b><span>Aujourd’hui · 09:42</span></div></li>
        <li className="is-done"><span className="wf-dot"><Tick /></span><div><b>Équipe notifiée sur WhatsApp</b><span>Aujourd’hui · 09:42</span></div></li>
        <li className="is-now"><span className="wf-dot" /><div><b>Relance automatique si pas de réponse</b><span>Programmée · J+3 à 09:00</span></div></li>
      </ul>
    ),
  },
];

const DELAY = 3800;

export function WorkflowDemo() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const uid = useId();
  const auto = !paused && visible && !prefersReducedMotion();

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!auto) return;
    const t = window.setTimeout(() => setI((n) => (n + 1) % STEPS.length), DELAY);
    return () => window.clearTimeout(t);
  }, [auto, i]);

  const select = (n: number, focus = false) => {
    const k = (n + STEPS.length) % STEPS.length;
    setI(k);
    if (focus) tabs.current[k]?.focus();
  };

  const step = STEPS[i];
  return (
    <div
      className="wf"
      ref={root}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(e) => !root.current?.contains(e.relatedTarget as Node) && setPaused(false)}
    >
      <div className="wf__top">
        <div className="wf__tabs" role="tablist" aria-label="Étapes du parcours automatisé">
          {STEPS.map((s, n) => (
            <button
              key={s.id}
              ref={(b) => void (tabs.current[n] = b)}
              role="tab"
              id={`${uid}-tab-${s.id}`}
              aria-selected={n === i}
              aria-controls={`${uid}-panel`}
              tabIndex={n === i ? 0 : -1}
              className={`wf__tab${n === i ? " is-on" : ""}${n < i ? " is-past" : ""}`}
              onClick={() => select(n)}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") select(n + 1, true);
                else if (e.key === "ArrowLeft") select(n - 1, true);
                else if (e.key === "Home") select(0, true);
                else if (e.key === "End") select(STEPS.length - 1, true);
                else return;
                e.preventDefault();
              }}
            >
              <span className="wf__num">{n + 1}</span>
              <span>{s.label}</span>
              {n === i && auto && <i className="wf__timer" style={{ animationDuration: `${DELAY}ms` }} aria-hidden="true" />}
            </button>
          ))}
        </div>
      </div>
      <div className="wf__body" role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-tab-${step.id}`}>
        <div className="wf__copy" key={`c-${step.id}`}>
          <h3>{step.title}</h3>
          <p>{step.text}</p>
        </div>
        <div className="wf__panel" key={`p-${step.id}`}>
          <div className="wf-app">
            <div className="wf-app__bar" aria-hidden="true">
              <i />
              <i />
              <i />
              <span className="wf-app__title">MekWeb CRM · Automatisations</span>
              <span className="wf-app__live">
                <em /> Synchronisé
              </span>
            </div>
            <div className="wf-app__body">{step.panel}</div>
          </div>
        </div>
      </div>
      <p className="wf__foot">Exemple de parcours automatisé, adapté ensuite à vos outils et à votre activité.</p>
    </div>
  );
}
