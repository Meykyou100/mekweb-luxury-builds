import { useEffect, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowLeft, CircleHelp, Globe, LayoutDashboard, Mail, Phone, RefreshCw, SearchCheck, ShieldCheck, ShoppingBag, Sparkles, type LucideIcon } from "lucide-react";
import { BrandLogo } from "@site/components/BrandLogo";
import { Arrow, Check, Instagram, WhatsApp } from "@site/components/Icons";
import { TLink } from "@site/components/Transition";
import { business, pricing } from "@site/content/site";
import {
  asksSite,
  budgetsFor,
  cleanQuote,
  delays,
  needOf,
  needs,
  offerOf,
  quoteFromLink,
  quoteMailto,
  quoteRequest,
  quoteWhatsapp,
  replies,
  validateQuote,
  QUOTE_STEPS,
  type NeedId,
  type Quote as Request,
  type QuoteErrors,
} from "@site/integrations/quote";
import { newRequestKey, RequestError, requestsEnabled, sendRequest } from "@site/integrations/requests";
import { useLenis } from "@site/lib/SmoothScroll";
import { track } from "@site/lib/analytics";
import { useSeo } from "@site/lib/seo";

const line = (Icon: LucideIcon) => <Icon size={26} strokeWidth={1.6} aria-hidden="true" />;
const NEED_ICONS: Record<NeedId, ReactNode> = {
  site: line(Globe),
  boutique: line(ShoppingBag),
  refonte: line(RefreshCw),
  application: line(LayoutDashboard),
  ia: line(Sparkles),
  seo: line(SearchCheck),
  instagram: <Instagram size={24} />,
  maintenance: line(ShieldCheck),
  inconnu: line(CircleHelp),
};
const REPLY_ICONS = { whatsapp: <WhatsApp size={20} />, email: <Mail size={20} strokeWidth={1.7} aria-hidden="true" />, telephone: <Phone size={19} strokeWidth={1.7} aria-hidden="true" /> };
const TITLES = ["De quoi avez-vous besoin ?", "Quelques détails", "Où vous répondre ?"];
const today = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" });

