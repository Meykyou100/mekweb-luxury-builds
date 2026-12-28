import { createContext, useContext, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { WhatsApp } from "@site/components/Icons";
import { blend, fit, hexOf, tradeOf, type Preview, type TradeId } from "@site/content/apercu";
import { prefersReducedMotion } from "@site/lib/capabilities";

/**
 * The visitor's future site, in miniature. Sizes are written in the pixels of a real screen
 * (1280 wide for "pc", 390 for "tel") times --u, so it is the same page at any size (apercu-sites.css).
 * It works like a site: menus move inside it, and a booking is sent. Nothing leaves the page:
 * `onSend` lets /apercu show what the owner would receive.
 */
export type Sent = { title: string; text: string };
/** The visitor's logo, read on their own device. `light`: drawn to be put on a dark background. */
export type Logo = { url: string; light: boolean };
type Site = { name: string; city: string };
type Link = [label: string, part: string];

const Shown = createContext<{ tel: boolean; full: boolean; logo?: Logo; send: (s: Sent) => void }>({ tel: false, full: false, send: () => {} });

/** Moves to a part of the site, inside its own window. */
function goTo(e: MouseEvent<HTMLElement>, part: string) {
  const view = e.currentTarget.closest(".apercu__view");
  const target = view?.querySelector(`[data-part="${part}"]`);
  if (!view || !target) return;
  view.scrollTo({ top: view.scrollTop + target.getBoundingClientRect().top - view.getBoundingClientRect().top, behavior: prefersReducedMotion() ? "auto" : "smooth" });
}
const Go = ({ to, className, children }: { to: string; className?: string; children: ReactNode }) => (
  <button type="button" className={className} onClick={(e) => goTo(e, to)}>
    {children}
  </button>
);

const Brand = ({ name }: { name: string }) => {
  const { logo } = useContext(Shown);
  return logo ? (
    <span className="ap-logo" data-light={logo.light || undefined}>
      <img src={logo.url} alt={name} />
    </span>
  ) : (
    <b dir="auto">{name}</b>
  );
};
const Nav = ({ name, links, action }: { name: string; links: Link[]; action: Link }) => {
  const { tel } = useContext(Shown);
  const [open, setOpen] = useState(false);
  // on a computer the button already leads there
  const list = links.filter(([, part]) => tel || part !== action[1]).map(([label, part]) => (
    <Go key={part} to={part}>
      {label}
    </Go>
  ));
  return (
    <div className="ap-nav">
      <Brand name={name} />
      {tel ? (
        <>
          <button type="button" className="ap-burger" aria-expanded={open} aria-label="Menu du site" onClick={() => setOpen(!open)}>
            <i />
            <i />
          </button>
          {open && (
            <div className="ap-menu" onClick={() => setOpen(false)}>
              {list}
            </div>
          )}
        </>
      ) : (
        <>
          <span className="ap-nav__links">{list}</span>
          <Go to={action[1]} className="ap-nav__go">
            {action[0]}
          </Go>
        </>
      )}
    </div>
  );
};
const Foot = ({ name, city, children }: Site & { children?: ReactNode }) => (
  <div className="ap-foot">
    <Brand name={name} />
    <span>{city ? `Votre adresse, ${city}` : "Votre adresse"}</span>
    <span>Votre téléphone</span>
    <span>{children ?? "Vos horaires"}</span>
  </div>
);

/** Width and height of the pictures in /public/apercu. Each has a small copy: <name>-560.webp. */
const pictures = {
  plat: [1000, 1000], dessert: [640, 640], chef: [760, 977],
  "restaurant-salle": [1024, 1024], "restaurant-tajine": [900, 900], "restaurant-salade": [900, 900],
  "riad-hero": [1280, 832], "riad-chambre": [1024, 1024], "riad-terrasse": [1024, 1024], "riad-table": [1000, 1000],
  "beaute-hero": [960, 1045], "beaute-cheveux": [779, 717], "beaute-ongles": [900, 900], "beaute-soin": [900, 900], "beaute-maquillage": [900, 900], "beaute-salon": [1024, 850],
  "medical-medecin": [1024, 1024], "medical-salle": [1024, 1024],
  "artisan-portrait": [1024, 1024], "artisan-cuivre": [900, 702], "artisan-bois": [900, 900], "artisan-chantier": [900, 900],
  "interieur-hero": [1200, 800], "interieur-cuisine": [1024, 1024], "interieur-chambre": [1024, 1024], "interieur-matieres": [1024, 1024],
  "voitures-hero": [1408, 800], "voitures-berline": [900, 396], "voitures-suv": [900, 432], "voitures-citadine": [900, 432], "voitures-interieur": [1000, 1000], "voitures-cles": [1000, 1000],
  "sport-hero": [1408, 832], "sport-cours": [900, 900], "sport-boxe": [900, 900], "sport-salle": [1024, 1024],
} as const;
type Picture = keyof typeof pictures;
/** `part`: the share of the site's width it covers. `first`: seen as soon as the site opens. */
const Pic = ({ name, part = 1, first, className }: { name: Picture; part?: number; first?: boolean; className?: string }) => {
  const { tel, full } = useContext(Shown);
  const [w, h] = pictures[name];
  const sizes = tel ? (full ? "100vw" : "300px") : full ? `${Math.round(part * 100)}vw` : `${Math.round(part * 900)}px`;
  return <img className={className} src={`/apercu/${name}.webp`} srcSet={`/apercu/${name}-560.webp 560w, /apercu/${name}.webp ${w}w`} sizes={sizes} width={w} height={h} alt="" decoding="async" loading={first ? undefined : "lazy"} />;
};
const inCity = (what: string, city: string) => (city ? `${what} à ${city}` : what);

type Group = { label: string; options: string[]; start?: number };
/** A short request: one answer per line, then a button that sends it. */
function Ask({ groups, button, sent }: { groups: Group[]; button: string; sent: (answers: string[]) => Sent }) {
  const { send } = useContext(Shown);
  const [picked, setPicked] = useState(groups.map((g) => g.start ?? 0));
  const [done, setDone] = useState(false);
  return (
    <div className="ap-ask">
      {groups.map((g, i) => (
        <div key={g.label} role="group" aria-label={g.label}>
          <p className="ap-ask__label">{g.label}</p>
          <p className="ap-slots">
            {g.options.map((o, n) => (
              <button
                key={o}
                type="button"
                aria-pressed={picked[i] === n}
                onClick={() => {
                  setPicked(picked.map((x, j) => (j === i ? n : x)));
                  setDone(false);
                }}
              >
                {o}
              </button>
            ))}
          </p>
        </div>
      ))}
      <button
        type="button"
        className="ap-btn"
        onClick={() => {
          setDone(true);
          send(sent(groups.map((g, i) => g.options[picked[i]])));
        }}
      >
        {done ? "Demande envoyée" : button}
      </button>
    </div>
  );
}

/* ---------- Restaurant ---------- */
const menu: { label: string; picture: Picture; dishes: [string, string][] }[] = [
  { label: "Entrées", picture: "restaurant-salade", dishes: [["Burrata et figues", "Herbes fraîches, huile d’olive"], ["Briouates au fromage", "Miel et thym"], ["Salade de saison", "Selon le marché du matin"]] },
  { label: "Plats", picture: "restaurant-tajine", dishes: [["Tajine d’agneau", "Pruneaux et amandes grillées"], ["Poisson du jour", "Sauce safranée, palourdes"], ["Grillades au charbon", "Légumes rôtis"]] },
  { label: "Desserts", picture: "dessert", dishes: [["Oranges à la cannelle", "Glace à la fleur d’oranger"], ["Pastilla au lait", "Amandes et eau de rose"], ["Thé à la menthe", "Servi à table"]] },
];
const Restaurant = ({ name, city }: Site) => {
  const [open, setOpen] = useState(1);
  return (
    <>
      <div className="re-hero">
        <div className="re-hero__text">
          <Nav name={name} links={[["La salle", "salle"], ["Carte", "carte"], ["Réserver", "reserver"]]} action={["Réserver", "reserver"]} />
          <p className="ap-name" dir="auto">{name}</p>
          <p className="re-hero__lead">{inCity("Restaurant", city)}. Une cuisine de saison, servie midi et soir.</p>
          <Go to="reserver" className="ap-btn">Réserver une table</Go>
        </div>
        <Pic name="plat" part={0.5} first />
      </div>
      <div className="re-room" data-part="salle">
        <Pic name="restaurant-salle" className="ap-drift" />
        <p className="ap-title">Des arcades, des bougies, et votre table au calme.</p>
      </div>
      <div className="re-menu" data-part="carte">
        <div>
          <p className="ap-title">À la carte</p>
          <p className="re-tabs">
            {menu.map((m, i) => (
              <button key={m.label} type="button" aria-pressed={i === open} onClick={() => setOpen(i)}>{m.label}</button>
            ))}
          </p>
        </div>
        <ul role="list" key={open}>
          {menu[open].dishes.map(([dish, with_]) => (
            <li key={dish}>{dish}<span>{with_}</span></li>
          ))}
        </ul>
        <Pic name={menu[open].picture} part={0.35} key={menu[open].picture} />
      </div>
      <div className="re-book" data-part="reserver">
        <Pic name="chef" part={0.45} />
        <div>
          <p className="ap-title">Une table ce soir&nbsp;?</p>
          <Ask
            groups={[{ label: "Combien serez-vous ?", options: ["2", "3", "4", "6"] }, { label: "À quelle heure ?", options: ["19:30", "20:00", "20:30", "21:00"], start: 1 }]}
            button="Demander cette table"
            sent={([people, hour]) => ({ title: "Nouvelle réservation", text: `Table pour ${people}, ce soir à ${hour}.` })}
          />
        </div>
      </div>
      <Foot name={name} city={city} />
    </>
  );
};

/* ---------- Riad ---------- */
const Riad = ({ name, city }: Site) => (
  <>
    <div className="ri-hero">
      <Pic name="riad-hero" first />
      <Nav name={name} links={[["Chambres", "chambres"], ["La table", "table"], ["Réserver", "reserver"]]} action={["Réserver", "reserver"]} />
      <div className="ri-hero__text">
        <p className="ap-name" dir="auto">{name}</p>
        <p>{inCity("Maison d’hôtes", city)}</p>
        <Go to="reserver" className="ap-btn">Voir les disponibilités</Go>
      </div>
    </div>
    <p className="ri-say">Une porte discrète, un patio, et le bruit de l’eau.</p>
    <div className="ri-rooms" data-part="chambres">
      <div>
        <Pic name="riad-chambre" part={0.55} className="ap-drift" />
        <p><b>Chambre Patio</b>Tadelakt, cèdre sculpté, fenêtre sur la cour.</p>
      </div>
      <div>
        <Pic name="riad-terrasse" part={0.4} className="ap-drift" />
        <p><b>Suite Terrasse</b>Le soir, la médina à vos pieds.</p>
      </div>
    </div>
    <div className="ri-table" data-part="table">
      <Pic name="riad-table" part={0.5} />
      <div>
        <p className="ap-title">Le petit-déjeuner attend votre réveil.</p>
        <p>Pain chaud, miel, olives et thé à la menthe, sur la terrasse ou dans le patio.</p>
      </div>
    </div>
    <div className="ri-book" data-part="reserver">
      <p className="ap-title">Votre séjour</p>
      <Ask
        groups={[{ label: "Votre chambre", options: ["Chambre Patio", "Suite Terrasse"] }, { label: "Combien de nuits ?", options: ["1", "2", "3", "5"], start: 1 }, { label: "Vous venez", options: ["À deux", "En famille", "Entre amis"] }]}
        button="Demander ce séjour"
        sent={([room, nights, who]) => ({ title: "Nouvelle demande de séjour", text: `${room}, ${nights} nuit${nights === "1" ? "" : "s"}, ${who.toLowerCase()}.` })}
      />
    </div>
    <Foot name={name} city={city}>Réception ouverte jour et nuit</Foot>
  </>
);

/* ---------- Beauty salon ---------- */
const care: [string, Picture][] = [["Coiffure", "beaute-cheveux"], ["Manucure", "beaute-ongles"], ["Soin du visage", "beaute-soin"], ["Maquillage", "beaute-maquillage"]];
const Beaute = ({ name, city }: Site) => {
  const [shade, setShade] = useState(5);
  return (
    <>
      <div className="be-hero">
        <Nav name={name} links={[["Prestations", "prestations"], ["Nuancier", "nuancier"], ["Rendez-vous", "reserver"]]} action={["Rendez-vous", "reserver"]} />
        <div className="be-hero__text">
          <p className="ap-name" dir="auto">{name}</p>
          <p>{inCity("Coiffure, ongles et soins", city)}. Un moment pour vous, sans regarder l’heure.</p>
          <Go to="reserver" className="ap-btn">Prendre rendez-vous</Go>
        </div>
        <Pic name="beaute-hero" part={0.5} first />
      </div>
      <div className="be-care" data-part="prestations">
        {care.map(([label, picture]) => (
          <Go key={label} to="reserver">
            <Pic name={picture} part={0.25} />
            <span>{label}</span>
          </Go>
        ))}
      </div>
      <div className="be-room">
        <Pic name="beaute-salon" part={0.6} className="ap-drift" />
        <div>
          <p className="ap-title">Entrez, installez-vous.</p>
          <p>Un fauteuil, un café, et une seule personne qui s’occupe de vous du début à la fin.</p>
        </div>
      </div>
      <div className="be-shades" data-part="nuancier">
        <p className="ap-title">Quelle teinte cette semaine&nbsp;?</p>
        <p className="be-nails">
          {Array.from({ length: 9 }, (_, i) => (
            <button key={i} type="button" aria-label={`Teinte ${i + 1}`} aria-pressed={i === shade} onClick={() => setShade(i)} style={{ "--i": i } as CSSProperties} />
          ))}
        </p>
      </div>
      <div className="be-book" data-part="reserver">
        <p className="ap-title">Votre moment</p>
        <Ask
          groups={[{ label: "La prestation", options: care.map(([label]) => label) }, { label: "Le jour", options: ["Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"], start: 2 }]}
          button="Demander ce rendez-vous"
          sent={([what, day]) => ({ title: "Nouveau rendez-vous", text: `${what}, ${day.toLowerCase()}. Teinte ${shade + 1}.` })}
        />
      </div>
      <Foot name={name} city={city} />
    </>
  );
};

/* ---------- Medical practice ---------- */
const free = [[1, 2, 4], [0, 3], [1, 2, 3, 4], [0, 4], [1, 3]];
const days = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi"];
const hours = ["09:00", "09:30", "10:00", "11:00", "15:30"];
const Medical = ({ name, city }: Site) => {
  const { send } = useContext(Shown);
  const [slot, setSlot] = useState("2-2");
  return (
    <>
      <Nav name={name} links={[["Rendez-vous", "reserver"], ["Votre visite", "visite"], ["Accès", "acces"]]} action={["Prendre rendez-vous", "reserver"]} />
      <div className="me-hero">
        <div className="me-hero__text">
          <p className="ap-name" dir="auto">{name}</p>
          <p>{inCity("Cabinet médical", city)}. Prenez rendez-vous en ligne, sans attendre au téléphone.</p>
          <Go to="reserver" className="ap-btn">Voir les créneaux</Go>
          <small>En cas d’urgence, appelez les secours.</small>
        </div>
        <Pic name="medical-medecin" part={0.55} first />
      </div>
      <div className="me-book" data-part="reserver">
        <div>
          <p className="ap-title">Choisissez votre créneau</p>
          <p>Un rappel part la veille sur le téléphone du patient.</p>
        </div>
        <div className="me-week">
          {days.map((day, d) => (
            <div key={day} role="group" aria-label={day}>
              <span>{day.slice(0, 3)}</span>
              {hours.map((h, i) =>
                free[d].includes(i) ? (
                  <button
                    key={h}
                    type="button"
                    aria-pressed={slot === `${d}-${i}`}
                    onClick={() => {
                      setSlot(`${d}-${i}`);
                      send({ title: "Nouveau rendez-vous", text: `${day} à ${h}, première consultation.` });
                    }}
                  >
                    {h}
                  </button>
                ) : (
                  <s key={h}>{h}</s>
                ),
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="me-visit" data-part="visite">
        <Pic name="medical-salle" part={0.45} className="ap-drift" />
        <div>
          <p className="ap-title">Avant votre visite</p>
          <ul role="list">
            <li><b>Votre carte d’identité</b>Pour ouvrir ou retrouver votre dossier.</li>
            <li><b>Votre carte d’assurance</b>Pour préparer votre remboursement.</li>
            <li><b>Vos derniers examens</b>Analyses, radios et ordonnances en cours.</li>
          </ul>
        </div>
      </div>
      <div className="me-map" data-part="acces">
        <svg viewBox="0 0 640 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <path d="M-10 92 260 70 420 130 660 96M-10 214 180 196 330 236 660 190M120-10 150 310M300-10 268 70 330 236 340 310M500-10 470 116 520 310" />
          <path className="me-map__way" d="M134 130 143 200 330 236" />
          <circle cx="330" cy="236" r="13" />
        </svg>
        <div>
          <p className="ap-title">Venir au cabinet</p>
          <p>L’itinéraire s’ouvre dans l’application de votre téléphone.</p>
        </div>
      </div>
      <Foot name={name} city={city} />
    </>
  );
};

/* ---------- Craftsman ---------- */
const jobs: [string, string, Picture][] = [
  ["Installation", "Posé, testé, expliqué.", "artisan-cuivre"],
  ["Fabrication", "Du bois choisi avec vous.", "artisan-bois"],
  ["Rénovation", "Un chantier rangé chaque soir.", "artisan-chantier"],
];
const Artisan = ({ name, city }: Site) => (
  <>
    <div className="ar-hero">
      <Nav name={name} links={[["Services", "services"], ["WhatsApp", "photo"], ["Devis", "devis"]]} action={["Devis gratuit", "devis"]} />
      <p className="ar-hero__big">Devis clair, travail propre.</p>
      <div className="ar-hero__row">
        <p>{city ? `Installation, réparation et rénovation à ${city} et autour.` : "Installation, réparation et rénovation près de chez vous."}</p>
        <Go to="devis" className="ap-btn">Demander un devis</Go>
      </div>
      <Pic name="artisan-portrait" part={0.45} first />
      <div className="ar-tape" aria-hidden="true">
        <p>
          {Array.from({ length: 13 }, (_, i) => (
            <span key={i}>{(i + 1) * 10}</span>
          ))}
        </p>
      </div>
    </div>
    <div className="ar-list" data-part="services">
      {jobs.map(([label, text, picture]) => (
        <div key={label}>
          <Pic name={picture} part={0.33} />
          <p><b>{label}</b>{text}</p>
        </div>
      ))}
    </div>
    <div className="ar-chat" data-part="photo">
      <div>
        <p className="ap-title">Une photo suffit.</p>
        <p>Envoyez-la sur WhatsApp : vous recevez une première réponse et un devis.</p>
      </div>
      <div className="ar-chat__box">
        <p>Bonjour, le robinet de la cuisine fuit.</p>
        <p className="is-me">Bonjour, bien reçu. Est-ce qu’il goutte aussi quand il est fermé&nbsp;?</p>
        <p>Oui, toute la nuit.</p>
        <p className="is-me">Je passe demain matin, ça vous va&nbsp;?</p>
      </div>
    </div>
    <div className="ar-ask" data-part="devis">
      <p className="ap-title">Votre devis en deux réponses</p>
      <Ask
        groups={[{ label: "De quoi s’agit-il ?", options: ["Une fuite", "Une installation", "Une rénovation", "Autre chose"] }, { label: "Pour quand ?", options: ["Aujourd’hui", "Cette semaine", "Plus tard"], start: 1 }]}
        button="Recevoir mon devis"
        sent={([what, when]) => ({ title: "Nouvelle demande de devis", text: `${what}, ${when.toLowerCase()}.` })}
      />
    </div>
    <Foot name={name} city={city}>Votre zone d’intervention</Foot>
  </>
);

/* ---------- Interior architect ---------- */
const Interieur = ({ name, city }: Site) => (
  <>
    <Nav name={name} links={[["Projets", "projets"], ["Méthode", "methode"], ["Contact", "contact"]]} action={["Parler d’un projet", "contact"]} />
    <div className="in-hero">
      <Pic name="interieur-hero" first />
      <div>
        <p className="ap-name" dir="auto">{name}</p>
        <p>{inCity("Architecture d’intérieur", city)}</p>
      </div>
    </div>
    <div className="in-work" data-part="projets">
      <p className="ap-title">Des lieux où l’on reste.</p>
      <div>
        <Pic name="interieur-cuisine" part={0.55} className="ap-drift" />
        <p><b>Cuisine</b>Zellige vert et chêne clair</p>
      </div>
      <div>
        <Pic name="interieur-chambre" part={0.4} className="ap-drift" />
        <p><b>Chambre</b>Chaux, lin et lumière du matin</p>
      </div>
    </div>
    <div className="in-plan" data-part="methode">
      <svg viewBox="0 0 560 400" aria-hidden="true">
        <path className="in-plan__wall" d="M20 20H540V380H330M250 380H20V20M230 20V150M230 220V250H20M230 250V300M380 20V120M380 190V230H540" />
        <path d="M250 380A80 80 0 0 1 330 300V380M230 150A70 70 0 0 1 300 220H230M380 120A70 70 0 0 0 310 190H380M50 50H150V130H50ZM50 78H150M60 290H190V340H60ZM270 50H340V86H270ZM420 270H510V350H420ZM410 50H510V80H410ZM300 270a26 26 0 1 0 .1 0" />
      </svg>
      <div>
        <p className="ap-title">Du plan aux clés</p>
        <ol role="list">
          <li><b>Esquisse</b>Vos usages d’abord, dessinés à l’échelle.</li>
          <li><b>Matières</b>Bois, pierre, tissus : tout se touche avant de se choisir.</li>
          <li><b>Chantier</b>Un seul interlocuteur jusqu’à la remise des clés.</li>
        </ol>
      </div>
    </div>
    <div className="in-ask" data-part="contact">
      <Pic name="interieur-matieres" part={0.5} />
      <div>
        <p className="ap-title">Parlons de votre lieu</p>
        <Ask
          groups={[{ label: "C’est", options: ["Un appartement", "Une villa", "Un bureau", "Un commerce"] }, { label: "Vous en êtes", options: ["À l’idée", "Aux plans", "Au chantier"] }]}
          button="Demander un premier échange"
          sent={([place, step]) => ({ title: "Nouveau projet", text: `${place}. Le client en est ${step.toLowerCase()}.` })}
        />
      </div>
    </div>
    <Foot name={name} city={city}>Sur rendez-vous</Foot>
  </>
);

/* ---------- Car dealer ---------- */
const cars: { type: string; one: string; text: string; picture: Picture }[] = [
  { type: "Berlines", one: "Berline", text: "Essence, boîte automatique", picture: "voitures-berline" },
  { type: "SUV", one: "SUV", text: "Diesel, cinq places", picture: "voitures-suv" },
  { type: "Citadines", one: "Citadine", text: "Essence, boîte manuelle", picture: "voitures-citadine" },
];
const Voitures = ({ name, city }: Site) => {
  const { send } = useContext(Shown);
  const [type, setType] = useState("Toutes");
  return (
    <>
      <div className="vo-hero">
        <Pic name="voitures-hero" first />
        <Nav name={name} links={[["Véhicules", "vehicules"], ["Contrôle", "controle"], ["Reprise", "reprise"]]} action={["Nos véhicules", "vehicules"]} />
        <p className="ap-name" dir="auto">{name}</p>
        <p className="vo-hero__lead">{inCity("Voitures d’occasion contrôlées", city)}.</p>
        <Go to="vehicules" className="ap-btn">Voir les véhicules</Go>
      </div>
      <div className="vo-stock" data-part="vehicules">
        <p className="ap-title">En vente en ce moment</p>
        <p className="ap-slots">
          {["Toutes", ...cars.map((c) => c.type)].map((t) => (
            <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(t)}>{t}</button>
          ))}
        </p>
        <div className="vo-list" data-one={type !== "Toutes" || undefined}>
          {cars.filter((c) => type === "Toutes" || c.type === type).map((c) => (
            <div key={c.type}>
              <Pic name={c.picture} part={type === "Toutes" ? 0.33 : 1} />
              <p><b>{c.one}</b>{c.text}</p>
              <button type="button" onClick={() => send({ title: "Nouvelle demande d’essai", text: `${c.one}, ${c.text.toLowerCase()}. Le client veut l’essayer.` })}>Demander un essai</button>
            </div>
          ))}
        </div>
      </div>
      <div className="vo-check" data-part="controle">
        <Pic name="voitures-interieur" part={0.5} className="ap-drift" />
        <div>
          <p className="ap-title">Contrôlée avant d’être vendue</p>
          <ul role="list">
            <li><b>Mécanique</b>Moteur, freins, suspension.</li>
            <li><b>Papiers</b>Carnet d’entretien et historique vérifiés.</li>
            <li><b>Essai</b>Vous conduisez avant de décider.</li>
          </ul>
        </div>
      </div>
      <div className="vo-sell" data-part="reprise">
        <Pic name="voitures-cles" part={0.4} />
        <div>
          <p className="ap-title">Vendez la vôtre</p>
          <Ask
            groups={[{ label: "Votre voiture a", options: ["Moins de 5 ans", "5 à 10 ans", "Plus de 10 ans"] }]}
            button="Demander une estimation"
            sent={([age]) => ({ title: "Nouvelle demande de reprise", text: `Voiture de ${age.toLowerCase()}. Quatre photos jointes.` })}
          />
        </div>
      </div>
      <Foot name={name} city={city} />
    </>
  );
};

/* ---------- Gym ---------- */
const week: Record<string, [hour: string, what: string, text: string][]> = {
  Lun: [["07:00", "Cross training", "Tout le corps, 45 minutes"], ["12:30", "Mobilité", "Dos, hanches, épaules"], ["19:00", "Boxe", "Technique et sac"]],
  Mer: [["07:00", "Force", "Squat et soulevé de terre"], ["18:00", "Cardio", "Rameur et vélo"], ["19:30", "Boxe", "Débutants bienvenus"]],
  Ven: [["12:30", "Force", "Développé et tractions"], ["18:00", "Cross training", "Par équipes de deux"], ["19:30", "Mobilité", "Pour finir la semaine"]],
  Sam: [["10:00", "Cours collectif", "Tous les niveaux"], ["11:30", "Boxe", "Sparring léger"]],
};
const dayNames: Record<string, string> = { Lun: "lundi", Mer: "mercredi", Ven: "vendredi", Sam: "samedi" };
const Sport = ({ name, city }: Site) => {
  const { send } = useContext(Shown);
  const [day, setDay] = useState("Lun");
  const [booked, setBooked] = useState("");
  return (
    <>
      <div className="sp-hero">
        <Pic name="sport-hero" first />
        <Nav name={name} links={[["La salle", "salle"], ["Planning", "planning"], ["Essai", "essai"]]} action={["Venir essayer", "essai"]} />
        <div>
          <p className="ap-name" dir="auto">{name}</p>
          <p>{inCity("Salle de sport", city)}. Force, boxe et cardio, avec un coach à chaque cours.</p>
          <Go to="planning" className="ap-btn">Voir les cours</Go>
        </div>
      </div>
      <div className="sp-room" data-part="salle">
        <Pic name="sport-salle" part={0.6} className="ap-drift" />
        <Pic name="sport-boxe" part={0.4} className="ap-drift" />
        <p className="ap-title">Venez comme vous êtes. Repartez plus fort.</p>
      </div>
      <div className="sp-plan" data-part="planning">
        <p className="ap-title">Cette semaine</p>
        <p className="ap-slots">
          {Object.keys(week).map((d) => (
            <button key={d} type="button" aria-pressed={d === day} onClick={() => setDay(d)}>{d}</button>
          ))}
        </p>
        <ul role="list" key={day}>
          {week[day].map(([hour, what, text]) => {
            const id = `${day} ${hour}`;
            return (
              <li key={id}>
                <time>{hour}</time>
                <p><b>{what}</b>{text}</p>
                <button
                  type="button"
                  aria-pressed={booked === id}
                  onClick={() => {
                    setBooked(id);
                    send({ title: "Nouvelle inscription", text: `${what}, ${dayNames[day]} à ${hour}.` });
                  }}
                >
                  {booked === id ? "Inscrit" : "Je viens"}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="sp-try" data-part="essai">
        <Pic name="sport-cours" part={0.5} />
        <div>
          <p className="ap-title">Une séance pour essayer</p>
          <Ask
            groups={[{ label: "Votre but", options: ["Prendre du muscle", "Perdre du poids", "Me remettre au sport"] }, { label: "Plutôt", options: ["Le matin", "À midi", "Le soir"], start: 2 }]}
            button="Demander ma séance"
            sent={([goal, when]) => ({ title: "Nouvelle séance d’essai", text: `But : ${goal.toLowerCase()}. Plutôt ${when.toLowerCase()}.` })}
          />
        </div>
      </div>
      <Foot name={name} city={city} />
    </>
  );
};

/** Each site, and the button that stays at the bottom of its phone version. */
const sites: Record<TradeId, { Site: (s: Site) => JSX.Element; dock: Link }> = {
  restaurant: { Site: Restaurant, dock: ["Réserver une table", "reserver"] },
  riad: { Site: Riad, dock: ["Réserver", "reserver"] },
  beaute: { Site: Beaute, dock: ["Prendre rendez-vous", "reserver"] },
  medical: { Site: Medical, dock: ["Prendre rendez-vous", "reserver"] },
  artisan: { Site: Artisan, dock: ["Demander un devis", "devis"] },
  interieur: { Site: Interieur, dock: ["Parler d’un projet", "contact"] },
  voitures: { Site: Voitures, dock: ["Voir les véhicules", "vehicules"] },
  sport: { Site: Sport, dock: ["Voir les cours", "planning"] },
};

export function SitePreview({ preview, device, full = false, logo, onSend = () => {} }: { preview: Preview; device: "pc" | "tel"; full?: boolean; logo?: Logo; onSend?: (s: Sent) => void }) {
  const { Site, dock } = sites[preview.trade];
  const name = preview.name || tradeOf(preview.trade)!.name;
  const tel = device === "tel";
  const c = hexOf(preview.color);
  const style = {
    "--c": c,
    "--c-deep": blend(c, "#08080a", 0.45),
    "--c-soft": blend(c, "#ffffff", 0.88),
    "--c-pale": blend(c, "#ffffff", 0.95),
    "--c-mid": blend(c, "#ffffff", 0.55),
    "--c-glow": blend(c, "#ffffff", 0.72),
    "--fit": fit(name),
  } as CSSProperties;
  return (
    <Shown.Provider value={{ tel, full, logo, send: onSend }}>
      <div className={`ap ap--${preview.trade}`} data-device={device} data-full={full || undefined} style={style} key={preview.trade}>
        <Site name={name} city={preview.city} />
        <div className="ap-dock">
          {tel && <Go to={dock[1]} className="ap-btn">{dock[0]}</Go>}
          <button type="button" className="ap-wa" aria-label="WhatsApp" onClick={() => onSend({ title: "Nouveau message WhatsApp", text: "Bonjour, êtes-vous ouverts demain ?" })}>
            <WhatsApp size={24} />
          </button>
        </div>
      </div>
    </Shown.Provider>
  );
}
