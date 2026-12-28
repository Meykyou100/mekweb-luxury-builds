import { useEffect, useRef, useState, type ChangeEvent, type CSSProperties } from "react";
import { useSearchParams } from "react-router-dom";
import { CtaBand, SectionHead } from "@site/components/Blocks";
import { Faq } from "@site/components/Faq";
import { PricingPreview } from "@site/components/HomeSections";
import { Arrow, Check, WhatsApp } from "@site/components/Icons";
import { SitePreview, type Logo, type Sent } from "@site/components/SitePreview";
import { TLink } from "@site/components/Transition";
import { VoiceReview } from "@site/components/VoiceReview";
import { cities, CITY_MAX, colorOf, colors, exampleDomain, hexOf, NAME_MAX, previewFaq, previewFromLink, previewLink, previewSteps, readable, tradeOf, trades, type Preview, type TradeId } from "@site/content/apercu";
import { track } from "@site/lib/analytics";
import { LOGO_TYPES, readLogo } from "@site/lib/logo";
import { useSeo } from "@site/lib/seo";
import { useReveal } from "@site/lib/useReveal";

type Device = "tel" | "pc";
const devices: [Device, string][] = [["tel", "Téléphone"], ["pc", "Ordinateur"]];
type Message = Sent & { id: number };

/** What the owner's phone shows when someone uses the site. */
const Ping = ({ message }: { message: Message | null }) =>
  message && (
    <div className="ping" key={message.id} aria-hidden="true">
      <span>
        <WhatsApp size={20} />
      </span>
      <p>
        <b>{message.title}</b>
        {message.text}
      </p>
      <small>maintenant</small>
    </div>
  );

