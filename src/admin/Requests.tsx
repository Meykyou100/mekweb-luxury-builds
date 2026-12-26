import { useEffect, useRef, useState } from "react";
import { WhatsApp } from "@site/components/Icons";
import type { Screen } from "./Admin";
import { byMeeting, calendarFile, download, firstMessage, isUpcoming, meeting, money, since, statusLabel, total, whatsappNumber } from "./format";
import { newQuote } from "./Quotes";
import { ShareLink } from "./Reviews";
import { statuses, type Quote, type Request, type Review, type Store } from "./store";

const filters: { id: string; label: string; empty: string; match: (r: Request) => boolean }[] = [
  { id: "new", label: "Nouvelles", empty: "Aucune nouvelle demande. Celles du site apparaîtront ici.", match: (r) => r.status === "new" },
  { id: "calls", label: "Appels à venir", empty: "Aucun appel prévu.", match: (r) => isUpcoming(r) },
  { id: "open", label: "En cours", empty: "Aucune demande en cours.", match: (r) => r.status === "contacted" || r.status === "quoted" },
  { id: "done", label: "Terminées", empty: "Aucune demande terminée.", match: (r) => r.status === "won" || r.status === "lost" },
  { id: "all", label: "Toutes", empty: "Aucune demande pour le moment.", match: () => true },
];

/** Ignores accents and capitals, and finds a phone number however it was typed. */
const plain = (v: string) => v.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
function found(r: Request, words: string): boolean {
  const digits = words.replace(/\D/g, "");
  const text = plain([r.name, r.company, r.email, r.reference, r.service, r.message, r.notes].join(" "));
  return plain(words).split(/\s+/).every((w) => text.includes(w)) || (digits.length > 3 && r.phone.replace(/\D/g, "").includes(digits.replace(/^0/, "")));
}

export function Requests({ store, run, data, id, go }: Screen) {
  const { requests } = data;
  const [filter, setFilter] = useState(() => (requests.some((r) => r.status === "new") ? "new" : "all"));
  const [words, setWords] = useState("");
  const searching = words.trim() !== "";
  const active = filters.find((f) => f.id === filter)!;
  const shown = searching ? requests.filter((r) => found(r, words.trim())) : requests.filter(active.match);
  if (filter === "calls" && !searching) shown.sort(byMeeting);
  const open = requests.find((r) => r.id === id);

  return (
    <div className="inbox" data-open={open ? "" : undefined}>
      <section className="inbox__list" aria-label="Demandes">
        <input className="search" type="search" value={words} onChange={(e) => setWords(e.target.value)} placeholder="Nom, numéro, référence…" aria-label="Chercher une demande" />
        {!searching && (
          <div className="chips" role="group" aria-label="Filtrer">
            {filters.map((f) => (
              <button key={f.id} aria-pressed={f.id === filter} onClick={() => setFilter(f.id)}>
                {f.label} <span>{requests.filter(f.match).length}</span>
              </button>
            ))}
          </div>
        )}
        {shown.length === 0 && <p className="empty">{searching ? "Aucune demande ne correspond." : active.empty}</p>}
        <ul>
          {shown.map((r) => (
            <li key={r.id}>
              <button className="row" aria-current={r.id === id ? "true" : undefined} onClick={() => go(`demandes/${r.id}`)}>
                <strong>{r.name}</strong>
                <time dateTime={r.created_at}>{since(r.created_at)}</time>
                <span>{r.kind === "rdv" ? meeting(r) : `Devis${r.service ? `, ${r.service.toLowerCase()}` : ""}`}</span>
                <em data-status={r.status}>{statusLabel(r.status)}</em>
              </button>
            </li>
          ))}
        </ul>
      </section>
      {open ? <Detail key={open.id} r={open} store={store} run={run} go={go} quotes={data.quotes.filter((q) => q.request_id === open.id)} review={data.reviews.find((v) => v.request_id === open.id)} /> : <p className="inbox__none">Choisissez une demande pour voir les détails.</p>}
    </div>
  );
}

/** The exact day and hour, agreed with the client. */
function Appointment({ r, store, run }: { r: Request; store: Store; run: Screen["run"] }) {
  const set = (patch: Partial<Request>) => run(() => store.updateRequest(r.id, patch), "Rendez-vous enregistré");
  return (
    <section className="when">
      <p className="when__text">{meeting(r)}</p>
      <div className="when__fields">
        <label>
          Jour
          <input type="date" value={r.meeting_date ?? ""} onChange={(e) => e.target.value && set({ meeting_date: e.target.value })} />
        </label>
        <Hour value={r.meeting_time} onSave={(meeting_time) => set({ meeting_time })} />
        {r.meeting_time && (
          <button className="b" onClick={() => download(calendarFile(r))}>
            Ajouter à mon agenda
          </button>
        )}
      </div>
      {!r.meeting_time && <p className="hint">Fixez l’heure : elle s’ajoute toute seule au message WhatsApp.</p>}
    </section>
  );
}
/** Saved when the field is left: while it is typed, 1 then 5 are not two different hours. */
function Hour({ value, onSave }: { value: string; onSave: (v: string) => void }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  return (
    <label>
      Heure
      <input type="time" step={300} value={text} onChange={(e) => setText(e.target.value)} onBlur={() => text !== value && onSave(text)} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} />
    </label>
  );
}