function Chips({ name, legend, options, value, onChange, multiple }: { name: string; legend: string; options: readonly { id: string; label: string }[]; value: readonly string[]; onChange: (id: string) => void; multiple?: boolean }) {
  return (
    <fieldset className="field">
      <legend>{legend}</legend>
      <div className="picks">
        {options.map((o) => (
          <label className="pick" key={o.id}>
            <input type={multiple ? "checkbox" : "radio"} name={name} checked={value.includes(o.id)} onChange={() => onChange(o.id)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** The quote as a sheet of paper that fills in while the visitor answers. */
function Sheet({ request, date }: { request: Request; date: string }) {
  const q = cleanQuote(request);
  const need = needOf(q);
  const offer = offerOf(q);
  const price = offer?.price ?? need?.price;
  const note = !price ? "" : offer ? "Prix de l’offre" : price.startsWith("dès") ? "Prix de départ" : /\d/.test(price) ? "Prix mensuel" : "Selon votre projet";
  const lines = [...(offer?.hosting ? ["Domaine et hébergement inclus"] : []), ...q.goals];
  return (
    <div className="est">
      <div className="est__head">
        <BrandLogo />
        <p>
          <b>Estimation</b>
          <span>{date || "\u00a0"}</span>
        </p>
      </div>
      <dl className="est__rows">
        <div>
          <dt>Pour</dt>
          <dd>{[q.name.trim(), q.company.trim()].filter(Boolean).join(", ")}</dd>
        </div>
        <div>
          <dt>Projet</dt>
          <dd>{offer?.name ?? need?.service}</dd>
        </div>
        <div>
          <dt>Délai</dt>
          <dd>{q.delay}</dd>
        </div>
      </dl>
      <ul className="est__lines" role="list">
        {lines.map((l) => (
          <li key={l}>
            <Check size={14} /> {l}
          </li>
        ))}
      </ul>
      <p className="est__total" key={price}>
        <span>{note || "Votre prix s’affiche ici"}</span>
        {price && <strong>{price}</strong>}
      </p>
      <p className="est__foot">Le devis définitif vous est envoyé après étude de votre demande.</p>
    </div>
  );
}

export default function Quote() {
  useSeo({ title: "Devis création de site web au Maroc", description: "Demandez un devis gratuit pour la création de votre site web, e-commerce ou application. Réponse claire et détaillée de MekWeb Agency, agence web à Rabat.", path: "/devis" });
  const [params] = useSearchParams();
  const lenis = useLenis();
  const [q, setQ] = useState<Request>(() => quoteFromLink(params));
  // a link that already says what is needed ("Choisir cette offre") opens on the second question
  const [step, setStep] = useState(() => (quoteFromLink(params).need ? 1 : 0));
  const [errors, setErrors] = useState<QuoteErrors>({});
  const [online, setOnline] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ kind: "sent" | "error"; text: string } | null>(null);
  const [saved, setSaved] = useState<{ reference: string; reply: string } | null>(null);
  const [date, setDate] = useState("");
  const key = useRef("");
  const honeypot = useRef<HTMLInputElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    setDate(today.format(new Date()));
    key.current = newRequestKey();
    const ac = new AbortController();
    requestsEnabled(ac.signal).then((ok) => !ac.signal.aborted && setOnline(ok));
    return () => ac.abort();
  }, []);
  // after a change of step: the new question is on screen and read out
  useEffect(() => {
    if (!moved.current) return;
    title.current?.focus({ preventScroll: true });
    const el = top.current;
    if (!el || el.getBoundingClientRect().top >= 0) return;
    if (lenis) lenis.scrollTo(el, { offset: -100 });
    else el.scrollIntoView({ block: "start" });
  }, [step, saved, lenis]);

  const set = <K extends keyof Request>(k: K, v: Request[K]) => {
    setQ((p) => ({ ...p, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined, ...(k === "reply" ? { phone: undefined, email: undefined } : {}) }));
    setNotice(null);
  };
  const goTo = (n: number) => {
    moved.current = true;
    setErrors({});
    setNotice(null);
    setStep(n);
  };
  const valid = () => {
    const e = validateQuote(q, step);
    setErrors(e);
    const first = (["need", "site", "name", "phone", "email", "consent"] as const).find((k) => e[k]);
    if (first) document.querySelector<HTMLElement>(first === "need" ? "input[name='need']" : `#q-${first}`)?.focus();
    return !first;
  };

  const handOff = (channel: "whatsapp" | "email") => {
    if (!valid()) return;
    if (channel === "whatsapp") window.open(quoteWhatsapp(q), "_blank", "noopener,noreferrer");
    else window.location.href = quoteMailto(q);
    track("Devis transmis", { canal: channel, type: q.need });
    setNotice({
      kind: "sent",
      text:
        channel === "whatsapp"
          ? "WhatsApp s’ouvre avec votre demande déjà écrite. Appuyez sur « Envoyer » dans WhatsApp pour nous la transmettre."
          : "Votre messagerie s’ouvre avec votre demande déjà écrite. Envoyez l’e-mail pour nous la transmettre.",
    });
  };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (step < 2) return void (valid() && goTo(step + 1));
    if (!online) return handOff("whatsapp");
    if (!valid()) return;
    setBusy(true);
    setNotice(null);
    try {
      const { reference } = await sendRequest(quoteRequest(q), key.current, honeypot.current?.value ?? "");
      track("Devis envoyé", { type: q.need, pack: offerOf(q)?.id ?? "aucun" });
      moved.current = true;
      setSaved({ reference, reply: { whatsapp: "sur WhatsApp", email: "par e-mail", telephone: "par téléphone" }[q.reply] });
    } catch (err) {
      setNotice({ kind: "error", text: err instanceof RequestError ? err.message : "L’envoi a échoué. Réessayez." });
    } finally {
      setBusy(false);
    }
  };

  const need = needOf(q);
  const budgets = budgetsFor(q);
  const error = (k: keyof Request) =>
    errors[k] && (
      <p className="error" id={`q-${k}-err`} role="alert">
        {errors[k]}
      </p>
    );
  const field = (k: "site" | "message" | "name" | "company" | "phone" | "email") => ({
    id: `q-${k}`,
    name: k,
    value: q[k],
    "aria-invalid": errors[k] ? (true as const) : undefined,
    "aria-describedby": errors[k] ? `q-${k}-err` : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(k, e.target.value),
  });

  return (
    <section className="quote" aria-labelledby="quote-h1">
      <div className="container quote__grid">
        <div className="quote__main">
          <h1 id="quote-h1">Votre devis, en trois étapes.</h1>
          <p className="lead">Gratuit et sans engagement. Répondez à l’essentiel, nous nous occupons du reste.</p>

          <div ref={top} className="quote__form">
            {saved ? (
              <div className="quote__done" role="status">
                <span className="quote__tick">
                  <Check size={30} />
                </span>
                <h2 ref={title} tabIndex={-1}>
                  Merci, votre demande est arrivée.
                </h2>
                <p>
                  Nous étudions votre projet et nous vous répondons {saved.reply}. Votre référence : <strong>{saved.reference}</strong>.
                </p>
                <div className="btn-row">
                  <a className="btn" href={`${business.whatsapp}?text=${encodeURIComponent(`Bonjour, je complète ma demande ${saved.reference} : `)}`} target="_blank" rel="noopener noreferrer">
                    <WhatsApp size={18} /> Ajouter un détail
                  </a>
                  <TLink to="/realisations" className="btn btn--ghost">
                    Voir nos réalisations
                  </TLink>
                </div>
              </div>
            ) : (
              <form onSubmit={submit} noValidate>
                <ol className="stepper" role="list" aria-label="Étapes">
                  {QUOTE_STEPS.map((s, i) => (
                    <li key={s} className={i < step ? "is-done" : i === step ? "is-current" : ""} aria-current={i === step ? "step" : undefined}>
                      {i < step ? (
                        <button type="button" onClick={() => goTo(i)} aria-label={`Revenir à : ${s}`}>
                          <Check size={13} /> {s}
                        </button>
                      ) : (
                        <span>
                          {i + 1}. {s}
                        </span>
                      )}
                    </li>
                  ))}
                </ol>

                <div className="quote__step" key={step}>
                  <h2 ref={title} tabIndex={-1}>
                    {TITLES[step]}
                  </h2>

                  {step === 0 && (
                    <fieldset className="field" aria-describedby={errors.need ? "q-need-err" : undefined}>
                      <legend className="sr-only">{TITLES[0]}</legend>
                      <div className="needs">
                        {needs.map((n) => (
                          <label className="need" key={n.id}>
                            <input type="radio" name="need" value={n.id} checked={q.need === n.id} onChange={() => set("need", n.id)} />
                            <span>
                              {NEED_ICONS[n.id]}
                              <b>{n.label}</b>
                              <small>{n.id === "inconnu" ? "On en parle ensemble" : n.price}</small>
                            </span>
                          </label>
                        ))}
                      </div>
                      {error("need")}
                    </fieldset>
                  )}

                  {step === 1 && need && (
                    <>
                      <p className="quote__sub">Tout est facultatif : passez ce que vous ne savez pas.</p>
                      {q.need === "site" && (
                        <fieldset className="field">
                          <legend>Quelle offre vous attire ?</legend>
                          <div className="plans">
                            {pricing.websites.map((o) => (
                              <label className="plan" key={o.id}>
                                <input type="radio" name="offer" checked={q.offer === o.id} onChange={() => set("offer", o.id)} />
                                <span>
                                  <b>{o.name}</b>
                                  <strong>{o.price}</strong>
                                  <small>{o.hosting ? "Domaine et hébergement inclus" : o.tagline}</small>
                                </span>
                              </label>
                            ))}
                          </div>
                          <label className="check quote__later">
                            <input type="radio" name="offer" checked={q.offer === ""} onChange={() => set("offer", "")} />
                            <span>Je préfère que vous me conseilliez</span>
                          </label>
                        </fieldset>
                      )}
                      <Chips
                        name="goals"
                        legend={need.ask}
                        multiple
                        options={need.options.map((o) => ({ id: o, label: o }))}
                        value={q.goals}
                        onChange={(g) => set("goals", q.goals.includes(g) ? q.goals.filter((x) => x !== g) : [...q.goals, g])}
                      />
                      {asksSite(q) && (
                        <div className="field">
                          <label htmlFor="q-site">Adresse de votre site</label>
                          <input {...field("site")} inputMode="url" autoComplete="url" autoCapitalize="none" placeholder="monsite.ma" maxLength={300} />
                          {error("site")}
                        </div>
                      )}
                      {budgets.length > 0 && <Chips name="budget" legend="Votre budget" options={budgets} value={[q.budget]} onChange={(v) => set("budget", v)} />}
                      <Chips name="delay" legend="Pour quand ?" options={delays.map((d) => ({ id: d, label: d }))} value={[q.delay]} onChange={(v) => set("delay", v)} />
                      <div className="field">
                        <label htmlFor="q-message">Votre projet en quelques mots</label>
                        <textarea {...field("message")} rows={3} maxLength={3000} placeholder="Ex. : je suis menuisier à Salé, je veux montrer mes chantiers et recevoir des demandes." />
                      </div>
                    </>
                  )}

                  {step === 2 && (
                    <>
                      <fieldset className="field">
                        <legend>Je préfère une réponse par</legend>
                        <div className="replies">
                          {replies.map((r) => (
                            <label className="reply" key={r.id}>
                              <input type="radio" name="reply" value={r.id} checked={q.reply === r.id} onChange={() => set("reply", r.id)} />
                              <span>
                                {REPLY_ICONS[r.id]}
                                {r.label}
                              </span>
                            </label>
                          ))}
                        </div>
                      </fieldset>
                      <div className="row-2">
                        <div className="field">
                          <label htmlFor="q-name">Nom</label>
                          <input {...field("name")} autoComplete="name" maxLength={120} />
                          {error("name")}
                        </div>
                        <div className="field">
                          <label htmlFor="q-company">Entreprise (facultatif)</label>
                          <input {...field("company")} autoComplete="organization" maxLength={160} />
                        </div>
                        <div className="field">
                          <label htmlFor="q-phone">Téléphone ou WhatsApp{q.reply === "email" && " (facultatif)"}</label>
                          <input {...field("phone")} type="tel" inputMode="tel" autoComplete="tel" placeholder="+212 6…" maxLength={40} />
                          {error("phone")}
                        </div>
                        <div className="field">
                          <label htmlFor="q-email">E-mail{q.reply !== "email" && " (facultatif)"}</label>
                          <input {...field("email")} type="email" autoComplete="email" maxLength={200} />
                          {error("email")}
                        </div>
                      </div>
                      <div className="field">
                        <label className="check">
                          <input
                            id="q-consent"
                            type="checkbox"
                            checked={q.consent}
                            onChange={(e) => set("consent", e.target.checked)}
                            aria-invalid={errors.consent ? true : undefined}
                            aria-describedby={errors.consent ? "q-consent-err" : undefined}
                          />
                          <span>
                            J’accepte que mes informations servent à répondre à ma demande (
                            <TLink to="/confidentialite" className="link">
                              confidentialité
                            </TLink>
                            ).
                          </span>
                        </label>
                        {error("consent")}
                      </div>
                    </>
                  )}
                </div>

                <div className="sr-only" aria-hidden="true">
                  <label>
                    Ne pas remplir
                    <input ref={honeypot} name="website" tabIndex={-1} autoComplete="off" />
                  </label>
                </div>

                <div className="quote__nav">
                  {step > 0 && (
                    <button type="button" className="btn btn--ghost btn--lg quote__back" onClick={() => goTo(step - 1)} aria-label="Étape précédente">
                      <ArrowLeft size={18} strokeWidth={1.8} aria-hidden="true" />
                    </button>
                  )}
                  <button type="submit" className="btn btn--lg" disabled={busy}>
                    {step < 2 ? (
                      <>
                        Continuer <Arrow />
                      </>
                    ) : online ? (
                      <>
                        {busy ? "Envoi en cours…" : "Recevoir mon devis"} <Arrow />
                      </>
                    ) : (
                      <>
                        <WhatsApp size={18} /> Envoyer sur WhatsApp
                      </>
                    )}
                  </button>
                  {step === 2 && !online && (
                    <button type="button" className="link quote__mail" onClick={() => handOff("email")}>
                      ou par e-mail
                    </button>
                  )}
                </div>
                {notice && (
                  <p className={`alert${notice.kind === "error" ? " alert--error" : ""}`} role={notice.kind === "error" ? "alert" : "status"}>
                    {notice.text}{" "}
                    {notice.kind === "error" && (
                      <a className="link" href={quoteWhatsapp(q)} target="_blank" rel="noopener noreferrer">
                        Envoyer sur WhatsApp
                      </a>
                    )}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>

        <aside className={`quote__side${need ? "" : " quote__side--empty"}`} aria-label="Votre estimation">
          <Sheet request={q} date={date} />
          <div className="quote__talk">
            <p>Vous préférez en parler ?</p>
            <a href={business.whatsappQuote} target="_blank" rel="noopener noreferrer">
              <WhatsApp size={20} /> WhatsApp
            </a>
            <TLink to="/contact">
              <Phone size={18} strokeWidth={1.8} aria-hidden="true" /> Réserver un appel
            </TLink>
          </div>
        </aside>
      </div>
    </section>
  );
}
