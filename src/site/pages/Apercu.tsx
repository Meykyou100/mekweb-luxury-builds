import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Arrow, Check } from "@site/components/Icons";
import { SitePreview } from "@site/components/SitePreview";
import { TLink } from "@site/components/Transition";
import { cities, CITY_MAX, colors, exampleDomain, NAME_MAX, previewFromLink, previewLink, tradeOf, trades, type ColorId, type Preview, type TradeId } from "@site/content/apercu";
import { track } from "@site/lib/analytics";
import { useSeo } from "@site/lib/seo";

type Device = "tel" | "pc";
const devices: [Device, string][] = [["tel", "Téléphone"], ["pc", "Ordinateur"]];

export default function Apercu() {
  useSeo({
    title: "Aperçu gratuit de votre site web",
    description: "Écrivez le nom de votre activité et voyez votre futur site sur téléphone et ordinateur : restaurant, salon, cabinet, artisan, architecte ou garage. Gratuit, sans inscription.",
    path: "/apercu",
  });
  const [params] = useSearchParams();
  const [p, setP] = useState<Preview>(() => previewFromLink(params));
  /** The name in the link that was received: the page greets it. */
  const [sentTo] = useState(() => previewFromLink(params).name);
  const [device, setDevice] = useState<Device>("tel");
  const [shared, setShared] = useState<"" | "copied" | "failed">("");
  const ownColor = useRef(params.has("couleur"));
  const link = previewLink(p);

  // the address follows the preview, so that copying it from the browser works too
  useEffect(() => {
    if (!p.name && !location.search) return;
    const id = setTimeout(() => history.replaceState(history.state, "", link), 500);
    return () => clearTimeout(id);
  }, [link, p.name]);

  const set = (change: Partial<Preview>) => {
    setP((old) => ({ ...old, ...change }));
    setShared("");
  };
  const pickTrade = (id: TradeId) => set({ trade: id, ...(ownColor.current ? {} : { color: tradeOf(id)!.color }) });
  const pickColor = (id: ColorId) => {
    ownColor.current = true;
    set({ color: id });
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

  return (
    <section className="apercu" aria-labelledby="apercu-h1" data-zone="apercu">
      <div className="container apercu__grid">
        <div className="apercu__intro">
          <h1 id="apercu-h1">{sentTo ? `${sentTo}, en ligne.` : "Votre site, avant de le commander."}</h1>
          <p className="lead">{sentTo ? "Voici à quoi votre site pourrait ressembler. Changez la couleur, faites défiler." : "Écrivez le nom de votre activité : il s’affiche aussitôt sur un site de votre métier."}</p>
        </div>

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
            <div className="picks">
              {trades.map((t) => (
                <label className="pick" key={t.id}>
                  <input type="radio" name="metier" checked={p.trade === t.id} onChange={() => pickTrade(t.id)} />
                  <span>{t.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="apercu__stage" data-show={device}>
          <h2 className="sr-only">Votre aperçu</h2>
          <fieldset className="apercu__devices">
            <legend className="sr-only">Voir sur</legend>
            {devices.map(([id, label]) => (
              <label key={id}>
                <input type="radio" name="device" checked={device === id} onChange={() => setDevice(id)} />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>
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
                <SitePreview preview={p} device="pc" />
              </div>
            </div>
            <div className="apercu__tel">
              <div className="apercu__view" data-lenis-prevent tabIndex={0} role="group" aria-label="Aperçu sur téléphone">
                <SitePreview preview={p} device="tel" />
              </div>
            </div>
          </div>
          <p className="apercu__note">Aperçu : adresse, textes et images d’exemple. Votre site est créé avec vos contenus.</p>
        </div>

        <div className="apercu__last">
          <fieldset className="field">
            <legend>Votre couleur</legend>
            <div className="apercu__colors">
              {colors.map((c) => (
                <label key={c.id} style={{ "--dot": c.hex } as React.CSSProperties}>
                  <input type="radio" name="couleur" checked={p.color === c.id} onChange={() => pickColor(c.id)} aria-label={c.label} />
                  <span aria-hidden="true">{p.color === c.id && <Check size={18} />}</span>
                </label>
              ))}
            </div>
          </fieldset>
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
    </section>
  );
}
