import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { prefersReducedMotion } from "@site/lib/capabilities";

/*
 * Interactive demonstration of an automated sales workflow (form → AI qualification →
 * CRM + quote → follow-up). Illustrative only: the data is fictitious and labelled as
 * such. Pure DOM (no WebGL), keyboard-accessible tabs, auto-play paused on hover/focus,
 * off-screen and with reduced motion.
 */

type Step = { id: string; label: string; title: string; text: string; panel: ReactNode };

const STEPS: Step[] = [
  {
    id: "lead",
    label: "Demande",
    title: "Un prospect remplit votre formulaire",
    text: "La demande arrive structurée : besoin, budget, délai et coordonnées. Plus d’e-mails à déchiffrer.",
    panel: (
      <div className="wf-card">
        <p className="wf-card__kicker">Nouvelle demande · site web</p>
        <dl className="wf-fields">
          <div><dt>Entreprise</dt><dd>Restaurant (exemple)</dd></div>
          <div><dt>Besoin</dt><dd>Site vitrine + réservation en ligne</dd></div>
          <div><dt>Budget</dt><dd>5 000 – 10 000 DH</dd></div>
          <div><dt>Ville</dt><dd>Rabat</dd></div>
        </dl>
      </div>
    ),
  },
  {
    id: "ai",
    label: "Qualification IA",
    title: "L’IA qualifie la demande",
    text: "Type de projet, priorité et prochaine action sont proposés automatiquement. Vous gardez la décision finale.",
    panel: (
      <div className="wf-card">
        <p className="wf-card__kicker">Analyse automatique</p>
        <ul className="wf-tags" role="list">
          <li>Site vitrine</li>
          <li>Réservation</li>
          <li className="is-hot">Priorité haute</li>
        </ul>
        <div className="wf-meter" aria-hidden="true"><i style={{ width: "82%" }} /></div>
        <p className="wf-note">Prochaine action suggérée : rappeler le prospect et préparer le devis.</p>
      </div>
    ),
  },
  {
    id: "crm",
    label: "CRM & devis",
    title: "La fiche client et le devis sont prêts",
    text: "Le contact est créé dans le CRM et un devis PDF est généré à partir de vos modèles, en un clic.",
    panel: (
      <div className="wf-card">
        <p className="wf-card__kicker">CRM · Pipeline</p>
        <ol className="wf-pipe" role="list">
          <li className="is-done">Nouveau</li>
          <li className="is-done">Qualifié</li>
          <li className="is-now">Devis envoyé</li>
          <li>Gagné</li>
        </ol>
        <div className="wf-doc">
          <span className="wf-doc__icon" aria-hidden="true">PDF</span>
          <span><b>Devis D-0142</b> · version 1</span>
        </div>
      </div>
    ),
  },
  {
    id: "follow",
    label: "Suivi",
    title: "Les relances partent toutes seules",
    text: "Rappel programmé si le devis reste sans réponse, notification à votre équipe : aucune opportunité oubliée.",
    panel: (
      <div className="wf-card">
        <p className="wf-card__kicker">Automatisations</p>
        <ul className="wf-timeline" role="list">
          <li><b>J+0</b> Devis envoyé par e-mail</li>
          <li><b>J+0</b> Notification à l’équipe</li>
          <li className="is-now"><b>J+3</b> Relance automatique programmée</li>
        </ul>
      </div>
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
        <p className="wf__badge">Démonstration · données fictives</p>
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
          {step.panel}
        </div>
      </div>
    </div>
  );
}
