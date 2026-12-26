import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Check } from "./Icons";
import { Obj } from "./Obj";
import type { ServiceId } from "@site/content/site";

/** What the visitor would receive, shown at work. Everything is an example, except where the label says otherwise. */
const labels: Record<ServiceId, string> = {
  vitrine: "Site réel : MN Motors",
  ecommerce: "Exemple de boutique",
  refonte: "Exemple : avant et après",
  "sur-mesure": "Exemple d’application",
  crm: "Exemple de CRM",
  ia: "Exemple d’assistant",
  seo: "Exemple de recherche",
  "design-marketing": "Nos publications, @mekwebdev.agency",
  maintenance: "Exemple de suivi",
};
const tones: Record<ServiceId, "yellow" | "ink" | "light"> = {
  vitrine: "yellow", ecommerce: "yellow", refonte: "yellow",
  "sur-mesure": "ink", crm: "ink", ia: "ink",
  seo: "light", "design-marketing": "light", maintenance: "light",
};
/** Entrance delay, in seconds. */
const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;
const Pic = ({ name, w, h, className }: { name: string; w: number; h: number; className?: string }) => (
  <img src={`/demos/${name}.webp`} width={w} height={h} alt="" loading="lazy" decoding="async" className={className} />
);
const Bar = ({ children }: { children: string }) => (
  <div className="win__bar">
    <i />
    <i />
    <i />
    <span>{children}</span>
  </div>
);

const Vitrine = () => (
  <>
    <div className="win win--site">
      <Bar>mynmotors.be</Bar>
      <div className="win__page">
        <Pic name="mn-motors-pc" w={1200} h={2850} className="roll" />
      </div>
    </div>
    <div className="tel in" style={d(0.35)}>
      <div>
        <Pic name="mn-motors-tel" w={390} h={2030} className="roll" />
      </div>
    </div>
  </>
);

const products = [["theiere", "Théière"], ["lanterne", "Lanterne"], ["bol", "Bol"], ["plaid", "Plaid"]];
const Boutique = () => (
  <>
    <div className="shop">
      {products.map(([id, name], i) => (
        <div className="shop__item in" style={d(i * 0.08)} key={id}>
          <Pic name={id} w={420} h={420} />
          <p>
            {name} <span className={i < 2 ? "is-added" : undefined}>+</span>
          </p>
        </div>
      ))}
    </div>
    <div className="cart in" style={d(0.7)}>
      <b>Votre panier</b>
      {products.slice(0, 2).map(([id, name], i) => (
        <p className="in" style={d(1.1 + i * 0.5)} key={id}>
          <Pic name={id} w={420} h={420} /> {name}
        </p>
      ))}
      <div className="swap">
        <span>Commander</span>
        <span>Commande reçue</span>
      </div>
    </div>
  </>
);

/** The old site and the new one, with a handle the visitor can drag. */
function Refonte({ still }: { still?: boolean }) {
  const [x, setX] = useState<number | null>(null);
  return (
    <div className="ba" data-held={x === null ? undefined : ""} style={x === null ? undefined : ({ "--x": `${x}%` } as CSSProperties)}>
      <div className="ba__old" aria-hidden="true">
        <b>Bienvenue sur notre site !!</b>
        <p>
          <u>Accueil</u> | <u>Nos produits</u> | <u>Galerie photo</u> | <u>Nous contacter</u>
        </p>
        <Pic name="interieur" w={1200} h={800} />
        <p>Notre société est spécialisée dans tous travaux d’aménagement intérieur. Cliquez ici pour voir nos photos.</p>
        <p>Site optimisé pour ordinateur.</p>
      </div>
      <div className="ba__new" aria-hidden="true">
        <Pic name="interieur" w={1200} h={800} />
        <p className="ba__nav">
          <b>Atelier Démo</b>
          <span>Projets</span>
          <span>Services</span>
          <span>Contact</span>
        </p>
        <strong>Des intérieurs qui vous ressemblent.</strong>
        <em>Demander un devis</em>
      </div>
      <span className="ba__tag" aria-hidden="true">Avant</span>
      <span className="ba__tag ba__tag--new" aria-hidden="true">Après</span>
      <i className="ba__line" aria-hidden="true" />
      {!still && <input type="range" min={4} max={96} value={x ?? 46} onChange={(e) => setX(Number(e.target.value))} aria-label="Comparer le site avant et après la refonte" />}
    </div>
  );
}

const blocks = [["Pose", 1, 1], ["Visite", 2, 3], ["Mesures", 3, 1], ["Atelier", 3, 3], ["Visite", 5, 2]] as const;
const Planning = () => (
  <div className="win win--app">
    <Bar>Votre application</Bar>
    <div className="app">
      <div className="app__side">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="app__main">
        <b>Planning de la semaine</b>
        <div className="week">
          {["Lun", "Mar", "Mer", "Jeu", "Ven"].map((j) => (
            <span key={j}>{j}</span>
          ))}
          {blocks.map(([name, col, row], i) => (
            <p className="in" style={{ ...d(0.15 + i * 0.1), gridColumn: col, gridRow: row + 1 }} key={i}>
              {name}
            </p>
          ))}
          <p className="week__move" style={{ gridColumn: 4, gridRow: 3 }}>
            Chantier Agdal
          </p>
        </div>
      </div>
    </div>
  </div>
);

