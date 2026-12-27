import type { CSSProperties, ReactNode } from "react";
import { blend, colorOf, fit, tradeOf, type Preview, type TradeId } from "@site/content/apercu";

/**
 * The visitor's future site, in miniature. Sizes are written in the pixels of a real screen
 * (1280 wide for "pc", 390 for "tel") times --u, so it is the same page at any size (apercu.css).
 * Nothing in it is a real control: the buttons are drawn.
 */
type Site = { name: string; city: string };

const Nav = ({ name, links, action }: { name: string; links: string[]; action: string }) => (
  <div className="ap-nav">
    <b dir="auto">{name}</b>
    <span className="ap-nav__links">
      {links.map((l) => (
        <span key={l}>{l}</span>
      ))}
    </span>
    <span className="ap-nav__go">{action}</span>
  </div>
);
const Foot = ({ name, city, children }: Site & { children?: ReactNode }) => (
  <div className="ap-foot">
    <b dir="auto">{name}</b>
    <span>{city ? `Votre adresse, ${city}` : "Votre adresse"}</span>
    <span>Votre téléphone</span>
    <span>{children ?? "Vos horaires"}</span>
  </div>
);
const Pic = ({ name, w, h }: { name: string; w: number; h: number }) => <img src={`/apercu/${name}.webp`} width={w} height={h} alt="" decoding="async" />;
const inCity = (what: string, city: string) => (city ? `${what} à ${city}` : what);

const Restaurant = ({ name, city }: Site) => (
  <>
    <div className="re-hero">
      <div className="re-hero__text">
        <Nav name={name} links={["Carte", "La salle", "Nous trouver"]} action="Réserver" />
        <p className="ap-name" dir="auto">{name}</p>
        <p className="re-hero__lead">{inCity("Restaurant", city)}. Une cuisine de saison, servie midi et soir.</p>
        <span className="ap-btn">Réserver une table</span>
      </div>
      <Pic name="plat" w={1000} h={1000} />
    </div>
    <div className="re-menu">
      <p className="ap-title">À la carte</p>
      <ul role="list">
        <li>Salade de saison</li>
        <li>Poisson du jour, sauce safranée</li>
        <li>Grillades au charbon</li>
        <li>Oranges à la cannelle</li>
      </ul>
      <Pic name="dessert" w={640} h={640} />
    </div>
    <div className="re-book">
      <Pic name="chef" w={760} h={977} />
      <div>
        <p className="ap-title">Une table ce soir ?</p>
        <p>Choisissez votre heure. La confirmation arrive sur WhatsApp.</p>
        <p className="ap-slots">
          {["19:30", "20:00", "20:30", "21:00"].map((h, i) => (
            <span key={h} className={i === 1 ? "is-on" : undefined}>{h}</span>
          ))}
        </p>
      </div>
    </div>
    <Foot name={name} city={city} />
  </>
);

const Beaute = ({ name, city }: Site) => (
  <>
    <Nav name={name} links={["Prestations", "Nuancier", "Le salon"]} action="Rendez-vous" />
    <div className="be-hero">
      <p className="ap-name" dir="auto">{name}</p>
      <p className="be-hero__lead">{inCity("Coiffure, ongles et soins", city)}.</p>
      <span className="ap-btn">Prendre rendez-vous</span>
      <div className="be-nails">
        {Array.from({ length: 9 }, (_, i) => (
          <i key={i} style={{ "--i": i } as CSSProperties} />
        ))}
      </div>
    </div>
    <div className="be-list">
      <p>Coiffure</p>
      <p>Manucure</p>
      <p>Soin du visage</p>
      <p>Maquillage</p>
    </div>
    <div className="be-book">
      <p className="ap-title">Votre moment</p>
      <p className="ap-slots">
        {["Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"].map((d, i) => (
          <span key={d} className={i === 2 ? "is-on" : undefined}>{d}</span>
        ))}
      </p>
      <p>Choisissez un jour, nous confirmons l’heure sur WhatsApp.</p>
    </div>
    <Foot name={name} city={city} />
  </>
);