export default function Apercu() {
  useSeo({
    title: "Aperçu gratuit de votre site web",
    description: "Écrivez le nom de votre activité et essayez votre futur site sur téléphone et ordinateur : restaurant, riad, salon, cabinet, artisan, architecte, garage ou salle de sport. Gratuit, sans inscription.",
    path: "/apercu",
  });
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  const [params] = useSearchParams();
  const [p, setP] = useState<Preview>(() => previewFromLink(params));
  /** The name in the link that was received: the page greets it. */
  const [sentTo] = useState(() => previewFromLink(params).name);
  const [device, setDevice] = useState<Device>("tel");
  const [shared, setShared] = useState<"" | "copied" | "failed">("");
  const [logo, setLogo] = useState<Logo>();
  const [logoFailed, setLogoFailed] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);
  const [tried, setTried] = useState(false);
  const [full, setFull] = useState<Device | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const ownColor = useRef(params.has("couleur"));
  /** The visitor's colour was too light for white text. */
  const [darker, setDarker] = useState(false);
  const link = previewLink(p);
  const custom = !colorOf(p.color);

  // the address follows the preview, so that copying it from the browser works too
  useEffect(() => {
    if (!p.name && !location.search) return;
    const id = setTimeout(() => history.replaceState(history.state, "", link), 500);
    return () => clearTimeout(id);
  }, [link, p.name]);
  useEffect(() => {
    if (!message) return;
    const id = setTimeout(() => setMessage(null), 7000);
    return () => clearTimeout(id);
  }, [message]);
  useEffect(() => {
    if (full) dialog.current?.showModal();
  }, [full]);

  const set = (change: Partial<Preview>) => {
    setP((old) => ({ ...old, ...change }));
    setShared("");
  };
  const pickTrade = (id: TradeId) => {
    set({ trade: id, ...(ownColor.current ? {} : { color: tradeOf(id)!.color }) });
    setMessage(null);
  };
  const pickColor = (color: Preview["color"], asked: string = color) => {
    ownColor.current = true;
    setDarker(color !== asked);
    set({ color });
  };
  const pickLogo = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // the same file can be chosen again
    if (!file) return;
    try {
      const { logo: read, color } = await readLogo(file);
      removeLogo();
      setLogo(read);
      if (color) pickColor(color);
      track("Logo ajouté à l’aperçu", { metier: p.trade });
    } catch {
      setLogoFailed(true);
    }
  };
  const removeLogo = () => {
    if (logo) URL.revokeObjectURL(logo.url);
    setLogo(undefined);
    setLogoFailed(false);
  };
  const receive = (sent: Sent) => {
    if (!tried) track("Aperçu essayé", { metier: p.trade });
    setTried(true);
    setMessage({ ...sent, id: Date.now() });
  };
  const share = async () => {
    const url = location.origin + link;
    track("Aperçu partagé", { metier: p.trade });
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      // closing the share sheet is not a failure
      return void navigator.share({ title: p.name || "Aperçu de site", url }).catch(() => {});
    }
    try {
      await navigator.clipboard.writeText(url);
      setShared("copied");
    } catch {
      setShared("failed");
    }
  };
  const site = { preview: p, logo, onSend: receive };
  const stage = (
    <div className="apercu__stage" data-show={device} style={{ "--tint": hexOf(p.color) } as CSSProperties}>
      <h2 className="sr-only">Votre aperçu</h2>
      <div className="apercu__tools">
        <p className="apercu__hint">{tried ? "Voilà ce que vous recevez quand un client utilise votre site." : "Ce site fonctionne : faites une demande, elle arrive sur votre téléphone."}</p>
        <fieldset className="apercu__devices">
          <legend className="sr-only">Voir sur</legend>
          {devices.map(([id, label]) => (
            <label key={id}>
              <input type="radio" name="device" checked={device === id} onChange={() => setDevice(id)} />
              <span>{label}</span>
            </label>
          ))}
        </fieldset>
        <button type="button" className="apercu__expand" onClick={() => setFull(matchMedia("(min-width: 1024px)").matches ? "pc" : device)}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" />
          </svg>
          <span>Plein écran</span>
        </button>
      </div>
      <div className="apercu__screens">
        <div className="apercu__pc">
          <p className="apercu__bar">
            <i />
            <i />
            <i />
            <span>{exampleDomain(p.name)}</span>
          </p>
          {/* data-lenis-prevent: the wheel scrolls the site shown, not the page */}
          <div className="apercu__view" data-lenis-prevent tabIndex={0} role="group" aria-label="Aperçu sur ordinateur">
            <SitePreview {...site} device="pc" />
          </div>
          <Ping message={message} />
        </div>
        <div className="apercu__tel">
          <div className="apercu__view" data-lenis-prevent tabIndex={0} role="group" aria-label="Aperçu sur téléphone">
            <SitePreview {...site} device="tel" />
          </div>
          <Ping message={message} />
        </div>
      </div>
      <p className="sr-only" role="status">
        {message && `Vous recevez : ${message.title}. ${message.text}`}
      </p>
      <p className="apercu__note">Aperçu : adresse, textes et images d’exemple. Votre site est créé avec vos contenus.</p>
    </div>
  );

  return (
    <div ref={root}>
      <section className="apercu" aria-labelledby="apercu-h1" data-zone="apercu">
        <div className="container apercu__grid">
          <div className="apercu__intro">
            <h1 id="apercu-h1">{sentTo ? `${sentTo}, en ligne.` : "Votre site, avant de le commander."}</h1>
            <p className="lead">{sentTo ? "Voici à quoi votre site pourrait ressembler. Essayez-le, changez la couleur, ajoutez votre logo." : "Écrivez le nom de votre activité : il s’affiche aussitôt sur un site de votre métier, prêt à essayer."}</p>
          </div>

          {/* a received link opens on the preview itself */}
          {sentTo && stage}

          <div className="apercu__first">
            <div className="field apercu__name">
              <label htmlFor="a-name">Nom de votre activité</label>
              <input id="a-name" value={p.name} maxLength={NAME_MAX} autoComplete="organization" placeholder={tradeOf(p.trade)!.name} dir="auto" onChange={(e) => set({ name: e.target.value })} />
            </div>
            <div className="field apercu__city">
              <label htmlFor="a-city">Ville</label>
              <input id="a-city" value={p.city} maxLength={CITY_MAX} list="a-cities" autoComplete="address-level2" placeholder="Rabat" dir="auto" onChange={(e) => set({ city: e.target.value })} />
              <datalist id="a-cities">
                {cities.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
            <fieldset className="field">
              <legend>Votre métier</legend>
              <div className="apercu__trades">
                {trades.map((t) => (
                  <label key={t.id}>
                    <input type="radio" name="metier" checked={p.trade === t.id} onChange={() => pickTrade(t.id)} />
                    <img src={`/apercu/choix-${t.id}.webp`} width={224} height={224} alt="" decoding="async" />
                    <span>{t.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>

          {!sentTo && stage}

          <div className="apercu__last">
            <fieldset className="field">
              <legend>Votre couleur</legend>
              <div className="apercu__colors">
                {colors.map((c) => (
                  <label key={c.id} style={{ "--dot": c.hex } as CSSProperties}>
                    <input type="radio" name="couleur" checked={p.color === c.id} onChange={() => pickColor(c.id)} aria-label={c.label} />
                    <span aria-hidden="true">{p.color === c.id && <Check size={16} />}</span>
                  </label>
                ))}
                <label className="apercu__own" data-on={custom || undefined} style={custom ? ({ "--dot": p.color } as CSSProperties) : undefined}>
                  <input type="color" value={hexOf(p.color)} onChange={(e) => pickColor(readable(e.target.value), e.target.value)} aria-label="Choisir une autre couleur" />
                  <span aria-hidden="true">{custom ? <Check size={16} /> : "+"}</span>
                </label>
              </div>
              {darker && <small className="apercu__darker">Votre couleur est un peu foncée ici, pour que le texte reste lisible.</small>}
            </fieldset>
            <div className="apercu__logo">
              {logo && (
                <span className="apercu__logopic" data-light={logo.light || undefined}>
                  <img src={logo.url} alt="Votre logo" />
                </span>
              )}
              <label className="btn btn--ghost">
                <input type="file" accept={LOGO_TYPES} onChange={pickLogo} />
                {logo ? "Changer" : "Ajouter mon logo"}
              </label>
              {logo ? (
                <button type="button" className="apercu__remove" onClick={removeLogo}>
                  Retirer
                </button>
              ) : (
                <small>Il reste sur votre appareil.</small>
              )}
              {logoFailed && (
                <p className="error" role="alert">
                  Ce fichier ne s’ouvre pas. Choisissez une image PNG ou JPG de moins de 10 Mo.
                </p>
              )}
            </div>
            <div className="btn-row">
              <TLink to="/devis?service=vitrine" state={{ apercu: p }} className="btn btn--lg">
                Je veux ce site <Arrow />
              </TLink>
              <button type="button" className="btn btn--ghost btn--lg" onClick={share}>
                {shared === "copied" ? "Lien copié" : "Partager"}
              </button>
            </div>
            <p className="apercu__status" role="status">
              {shared === "copied" && "Collez-le dans un message : la personne verra cet aperçu."}
              {shared === "failed" && "La copie a échoué. Copiez l’adresse de cette page dans votre navigateur."}
            </p>
          </div>
        </div>

        <dialog ref={dialog} className="apercu__full" aria-label="Aperçu en plein écran" onClose={() => setFull(null)} data-lenis-prevent>
          {full && (
            <>
              <div className="apercu__fullbar">
                <p>
                  <b>{p.name || tradeOf(p.trade)!.name}</b> <span>Aperçu</span>
                </p>
                <TLink to="/devis?service=vitrine" state={{ apercu: p }} className="btn btn--yellow">
                  Je veux ce site
                </TLink>
                <button type="button" onClick={() => dialog.current?.close()} aria-label="Fermer le plein écran">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <path d="M6 6l12 12M18 6 6 18" />
                  </svg>
                </button>
              </div>
              <div className="apercu__view" tabIndex={0} role="group" aria-label="Votre site">
                <SitePreview {...site} device={full} full />
              </div>
              <Ping message={message} />
            </>
          )}
        </dialog>
      </section>

      <section className="section section--ruled" aria-labelledby="ap-steps">
        <div className="container">
          <SectionHead eyebrow="Et après" title={<span id="ap-steps">De l’aperçu au vrai site</span>} lead="L’aperçu prend une minute. La suite se fait avec vous, étape par étape." />
          <ol className="steps apercu__steps" role="list">
            {previewSteps.map((s, i) => (
              <li className="step" key={s.title} data-reveal>
                <span className="step__n" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section--ruled" aria-labelledby="ap-real">
        <div className="container">
          <SectionHead eyebrow="Projet client" title={<span id="ap-real">Celui-ci est déjà en ligne</span>} lead="MN Motors vend des voitures d’occasion en Belgique. Voici son site, et ce que Mohamed en dit." />
          <a className="apercu__real" href="https://www.mynmotors.be/fr" target="_blank" rel="noopener noreferrer" aria-label="Ouvrir le site de MN Motors" data-reveal>
            <span>
              <img src="/demos/mn-motors-pc.webp" width={1200} height={2850} alt="" loading="lazy" decoding="async" />
            </span>
            <span>
              <img src="/demos/mn-motors-tel.webp" width={390} height={2030} alt="" loading="lazy" decoding="async" />
            </span>
          </a>
          <VoiceReview />
        </div>
      </section>

      <PricingPreview />

      <section className="section section--ruled" aria-labelledby="ap-faq">
        <div className="container grid-2" style={{ alignItems: "start" }}>
          <SectionHead eyebrow="Questions" title={<span id="ap-faq">Avant de vous lancer</span>} split={false} />
          <Faq items={previewFaq} />
        </div>
      </section>

      <CtaBand title="Votre aperçu est prêt. On le construit ?" to="/devis?service=vitrine" state={{ apercu: p }} />
    </div>
  );
}
