import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Obj } from "./Obj";
import type { ServiceId } from "@site/content/site";

/** What the visitor would receive, shown at work. Everything is an example, except where the label says otherwise. */
const labels: Record<ServiceId, string> = {
  vitrine: "Site réel : MN Motors",
  ia: "Exemple d’assistant",
  crm: "Exemple de CRM",
};
const tones: Record<ServiceId, "yellow" | "ink"> = { vitrine: "yellow", ia: "ink", crm: "ink" };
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

export function ServiceDemo({ id }: { id: ServiceId }) {
  const root = useRef<HTMLElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const scene = { vitrine: <Vitrine />, ia: <Assistant />, crm: <Crm /> }[id];
  return (
    <figure ref={root} className="demo-box">
      <div className="demo" data-tone={tones[id]} data-on={on ? "" : undefined} aria-hidden="true">
        <div className="demo__stage">{scene}</div>
      </div>
      <figcaption>{labels[id]}</figcaption>
    </figure>
  );
}