const Crm = () => (
  <>
    <div className="crm">
      {[["Nouveau", ["Façade alu", "Cuisine sur mesure"]], ["Devis envoyé", ["Dressing"]], ["Gagné", ["Bureau", "Salle de bain"]]].map(([title, cards], i) => (
        <div key={title as string}>
          <b>{title}</b>
          {(cards as string[]).map((c, k) => (
            <p className={i === 2 && k === 0 ? "crm__move" : "in"} style={i === 2 && k === 0 ? undefined : d(0.1 + i * 0.12 + k * 0.1)} key={c}>
              {c}
              <small>{["Demande du site", "Devis en PDF", "Projet lancé"][i]}</small>
            </p>
          ))}
        </div>
      ))}
    </div>
    <div className="demo__obj demo__obj--crm in" style={d(0.9)}>
      <Obj name="document" sizes="180px" />
    </div>
  </>
);

const Assistant = () => (
  <>
    <div className="chat">
      <header>
        <b>Votre assistant</b>
        <span>Répond la nuit et le week-end</span>
      </header>
      <p className="in" style={d(0.3)}>Bonjour, vous êtes ouverts samedi&nbsp;?</p>
      <p className="is-ai in" style={d(1.2)}>Oui, de 9 h à 13 h. Voulez-vous réserver&nbsp;?</p>
      <p className="in" style={d(2.1)}>Oui, à 10 h</p>
    </div>
    <div className="slot in" style={d(2.9)}>
      <Obj name="calendrier" sizes="90px" />
      <p>
        <b>Samedi, 10 h</b>
        <span>Ajouté à votre agenda</span>
      </p>
    </div>
  </>
);

const Google = () => (
  <>
    <div className="find">
      <div className="find__bar">
        <span>menuisier à rabat</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m15.5 15.5 5 5" />
        </svg>
      </div>
      <ul>
        <li className="find__you">
          <b>Votre entreprise</b>
          <span>Menuiserie à Rabat. Projets, avis, devis.</span>
        </li>
        {[62, 74, 55].map((w) => (
          <li className="find__other" key={w}>
            <i style={{ width: `${w - 24}%` }} />
            <i style={{ width: `${w}%` }} />
          </li>
        ))}
      </ul>
    </div>
    <div className="demo__obj demo__obj--seo in" style={d(0.5)}>
      <Obj name="seo" sizes="200px" />
    </div>
  </>
);

const Posts = () => (
  <>
    <div className="posts-demo">
      {[1, 2, 6, 3, 4, 5].map((n, i) => (
        <Pic key={n} name={`post-${n}`} w={360} h={n === 1 || n === 6 ? 450 : 480} className={`in in--${i}`} />
      ))}
    </div>
    <div className="demo__obj demo__obj--insta in" style={d(0.8)}>
      <Obj name="instagram" sizes="200px" />
    </div>
  </>
);

const Suivi = () => (
  <>
    <div className="care">
      <header>
        <b>Votre site</b>
        <span>En ligne</span>
      </header>
      {["Sauvegarde faite", "Mises à jour installées", "Sécurité vérifiée", "Vitesse contrôlée"].map((t, i) => (
        <p className="in" style={d(0.3 + i * 0.35)} key={t}>
          <Check size={16} /> {t}
        </p>
      ))}
    </div>
    <div className="care__talk">
      <p className="in" style={d(1.9)}>Pouvez-vous changer nos horaires&nbsp;?</p>
      <p className="is-us in" style={d(2.7)}>C’est fait, vérifiez.</p>
    </div>
    <div className="demo__obj demo__obj--care in" style={d(0.6)}>
      <Obj name="maintenance" sizes="200px" />
    </div>
  </>
);

/** `still`: nothing inside reacts to touch, so a finger can swipe over it. */
export function ServiceDemo({ id, still }: { id: ServiceId; still?: boolean }) {
  const root = useRef<HTMLElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const scene = {
    vitrine: <Vitrine />, ecommerce: <Boutique />, refonte: <Refonte still={still} />,
    "sur-mesure": <Planning />, crm: <Crm />, ia: <Assistant />,
    seo: <Google />, "design-marketing": <Posts />, maintenance: <Suivi />,
  }[id];
  return (
    <figure ref={root} className="demo-box">
      <div className="demo" data-tone={tones[id]} data-on={on ? "" : undefined} aria-hidden={id === "refonte" && !still ? undefined : true}>
        <div className="demo__stage">{scene}</div>
      </div>
      <figcaption>{labels[id]}</figcaption>
    </figure>
  );
}