const free = [[1, 2, 4], [0, 3], [1, 2, 3, 4], [0, 4], [1, 3]];
const Medical = ({ name, city }: Site) => (
  <>
    <Nav name={name} links={["Consultations", "Votre visite", "Accès"]} action="Rendez-vous" />
    <div className="me-hero">
      <div>
        <p className="ap-name" dir="auto">{name}</p>
        <p className="me-hero__lead">{inCity("Cabinet médical", city)}. Prenez rendez-vous en ligne, sans attendre au téléphone.</p>
        <span className="ap-btn">Voir les créneaux</span>
        <small>En cas d’urgence, appelez les secours.</small>
      </div>
      <div className="me-week">
        <b>Prochains créneaux</b>
        <div>
          {["Lun", "Mar", "Mer", "Jeu", "Ven"].map((day, d) => (
            <p key={day}>
              <span>{day}</span>
              {["09:00", "09:30", "10:00", "11:00", "15:30"].map((h, i) => (
                <i key={h} className={d === 2 && i === 2 ? "is-on" : free[d].includes(i) ? "is-free" : undefined}>{h}</i>
              ))}
            </p>
          ))}
        </div>
      </div>
    </div>
    <div className="me-visit">
      <p className="ap-title">Avant votre visite</p>
      <ul role="list">
        <li><b>Votre carte d’identité</b>Pour ouvrir ou retrouver votre dossier.</li>
        <li><b>Votre carte d’assurance</b>Pour préparer votre remboursement.</li>
        <li><b>Vos derniers examens</b>Analyses, radios et ordonnances en cours.</li>
      </ul>
    </div>
    <div className="me-map">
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

const Artisan = ({ name, city }: Site) => (
  <>
    <div className="ar-hero">
      <Nav name={name} links={["Services", "Chantiers", "Zone"]} action="Devis gratuit" />
      <p className="ar-hero__big">Devis clair, travail propre.</p>
      <div className="ar-hero__row">
        <p>{city ? `Installation, réparation et rénovation à ${city} et autour.` : "Installation, réparation et rénovation près de chez vous."}</p>
        <span className="ap-btn">Appeler maintenant</span>
      </div>
      <div className="ar-tape" aria-hidden="true">
        <p>
          {Array.from({ length: 13 }, (_, i) => (
            <span key={i}>{(i + 1) * 10}</span>
          ))}
        </p>
      </div>
    </div>
    <div className="ar-list">
      <p><b>Installation</b>Posé, testé, expliqué.</p>
      <p><b>Réparation</b>On trouve la panne avant de remplacer.</p>
      <p><b>Rénovation</b>Un chantier rangé chaque soir.</p>
    </div>
    <div className="ar-chat">
      <div>
        <p className="ap-title">Une photo suffit.</p>
        <p>Envoyez-la sur WhatsApp : vous recevez une première réponse et un devis.</p>
      </div>
      <div className="ar-chat__box">
        <p>Bonjour, le robinet de la cuisine fuit.</p>
        <p className="is-me">Bonjour, bien reçu. Est-ce qu’il goutte aussi quand il est fermé ?</p>
        <p>Oui, toute la nuit.</p>
      </div>
    </div>
    <Foot name={name} city={city}>Votre zone d’intervention</Foot>
  </>
);

const Interieur = ({ name, city }: Site) => (
  <>
    <Nav name={name} links={["Projets", "Méthode", "Studio"]} action="Contact" />
    <div className="in-hero">
      <img src="/demos/interieur.webp" width={1200} height={800} alt="" decoding="async" />
      <div>
        <p className="ap-name" dir="auto">{name}</p>
        <p>{inCity("Architecture d’intérieur", city)}</p>
      </div>
    </div>
    <div className="in-plan">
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
    <Foot name={name} city={city}>Sur rendez-vous</Foot>
  </>
);

const wheel = (x: number, y: number, r: number) => (
  <g key={x} transform={`translate(${x} ${y})`}>
    <circle r={r} className="vo-tyre" />
    <circle r={r * 0.68} className="vo-rim" />
    {[0, 72, 144, 216, 288].map((a) => (
      <path key={a} className="vo-rim" d={`M0 ${-r * 0.16}V${-r * 0.66}`} transform={`rotate(${a})`} />
    ))}
  </g>
);
type Drawing = { body: string; glass: string; line: string; top: string; wheels: [x: number, y: number, radius: number][] };
/** Side views, 1000 × 270: the body, the glass, the crease, the lit edge and the wheels. */
const cars: Record<"berline" | "citadine" | "suv", Drawing> = {
  berline: {
    body: "M64 206C58 184 64 168 92 160 156 142 236 130 322 122 384 84 446 62 532 60 622 58 694 78 756 112 812 116 862 120 906 130 930 136 938 154 938 180 938 202 930 213 914 215H832A64 64 0 0 0 704 215H290A64 64 0 0 0 162 215H82C71 215 66 212 64 206Z",
    glass: "M356 122C408 92 462 78 528 77L534 118ZM550 77C614 77 668 90 714 114L556 118Z",
    line: "M108 172C300 152 700 146 930 158M392 212H620",
    top: "M92 160C156 142 236 130 322 122 384 84 446 62 532 60 622 58 694 78 756 112 812 116 862 120 906 130",
    wheels: [[226, 212, 52], [768, 212, 52]],
  },
  citadine: {
    body: "M186 204C178 172 188 152 222 144 262 136 296 130 336 124 388 74 446 46 548 44 654 42 742 50 786 88 806 108 816 134 818 170 820 196 816 212 802 214H760A60 60 0 0 0 640 214H372A60 60 0 0 0 252 214H202C192 214 188 211 186 204Z",
    glass: "M372 124C420 78 468 64 536 63L540 118ZM556 63C640 62 706 64 742 104L560 118Z",
    line: "M210 166C380 146 640 140 814 156",
    top: "M222 144C262 136 296 130 336 124 388 74 446 46 548 44 654 42 742 50 786 88",
    wheels: [[312, 210, 50], [700, 210, 50]],
  },
  suv: {
    body: "M110 196C100 150 108 124 150 116 208 106 260 102 322 98 360 52 398 32 500 30 640 28 780 30 832 38 856 62 878 98 890 118 896 150 896 176 896 196 896 202 890 206 876 206H838A68 68 0 0 0 702 206H322A68 68 0 0 0 186 206H128C116 206 112 203 110 196Z",
    glass: "M358 98C390 60 420 49 494 48L498 94ZM514 48H664L672 92 516 94ZM680 48C740 48 786 50 816 54 830 68 840 80 846 90L688 92Z",
    line: "M136 142C340 122 680 118 888 132M388 206H640",
    top: "M150 116C208 106 260 102 322 98 360 52 398 32 500 30 640 28 780 30 832 38 856 62 878 98 890 118",
    wheels: [[254, 204, 58], [770, 204, 58]],
  },
};
const Car = ({ kind }: { kind: keyof typeof cars }) => (
  <svg viewBox="40 20 920 250" className="vo-car" aria-hidden="true">
    <ellipse cx="500" cy="262" rx="420" ry="6" className="vo-floor" />
    <path d={cars[kind].body} className="vo-body" />
    <path d={cars[kind].glass} className="vo-glass" />
    <path d={cars[kind].line} className="vo-line" />
    <path d={cars[kind].top} className="vo-top" />
    {cars[kind].wheels.map(([x, y, r]) => wheel(x, y, r))}
  </svg>
);
const Voitures = ({ name, city }: Site) => (
  <>
    <Nav name={name} links={["Véhicules", "Reprise", "Garantie"]} action="Nous appeler" />
    <div className="vo-hero">
      <p className="ap-name" dir="auto">{name}</p>
      <p className="vo-hero__lead">{inCity("Voitures d’occasion contrôlées", city)}.</p>
      <Car kind="berline" />
      <p className="vo-search">
        <span><small>Marque</small>Toutes</span>
        <span><small>Modèle</small>Tous</span>
        <span><small>Budget</small>Votre prix</span>
        <b>Rechercher</b>
      </p>
    </div>
    <div className="vo-list">
      {(["citadine", "suv", "berline"] as const).map((k) => (
        <p key={k}>
          <Car kind={k} />
          <b>{{ citadine: "Citadines", suv: "SUV", berline: "Berlines" }[k]}</b>
        </p>
      ))}
    </div>
    <div className="vo-sell">
      <p className="ap-title">Vendez la vôtre</p>
      <p>Quatre photos et le kilométrage suffisent pour une première estimation.</p>
      <span className="ap-btn">Estimer ma voiture</span>
    </div>
    <Foot name={name} city={city} />
  </>
);

const sites: Record<TradeId, (s: Site) => JSX.Element> = { restaurant: Restaurant, beaute: Beaute, medical: Medical, artisan: Artisan, interieur: Interieur, voitures: Voitures };

export function SitePreview({ preview, device }: { preview: Preview; device: "pc" | "tel" }) {
  const Site = sites[preview.trade];
  const name = preview.name || tradeOf(preview.trade)!.name;
  const c = colorOf(preview.color)!.hex;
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
    <div className={`ap ap--${preview.trade}`} data-device={device} style={style} key={preview.trade}>
      <Site name={name} city={preview.city} />
    </div>
  );
}
