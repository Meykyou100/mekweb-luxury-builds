import { useEffect, useRef, useState } from "react";
import { PageHero, SectionHead } from "@site/components/Blocks";
import { Calendar } from "@site/components/Calendar";
import { TLink } from "@site/components/Transition";
import { Faq } from "@site/components/Faq";
import { Arrow, WhatsApp } from "@site/components/Icons";
import { ReviewsSection } from "@site/components/Reviews";
import { business, homeFaq, services } from "@site/content/site";
import {
  availability,
  bookingMailto,
  bookingRequest,
  bookingSentence,
  bookingWhatsapp,
  emptyBooking,
  meetingTypes,
  moments,
  validateBooking,
  type Booking,
  type BookingErrors,
} from "@site/integrations/booking";
import { useContent } from "@site/integrations/content";
import { newRequestKey, RequestError, requestsEnabled, sendRequest } from "@site/integrations/requests";
import { track } from "@site/lib/analytics";
import { contactEvent, contactKind } from "@site/lib/contactEvents";
import { useReveal } from "@site/lib/useReveal";
import { useSeo } from "@site/lib/seo";

const channels: { label: string; value: string; href: string; external?: boolean; copy?: boolean }[] = [
  { label: "WhatsApp", value: business.phones[0].display, href: business.whatsappQuote, external: true, copy: true },
  { label: "E-mail", value: business.email, href: `mailto:${business.email}`, copy: true },
  { label: "Téléphone", value: business.phones[1].display, href: `tel:${business.phones[1].tel}`, copy: true },
  { label: "Instagram", value: business.instagram.handle, href: business.instagram.url, external: true },
];

function CopyButton({ value, href }: { value: string; href: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      const kind = contactKind(href);
      if (kind) contactEvent(kind);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard refused: the value stays readable and selectable */
    }
  };
  return (
    <button type="button" className="reach__copy" onClick={copy} aria-label={copied ? "Copié" : `Copier ${value}`}>
      <span aria-live="polite">{copied ? "Copié" : "Copier"}</span>
    </button>
  );
}