function Detail({ r, store, run, go, quotes, review }: { r: Request; quotes: Quote[]; review?: Review } & Pick<Screen, "store" | "run" | "go">) {
  const [notes, setNotes] = useState(r.notes);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => title.current?.focus({ preventScroll: true }), []);

  // Notes save themselves: shortly after the last key, and at once when this demand is left.
  const latest = useRef({ notes: r.notes, saved: r.notes });
  latest.current.notes = notes;
  const saveNotes = () => {
    const l = latest.current;
    if (l.notes === l.saved) return;
    const before = l.saved;
    l.saved = l.notes;
    run(() => store.updateRequest(r.id, { notes: l.notes }), "Note enregistrée").then((ok) => {
      if (!ok) l.saved = before;
    });
  };
  const save = useRef(saveNotes);
  save.current = saveNotes;
  useEffect(() => {
    const t = setTimeout(() => save.current(), 1200);
    return () => clearTimeout(t);
  }, [notes]);
  useEffect(() => () => save.current(), []);

  /** Opening WhatsApp, the phone or an e-mail from here means the client is being answered. */
  const answering = () => {
    if (r.status === "new") run(() => store.updateRequest(r.id, { status: "contacted" }), "Statut : contactée");
  };

  const facts: [string, string][] = r.details.length
    ? r.details.filter(([k]) => !["Nom", "E-mail", "Téléphone"].includes(k))
    : ([["Besoin", r.service], ["Entreprise", r.company], ["Message", r.message]] as [string, string][]).filter(([, v]) => v);

  return (
    <article className="detail">
      <button className="detail__back" onClick={() => go("demandes")}>
        Retour aux demandes
      </button>
      <header>
        <h1 ref={title} tabIndex={-1}>{r.name}</h1>
        <p>
          {r.kind === "rdv" ? "Demande d’appel" : "Demande de devis"} reçue {since(r.created_at)}, référence {r.reference}
        </p>
      </header>
      {r.kind === "rdv" && <Appointment r={r} store={store} run={run} />}
      <div className="actions">
        {r.phone && (
          <a className="b b--main" href={`https://wa.me/${whatsappNumber(r.phone)}?text=${encodeURIComponent(firstMessage(r))}`} target="_blank" rel="noopener noreferrer" onClick={answering}>
            <WhatsApp size={18} /> WhatsApp
          </a>
        )}
        {r.phone && (
          <a className="b" href={`tel:${r.phone.replace(/[^\d+]/g, "")}`} onClick={answering}>
            Appeler {r.phone}
          </a>
        )}
        {r.email && (
          <a className="b" href={`mailto:${r.email}?subject=${encodeURIComponent("Votre projet avec MekWeb Agency")}&body=${encodeURIComponent(firstMessage(r))}`} onClick={answering}>
            {r.email}
          </a>
        )}
      </div>

      <fieldset className="stages">
        <legend>Où en est cette demande ?</legend>
        {statuses.map((s) => (
          <label key={s.id}>
            <input type="radio" name="status" checked={r.status === s.id} onChange={() => run(() => store.updateRequest(r.id, { status: s.id }), `Statut : ${s.label.toLowerCase()}`)} />
            <span>{s.label}</span>
          </label>
        ))}
      </fieldset>

      {facts.length > 0 && (
        <dl>
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      )}

      <label className="detail__notes">
        Vos notes
        <textarea value={notes} rows={4} maxLength={8000} onChange={(e) => setNotes(e.target.value)} onBlur={() => save.current()} placeholder="Ce que vous avez convenu, le prix annoncé…" />
      </label>

      {r.status === "won" && (
        <section className="detail__review">
          <h2>Avis du client</h2>
          {!review ? (
            <>
              <p className="hint">Projet terminé ? Envoyez-lui un lien personnel pour donner son avis.</p>
              <button className="b b--main" onClick={() => run(() => store.addReview({ name: r.name, company: r.company, request_id: r.id }), "Lien créé")}>
                Demander un avis
              </button>
            </>
          ) : review.status === "invited" ? (
            <ShareLink r={review} phone={r.phone} />
          ) : (
            <button className="b" onClick={() => go(`avis/${review.id}`)}>
              Voir son avis, {review.rating} sur 5
            </button>
          )}
        </section>
      )}

      <section className="actions">
        {quotes.map((q) => (
          <button key={q.id} className="b" onClick={() => go(`devis/${q.id}`)}>
            Devis {q.number}, {money(total(q.lines), q.currency)}
          </button>
        ))}
        <button className="b b--dark" onClick={() => go(newQuote(r))}>
          Préparer un devis
        </button>
        <button
          className="quiet quiet--bad"
          onClick={() => {
            if (!confirm(`Supprimer la demande de ${r.name} ? Vous ne pourrez pas la récupérer.`)) return;
            latest.current.saved = latest.current.notes;
            run(() => store.deleteRequest(r.id), "Demande supprimée").then((ok) => ok && go("demandes"));
          }}
        >
          Supprimer
        </button>
      </section>
    </article>
  );
}
