import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { PageHero } from "@site/components/Blocks";
import { TLink } from "@site/components/Transition";
import { Arrow, WhatsApp } from "@site/components/Icons";
import { business, pricing, services } from "@site/content/site";
import {
  budgets,
  checkOnline,
  contactMethods,
  defaultRequest,
  languages,
  mailtoHref,
  newIdempotencyKey,
  normalise,
  pagesOptions,
  projectTypes,
  QuoteError,
  readiness,
  relevantFeatures,
  submitQuote,
  summaryLines,
  urgencies,
  validate,
  QUOTE_STEPS,
  whatsappHref,
  type Errors,
  type ProjectRequest,
} from "@site/integrations/quote";
import { Turnstile } from "@site/integrations/Turnstile";
import { useLenis } from "@site/lib/SmoothScroll";
import { useReveal } from "@site/lib/useReveal";
import { useSeo } from "@site/lib/seo";
import { track } from "@site/lib/analytics";

const STEPS = QUOTE_STEPS;
type K = keyof ProjectRequest;
/** Fields rendered with a hint (so the hint is announced with the field). */
const HINTS = new Set<K>(["objective", "existingWebsite", "phone"]);

function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && (
        <span className="hint" id={`${id}-hint`}>
          {hint}
        </span>
      )}
      {children}
      {error && (
        <span className="error" id={`${id}-err`} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

function Radios<T extends string>({ name, legend, options, value, onChange, error }: { name: string; legend: string; options: readonly { id: T; label: string; description?: string }[]; value: T | ""; onChange: (v: T) => void; error?: string }) {
  return (
    <fieldset className="field" aria-describedby={error ? `${name}-err` : undefined}>
      <legend>{legend}</legend>
      <div className="options">
        {options.map((o) => (
          <label className="option" key={o.id}>
            <input type="radio" name={name} value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} />
            <span>
              <b>{o.label}</b>
              {o.description && <small>{o.description}</small>}
            </span>
          </label>
        ))}
      </div>
      {error && (
        <span className="error" id={`${name}-err`} role="alert">
          {error}
        </span>
      )}
    </fieldset>
  );
}

function Checks({ name, legend, options, value, onChange, error }: { name: string; legend: string; options: readonly { id: string; label: string }[]; value: string[]; onChange: (v: string[]) => void; error?: string }) {
  return (
    <fieldset className="field" aria-describedby={error ? `${name}-err` : undefined}>
      <legend>{legend}</legend>
      <div className="options">
        {options.map((o) => (
          <label className="option" key={o.id}>
            <input
              type="checkbox"
              name={name}
              checked={value.includes(o.id)}
              onChange={(e) => onChange(e.target.checked ? [...value, o.id] : value.filter((x) => x !== o.id))}
            />
            <span>
              <b>{o.label}</b>
            </span>
          </label>
        ))}
      </div>
      {error && (
        <span className="error" id={`${name}-err`} role="alert">
          {error}
        </span>
      )}
    </fieldset>
  );
}

export default function Quote() {
  useSeo({ title: "Devis création de site web au Maroc", description: "Demandez un devis gratuit pour la création de votre site web, e-commerce ou application. Réponse claire et détaillée de MekWeb Agency, agence web à Rabat.", path: "/devis" });
  const [params] = useSearchParams();
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  useReveal(root);

  const initial = useMemo<ProjectRequest>(() => {
    const type = params.get("type");
    const pack = params.get("pack");
    const svc = services.find((s) => s.id === params.get("service"));
    const offer = pricing.websites.find((o) => o.id === params.get("offre"));
    return {
      ...defaultRequest,
      projectType: (projectTypes.some((p) => p.id === type) ? type : "") as ProjectRequest["projectType"],
      packageId: offer ? offer.packageId : pack === "essential" || pack === "business" ? pack : "",
      notes: offer ? `Offre souhaitée : ${offer.name} (${offer.price})` : svc ? `Service souhaité : ${svc.title}` : "",
    };
  }, [params]);

  const [r, setR] = useState<ProjectRequest>(initial);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [online, setOnline] = useState<boolean | null>(null);
  const [token, setToken] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [reference, setReference] = useState("");
  const [handedOff, setHandedOff] = useState<"" | "whatsapp" | "email">("");
  const [moreProject, setMoreProject] = useState(false);
  const [moreContact, setMoreContact] = useState(false);
  const key = useRef(newIdempotencyKey());
  const honeypot = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const ac = new AbortController();
    checkOnline(ac.signal).then(setOnline);
    return () => ac.abort();
  }, []);

  const set = <F extends K>(k: F, v: ProjectRequest[F]) => {
    setR((p) => ({ ...p, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const inputProps = (k: K) => ({
    id: k,
    name: k,
    value: r[k] as string,
    "aria-invalid": errors[k] ? (true as const) : undefined,
    "aria-describedby": [errors[k] ? `${k}-err` : "", HINTS.has(k) ? `${k}-hint` : ""].filter(Boolean).join(" ") || undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => set(k, e.target.value as never),
  });

  const toTop = () => {
    const el = panel.current;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -110 });
    else el.scrollIntoView({ block: "start" });
    el.focus({ preventScroll: true });
  };

  const next = () => {
    const e = validate(r, step);
    setErrors(e);
    if (Object.keys(e).length) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"], .option input')?.focus());
      return;
    }
    setStep((s) => Math.min(s + 1, STEPS.length));
    toTop();
  };
  const back = () => {
    setStep((s) => Math.max(0, s - 1));
    toTop();
  };

  const submit = async () => {
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      const res = await submitQuote({ request: r, challengeToken: token, idempotencyKey: key.current, honeypot: honeypot.current?.value ?? "" });
      setReference(res.reference);
      track("Devis envoyé", { type: clean.projectType, pack: clean.packageId || "aucun" });
      setR(defaultRequest);
      toTop();
    } catch (e) {
      const err = e instanceof QuoteError ? e : new QuoteError("L’envoi a échoué.");
      setMessage(err.message);
      if (err.fields.length) {
        const fe: Errors = {};
        err.fields.forEach((f) => (fe[f.path.replace(/^request\./, "") as K] = f.message));
        setErrors(fe);
      }
      setResetKey((n) => n + 1);
    } finally {
      setBusy(false);
    }
  };

  const final = step === STEPS.length;
  const clean = normalise(r);

  return (
    <div ref={root}>
      <PageHero
        eyebrow="Demande de devis"
        title="Décrivez votre projet."
        lead="Deux étapes courtes, puis vous vérifiez avant d’envoyer. Les précisions sont facultatives : elles nous aident simplement à vous proposer un devis plus juste."
        aside={
          <a href={business.whatsappQuote} target="_blank" rel="noopener noreferrer" className="btn btn--ghost btn--lg">
            <WhatsApp size={18} /> {business.phones[0].display}
          </a>
        }
      />
      <section className="section section--tight">
        <div className="container" style={{ maxWidth: 980 }}>
          {reference ? (
            <div className="form-panel" ref={panel} tabIndex={-1} role="status">
              <p className="eyebrow">Demande enregistrée</p>
              <h2 style={{ marginTop: "1rem" }}>Merci, nous avons bien reçu votre demande.</h2>
              <p className="lead" style={{ marginTop: "1rem" }}>
                Référence : <strong>{reference}</strong>. Nous revenons vers vous avec une proposition.
              </p>
              <div className="btn-row" style={{ marginTop: "2rem" }}>
                <TLink to="/realisations" className="btn">
                  Voir nos réalisations <Arrow />
                </TLink>
                <TLink to="/" className="btn btn--ghost">
                  Retour à l’accueil
                </TLink>
              </div>
            </div>
          ) : (
            <div className="form-panel" ref={panel} tabIndex={-1} aria-labelledby="quote-step">
              <ol className="stepper" role="list" aria-label="Progression">
                {[...STEPS, "Vérification"].map((s, i) => (
                  <li key={s} className={i < step ? "is-done" : i === step ? "is-current" : ""} aria-current={i === step ? "step" : undefined}>
                    <span />
                    <small>{s}</small>
                  </li>
                ))}
              </ol>
              <h2 id="quote-step" className="sr-only">
                Étape {step + 1} sur {STEPS.length + 1} : {final ? "Vérification" : STEPS[step]}
              </h2>

              <form
                className="form"
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!final) next();
                }}
              >
                <div className="hp" aria-hidden="true">
                  <label htmlFor="website">Site web</label>
                  <input ref={honeypot} id="website" name="website" tabIndex={-1} autoComplete="off" />
                </div>

                {step === 0 && (
                  <>
                    <Radios name="projectType" legend="Quel type de projet ? *" options={projectTypes} value={r.projectType} onChange={(v) => set("projectType", v)} error={errors.projectType} />
                    <Field id="objective" label="Qu’attendez-vous de ce projet ? *" hint="Ex. : recevoir plus de demandes, vendre en ligne, gagner du temps…" error={errors.objective}>
                      <textarea {...inputProps("objective")} maxLength={1500} required rows={3} />
                    </Field>
                    {r.projectType === "redesign" && (
                      <Field id="existingWebsite" label="Adresse du site actuel *" hint="Adresse complète, ex. https://exemple.ma" error={errors.existingWebsite}>
                        <input {...inputProps("existingWebsite")} type="url" inputMode="url" maxLength={500} />
                      </Field>
                    )}
                    <div className="row-2">
                      <Field id="budget" label="Budget envisagé (facultatif)">
                        <select {...inputProps("budget")}>
                          {budgets.map((o) => (
                            <option key={o.id} value={o.id}>
                              {o.label}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Field id="urgency" label="Délai souhaité (facultatif)">
                        <select {...inputProps("urgency")}>
                          {urgencies.map((o) => (
                            <option key={o.id} value={o.id}>
                              {o.label}
                            </option>
                          ))}
                        </select>
                      </Field>
                    </div>
                    <details
                      className="more"
                      open={moreProject || !!errors.languages || (!!errors.existingWebsite && r.projectType !== "redesign")}
                      onToggle={(e) => setMoreProject(e.currentTarget.open)}
                    >
                      <summary>Ajouter des précisions (facultatif)</summary>
                      <div className="more__body">
                        {r.projectType && (
                          <Checks name="features" legend="Fonctionnalités souhaitées" options={relevantFeatures(r.projectType)} value={r.features} onChange={(v) => set("features", v)} />
                        )}
                        <div className="row-2">
                          <Field id="sector" label="Secteur d’activité">
                            <input {...inputProps("sector")} maxLength={120} />
                          </Field>
                          {r.projectType !== "redesign" && (
                            <Field id="existingWebsite" label="Site actuel" hint="Adresse complète, ex. https://exemple.ma" error={errors.existingWebsite}>
                              <input {...inputProps("existingWebsite")} type="url" inputMode="url" maxLength={500} />
                            </Field>
                          )}
                          <Field id="pages" label="Nombre de pages">
                            <select {...inputProps("pages")}>
                              {pagesOptions.map((o) => (
                                <option key={o.id} value={o.id}>
                                  {o.label}
                                </option>
                              ))}
                            </select>
                          </Field>
                          <Field id="launchDate" label="Date de lancement idéale">
                            <input {...inputProps("launchDate")} type="date" />
                          </Field>
                          <Field id="branding" label="Logo et identité visuelle">
                            <select {...inputProps("branding")}>
                              {readiness.map((o) => (
                                <option key={o.id} value={o.id}>
                                  {o.label}
                                </option>
                              ))}
                            </select>
                          </Field>
                          <Field id="content" label="Textes et photos">
                            <select {...inputProps("content")}>
                              {readiness.map((o) => (
                                <option key={o.id} value={o.id}>
                                  {o.label}
                                </option>
                              ))}
                            </select>
                          </Field>
                        </div>
                        <Field id="businessDescription" label="Présentez votre activité en quelques mots">
                          <textarea {...inputProps("businessDescription")} maxLength={2500} rows={3} />
                        </Field>
                        <Checks name="languages" legend="Langues du site" options={languages} value={r.languages} onChange={(v) => set("languages", v as ProjectRequest["languages"])} error={errors.languages} />
                      </div>
                    </details>
                  </>
                )}

                {step === 1 && (
                  <>
                    <div className="row-2">
                      <Field id="fullName" label="Nom complet *" error={errors.fullName}>
                        <input {...inputProps("fullName")} autoComplete="name" maxLength={120} required />
                      </Field>
                      <Field id="businessName" label="Entreprise ou projet *" error={errors.businessName}>
                        <input {...inputProps("businessName")} autoComplete="organization" maxLength={160} required />
                      </Field>
                      <Field id="email" label="E-mail *" error={errors.email}>
                        <input {...inputProps("email")} type="email" autoComplete="email" maxLength={254} required />
                      </Field>
                      <Field id="phone" label={`Téléphone / WhatsApp${r.contactMethod !== "email" ? " *" : ""}`} hint="Format international accepté : +212…, +33…" error={errors.phone}>
                        <input {...inputProps("phone")} type="tel" autoComplete="tel" maxLength={40} />
                      </Field>
                    </div>
                    <Radios name="contactMethod" legend="Comment préférez-vous être recontacté ?" options={contactMethods} value={r.contactMethod} onChange={(v) => set("contactMethod", v)} />
                    <details className="more" open={moreContact} onToggle={(e) => setMoreContact(e.currentTarget.open)}>
                      <summary>Autres informations (facultatif)</summary>
                      <div className="more__body">
                        <div className="row-2">
                          <Field id="companyName" label="Raison sociale">
                            <input {...inputProps("companyName")} maxLength={160} />
                          </Field>
                          <Field id="city" label="Ville">
                            <input {...inputProps("city")} autoComplete="address-level2" maxLength={100} />
                          </Field>
                        </div>
                        <Field id="notes" label="Autre chose à ajouter ?">
                          <textarea {...inputProps("notes")} maxLength={4000} rows={3} />
                        </Field>
                      </div>
                    </details>
                    <div className="field">
                      <label className="check">
                        <input
                          type="checkbox"
                          checked={r.consent}
                          onChange={(e) => set("consent", e.target.checked)}
                          aria-invalid={errors.consent ? true : undefined}
                          aria-describedby={errors.consent ? "consent-err" : undefined}
                        />
                        <span>
                          J’ai lu la{" "}
                          <TLink to="/confidentialite" className="link">
                            politique de confidentialité
                          </TLink>{" "}
                          et j’accepte que mes informations soient utilisées pour répondre à ma demande. *
                        </span>
                      </label>
                      {errors.consent && (
                        <span className="error" id="consent-err" role="alert">
                          {errors.consent}
                        </span>
                      )}
                    </div>
                  </>
                )}

                {final && (
                  <>
                    <div>
                      <h3>Récapitulatif</h3>
                      <dl className="summary" style={{ marginTop: "1rem" }}>
                        {summaryLines(clean).map(([k, v]) => (
                          <div key={k}>
                            <dt>{k}</dt>
                            <dd style={{ whiteSpace: "pre-wrap" }}>{v}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                    {message && (
                      <p className="alert alert--error" role="alert">
                        {message}
                      </p>
                    )}
                    {online === null && <p className="muted">Vérification des options d’envoi…</p>}
                    {online === true && (
                      <div className="field">
                        <Turnstile onToken={setToken} resetKey={resetKey} />
                        {!token && <p className="muted form-hint">Vérification anti-spam en cours : le bouton s’active automatiquement.</p>}
                        <div className="btn-row">
                          <button type="button" className="btn btn--lg" onClick={submit} disabled={busy || !token}>
                            {busy ? "Envoi en cours…" : "Envoyer ma demande"} <Arrow />
                          </button>
                        </div>
                      </div>
                    )}
                    {online === false && (
                      <div className="field">
                        <p className="lead" style={{ maxWidth: "60ch" }}>
                          Envoyez votre demande en un clic : votre récapitulatif est déjà rédigé.
                        </p>
                        <div className="btn-row">
                          <a className="btn btn--lg" href={whatsappHref(clean)} target="_blank" rel="noopener noreferrer" onClick={() => { setHandedOff("whatsapp"); track("Devis transmis", { canal: "whatsapp", type: clean.projectType }); }}>
                            <WhatsApp size={18} /> Envoyer via WhatsApp
                          </a>
                          <a className="btn btn--ghost btn--lg" href={mailtoHref(clean)} onClick={() => { setHandedOff("email"); track("Devis transmis", { canal: "email", type: clean.projectType }); }}>
                            Envoyer par e-mail
                          </a>
                        </div>
                        {handedOff && (
                          <p className="alert" role="status">
                            {handedOff === "whatsapp"
                              ? "WhatsApp s’ouvre avec votre récapitulatif. Appuyez sur « Envoyer » dans WhatsApp pour nous le transmettre."
                              : "Votre messagerie s’ouvre avec votre récapitulatif. Envoyez l’e-mail pour nous le transmettre."}
                          </p>
                        )}
                      </div>
                    )}
                  </>
                )}

                <div className="form-nav">
                  {step > 0 ? (
                    <button type="button" className="btn btn--ghost" onClick={back}>
                      Retour
                    </button>
                  ) : (
                    <span />
                  )}
                  {!final && (
                    <button type="submit" className="btn">
                      {step === STEPS.length - 1 ? "Vérifier ma demande" : "Continuer"} <Arrow />
                    </button>
                  )}
                </div>
              </form>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