function BookingForm() {
  const [b, setB] = useState<Booking>(emptyBooking);
  const [errors, setErrors] = useState<BookingErrors>({});
  const [today, setToday] = useState<Date | null>(null);
  const [online, setOnline] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ kind: "sent" | "error"; text: string } | null>(null);
  const [saved, setSaved] = useState<{ reference: string; sentence: string } | null>(null);
  const key = useRef("");
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLDivElement>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const { data: open } = useContent("availability");
  const rules = open ? { ...availability, ...open } : availability;
  /** True between the first answer and the moment the request leaves. */
  const unsent = useRef(false);

  useEffect(() => {
    const now = new Date();
    setToday(new Date(now.getFullYear(), now.getMonth(), now.getDate()));
    key.current = newRequestKey();
    const ac = new AbortController();
    requestsEnabled(ac.signal).then((ok) => !ac.signal.aborted && setOnline(ok));
    return () => ac.abort();
  }, []);
  useEffect(() => {
    const leave = () => {
      if (unsent.current) contactEvent("abandon");
      unsent.current = false;
    };
    addEventListener("pagehide", leave);
    return () => {
      removeEventListener("pagehide", leave);
      leave();
    };
  }, []);
  useEffect(() => {
    if (saved) done.current?.focus();
  }, [saved]);

  const set = <K extends keyof Booking>(k: K, v: Booking[K]) => {
    unsent.current = true;
    setB((p) => ({ ...p, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
    setNotice(null);
  };
  const field = (k: "name" | "phone" | "email" | "service" | "message") => ({
    id: `b-${k}`,
    name: k,
    value: b[k],
    "aria-invalid": errors[k] ? (true as const) : undefined,
    "aria-describedby": errors[k] ? `${k}-err` : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => set(k, e.target.value),
  });
  const error = (k: keyof Booking) =>
    errors[k] && (
      <p className="error" id={`${k}-err`}>
        {errors[k]}
      </p>
    );

  const valid = () => {
    if (!today) return false;
    const e = validateBooking(b, today, rules);
    setErrors(e);
    const first = (["date", "moment", "name", "phone", "email"] as const).find((k) => e[k]);
    if (!first) return true;
    const target = { date: ".cal button[tabindex='0']", moment: "input[name='moment']", name: "#b-name", phone: "#b-phone", email: "#b-email" }[first];
    form.current?.querySelector<HTMLElement>(target)?.focus();
    return false;
  };

  const handOff = (channel: "whatsapp" | "email") => {
    if (!valid()) return;
    if (channel === "whatsapp") window.open(bookingWhatsapp(b), "_blank", "noopener,noreferrer");
    else window.location.href = bookingMailto(b);
    unsent.current = false;
    contactEvent(channel);
    track("Appel transmis", { canal: channel, type: b.type });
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
    if (!online) return handOff("whatsapp");
    if (!valid()) return;
    setBusy(true);
    setNotice(null);
    try {
      const { reference } = await sendRequest(bookingRequest(b), key.current, honeypot.current?.value ?? "");
      unsent.current = false;
      track("Appel demandé", { type: b.type });
      setSaved({ reference, sentence: bookingSentence(b) });
    } catch (err) {
      setNotice({ kind: "error", text: err instanceof RequestError ? err.message : "L’envoi a échoué. Réessayez." });
    } finally {
      setBusy(false);
    }
  };

  if (saved)
    return (
      <div className="booking booking--done" ref={done} tabIndex={-1} role="status">
        <h2>{saved.sentence}</h2>
        <p>
          Votre demande est enregistrée sous la référence <strong>{saved.reference}</strong>. Nous vous écrivons pour confirmer l’heure exacte.
        </p>
        <div className="btn-row">
          <TLink to="/realisations" className="btn">
            Voir nos réalisations <Arrow />
          </TLink>
          <a className="btn btn--ghost" href={`${business.whatsapp}?text=${encodeURIComponent(`Bonjour, je complète ma demande ${saved.reference} : `)}`} target="_blank" rel="noopener noreferrer">
            <WhatsApp size={18} /> Ajouter un détail
          </a>
        </div>
      </div>
    );

  const sentence = bookingSentence(b);
  return (
    <form className="booking" ref={form} onSubmit={submit} noValidate aria-label="Réserver un appel">
      <div className="booking__when">
        <h2>Quel jour vous arrange ?</h2>
        <Calendar today={today} rules={rules} value={b.date} onChange={(d) => set("date", d)} invalid={Boolean(errors.date)} />
        <div className="field">{error("date")}</div>
        <fieldset className="field" aria-describedby={errors.moment ? "moment-err" : undefined}>
          <legend>Moment de la journée</legend>
          <div className="booking__choices">
            {moments.map((m) => (
              <label className="option" key={m.id}>
                <input type="radio" name="moment" value={m.id} checked={b.moment === m.id} onChange={() => set("moment", m.id)} />
                <span>{m.label}</span>
              </label>
            ))}
          </div>
          {error("moment")}
        </fieldset>
      </div>

      <div className="booking__who">
        <h2>Qui devons-nous appeler ?</h2>
        <fieldset className="field">
          <legend>Par quel moyen</legend>
          <div className="booking__choices">
            {meetingTypes.map((t) => (
              <label className="option" key={t.id}>
                <input type="radio" name="type" value={t.id} checked={b.type === t.id} onChange={() => set("type", t.id)} />
                <span>{t.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="field">
          <label htmlFor="b-name">Nom</label>
          <input {...field("name")} autoComplete="name" />
          {error("name")}
        </div>
        <div className="row-2">
          <div className="field">
            <label htmlFor="b-phone">Téléphone ou WhatsApp</label>
            <input {...field("phone")} type="tel" inputMode="tel" autoComplete="tel" placeholder="+212 6…" />
            {error("phone")}
          </div>
          <div className="field">
            <label htmlFor="b-email">E-mail (facultatif)</label>
            <input {...field("email")} type="email" autoComplete="email" />
            {error("email")}
          </div>
        </div>
        <div className="field">
          <label htmlFor="b-service">Votre besoin (facultatif)</label>
          <select {...field("service")}>
            <option value="">Je ne sais pas encore</option>
            {services.map((s) => (
              <option key={s.id}>{s.title}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="b-message">Message (facultatif)</label>
          <textarea {...field("message")} rows={3} maxLength={1500} />
        </div>
        <div className="sr-only" aria-hidden="true">
          <label>
            Ne pas remplir
            <input ref={honeypot} name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
      </div>

      <div className="booking__send">
        <p className="booking__sentence" aria-live="polite">
          {sentence || "Choisissez un jour dans le calendrier"}
        </p>
        <div className="btn-row">
          <button type="submit" className="btn btn--lg" disabled={busy}>
            {online ? (
              <>
                {busy ? "Envoi en cours…" : "Demander cet appel"} <Arrow />
              </>
            ) : (
              <>
                <WhatsApp size={18} /> Envoyer sur WhatsApp
              </>
            )}
          </button>
          {!online && (
            <button type="button" className="btn btn--ghost btn--lg" onClick={() => handOff("email")}>
              Envoyer par e-mail
            </button>
          )}
        </div>
        {notice && (
          <p className="booking__notice" role={notice.kind === "error" ? "alert" : "status"}>
            {notice.text}{" "}
            {notice.kind === "error" && (
              <a href={bookingWhatsapp(b)} target="_blank" rel="noopener noreferrer">
                Envoyer sur WhatsApp
              </a>
            )}
          </p>
        )}
        <p className="booking__small">
          Nous confirmons l’heure exacte par message (heure du Maroc). Vos coordonnées servent uniquement à vous répondre : <TLink to="/confidentialite">confidentialité</TLink>.
        </p>
      </div>
    </form>
  );
}

/** In order: this is what happens after the form is sent. */
const next = [
  { title: "Vous choisissez un jour", text: "Un jour, un moment, un numéro. C’est tout ce qu’il nous faut pour commencer." },
  { title: "Nous confirmons l’heure", text: "Vous recevez un message avec l’heure exacte. Si elle ne vous va pas, répondez simplement." },
  { title: "Nous parlons de votre projet", text: "30 minutes, au téléphone, sur WhatsApp ou en visio. Ensuite, vous recevez un devis clair, sans engagement." },
];
const FAQ_KEYS = ["Combien de temps", "textes ni mes photos", "modalités de paiement", "Où est située"];
const faq = FAQ_KEYS.flatMap((k) => homeFaq.filter((f) => f.q.includes(k)));

export default function Contact() {
  useSeo({
    title: "Contact — Agence web à Rabat",
    description: `Réservez un appel gratuit avec MekWeb Agency, agence web à ${business.city}, ou écrivez-nous sur WhatsApp (${business.phones[0].display}) et par e-mail.`,
    path: "/contact",
  });
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  return (
    <div ref={root}>
      <PageHero
        eyebrow="Contact"
        title="Choisissez un jour, nous vous appelons."
        lead="30 minutes pour comprendre votre projet et vous dire ce qu’il demande. C’est gratuit et sans engagement."
      />
      <section className="section section--tight">
        <div className="container">
          <BookingForm />
        </div>
      </section>
      <section className="section section--flush-top" aria-labelledby="next-title">
        <div className="container">
          <h2 id="next-title" className="next__title">
            Et après ?
          </h2>
          <ol className="next" role="list">
            {next.map((s, i) => (
              <li key={s.title}>
                <span aria-hidden="true">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="section section--ruled">
        <div className="container reach">
          <div>
            <h2>Vous préférez écrire ?</h2>
            <p className="lead">
              Nous sommes à {business.city} et travaillons à distance avec des clients au Maroc et à l’étranger. Pour une proposition chiffrée, <TLink to="/devis">décrivez votre projet</TLink>.
            </p>
          </div>
          <ul className="reach__list" role="list">
            {channels.map((c) => (
              <li key={c.label}>
                <a href={c.href} {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  <small>{c.label}</small>
                  <strong>{c.value}</strong>
                </a>
                {c.copy && <CopyButton value={c.value} href={c.href} />}
              </li>
            ))}
          </ul>
        </div>
      </section>
      <ReviewsSection limit={2} />
      <section className="section section--ruled" aria-labelledby="faq-contact">
        <div className="container grid-2" style={{ alignItems: "start" }}>
          <SectionHead eyebrow="Avant l’appel" title={<span id="faq-contact">Ce qu’on nous demande souvent</span>} split={false} />
          <Faq items={faq} />
        </div>
      </section>
    </div>
  );
}
