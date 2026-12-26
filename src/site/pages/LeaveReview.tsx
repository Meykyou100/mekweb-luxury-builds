import { useEffect, useRef, useState } from "react";
import { PageHero } from "@site/components/Blocks";
import { Arrow } from "@site/components/Icons";
import { TLink } from "@site/components/Transition";
import { useReveal } from "@site/lib/useReveal";
import { useSeo } from "@site/lib/seo";

type State = "loading" | "form" | "done" | "unknown" | "offline";
const WORDS = ["", "Déçu", "Moyen", "Bien", "Très bien", "Excellent"];

/** Opened from the personal link a client receives: /votre-avis?t=… */
export default function LeaveReview() {
  useSeo({ title: "Donner votre avis", description: "Page réservée aux clients de MekWeb Agency pour donner leur avis.", path: "/votre-avis", noindex: true });
  const root = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<State>("loading");
  const [token, setToken] = useState("");
  const [form, setForm] = useState({ rating: 0, body: "", name: "", company: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const thanks = useRef<HTMLDivElement>(null);
  useReveal(root, [state]); // the text under the title changes with it

  useEffect(() => {
    const t = new URLSearchParams(location.search).get("t") ?? "";
    setToken(t);
    if (!t) return setState("unknown");
    const ac = new AbortController();
    fetch(`/api/reviews?t=${encodeURIComponent(t)}`, { signal: ac.signal }).then(
      async (res) => {
        if (res.status === 404) return setState("unknown");
        const d = (await res.json().catch(() => null)) as { name?: string; company?: string; done?: boolean } | null;
        if (!res.ok || !d?.name) return setState("offline");
        setForm((f) => ({ ...f, name: d.name!, company: d.company ?? "" }));
        setState(d.done ? "done" : "form");
      },
      () => !ac.signal.aborted && setState("offline"),
    );
    return () => ac.abort();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!form.rating) return setError("Choisissez une note de 1 à 5 étoiles.");
    if (!form.body.trim()) return setError("Écrivez quelques mots sur votre expérience.");
    if (!form.name.trim()) return setError("Indiquez votre nom.");
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ t: token, ...form }) });
      const d = (await res.json().catch(() => ({}))) as { saved?: boolean; message?: string };
      if (!res.ok || !d.saved) throw new Error(d.message);
      setState("done");
      requestAnimationFrame(() => thanks.current?.focus());
    } catch (err) {
      setError((err instanceof Error && !(err instanceof TypeError) && err.message) || "L’envoi a échoué. Vérifiez votre connexion et réessayez.");
    } finally {
      setBusy(false);
    }
  };
  const field = (k: "body" | "name" | "company") => ({ id: `r-${k}`, value: form[k], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value })) });

  return (
    <div ref={root}>
      <PageHero eyebrow="Votre avis" title={state === "done" ? "Merci, c’est bien reçu." : "Comment s’est passé votre projet ?"} lead={state === "form" ? "Une minute suffit. Dites ce qui vous a plu et ce que nous pouvons améliorer." : undefined} />
      <section className="section section--tight">
        <div className="container">
          {state === "loading" && <p className="lead">Ouverture de votre page…</p>}
          {state === "unknown" && (
            <p className="lead">
              Ce lien n’est pas valable. <TLink to="/contact" className="link">Écrivez-nous</TLink> et nous vous en envoyons un nouveau.
            </p>
          )}
          {state === "offline" && <p className="lead">La page ne se charge pas pour le moment. Réessayez dans un instant.</p>}
          {state === "done" && (
            <div ref={thanks} tabIndex={-1} style={{ outline: "none" }}>
              <p className="lead">Votre avis nous aide à progresser, et aide les prochains clients à choisir. Nous le relisons avant de le publier.</p>
              <p style={{ marginTop: "2rem" }}>
                <TLink to="/" className="btn btn--lg">
                  Voir le site <Arrow />
                </TLink>
              </p>
            </div>
          )}
          {state === "form" && (
            <form className="form leave" onSubmit={submit} noValidate>
              <fieldset className="field">
                <legend>Votre note</legend>
                <div className="rate-it">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <label key={n} data-on={n <= form.rating ? "" : undefined}>
                      <input type="radio" name="rating" value={n} checked={form.rating === n} onChange={() => setForm((f) => ({ ...f, rating: n }))} />
                      <span className="sr-only">{`${n} sur 5, ${WORDS[n].toLowerCase()}`}</span>
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" />
                      </svg>
                    </label>
                  ))}
                  <strong aria-hidden="true">{WORDS[form.rating]}</strong>
                </div>
              </fieldset>
              <div className="field">
                <label htmlFor="r-body">Votre avis</label>
                <textarea {...field("body")} rows={6} maxLength={1500} />
              </div>
              <div className="row-2">
                <div className="field">
                  <label htmlFor="r-name">Nom affiché</label>
                  <input {...field("name")} maxLength={160} autoComplete="name" />
                </div>
                <div className="field">
                  <label htmlFor="r-company">Entreprise (facultatif)</label>
                  <input {...field("company")} maxLength={160} autoComplete="organization" />
                </div>
              </div>
              {error && (
                <p role="alert" className="alert alert--error">
                  {error}
                </p>
              )}
              <div>
                <button className="btn btn--lg" disabled={busy}>
                  {busy ? "Envoi en cours…" : "Envoyer mon avis"} <Arrow />
                </button>
              </div>
              <p className="leave__small">
                Votre avis, votre nom et votre entreprise seront visibles sur ce site. Vous pouvez demander leur retrait à tout moment : <TLink to="/confidentialite">confidentialité</TLink>.
              </p>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
