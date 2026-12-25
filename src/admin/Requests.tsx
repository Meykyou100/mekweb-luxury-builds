import { useEffect, useRef, useState } from "react";
import { WhatsApp } from "@site/components/Icons";
import type { Run } from "./Admin";
import { blankQuote, firstMessage, isUpcoming, meeting, money, since, statusLabel, total, whatsappNumber } from "./format";
import { statuses, type Quote, type Request, type Store } from "./store";

const filters: { id: string; label: string; empty: string; match: (r: Request) => boolean }[] = [
  { id: "new", label: "Nouvelles", empty: "Aucune nouvelle demande. Celles du site apparaîtront ici.", match: (r) => r.status === "new" },
  { id: "calls", label: "Appels à venir", empty: "Aucun appel prévu.", match: (r) => isUpcoming(r) },
  { id: "open", label: "En cours", empty: "Aucune demande en cours.", match: (r) => r.status === "contacted" || r.status === "quoted" },
  { id: "done", label: "Terminées", empty: "Aucune demande terminée.", match: (r) => r.status === "won" || r.status === "lost" },
  { id: "all", label: "Toutes", empty: "Aucune demande pour le moment.", match: () => true },
];

export function Requests({ store, run, requests, quotes, openId, onOpen, onQuote }: { store: Store; run: Run; requests: Request[]; quotes: Quote[]; openId: string | null; onOpen: (id: string | null) => void; onQuote: (q: Quote) => void }) {
  const [filter, setFilter] = useState(() => (requests.some((r) => r.status === "new") ? "new" : "all"));
  const active = filters.find((f) => f.id === filter)!;
  const shown = requests.filter(active.match);
  if (filter === "calls") shown.sort((a, b) => a.meeting_date!.localeCompare(b.meeting_date!));
  const open = requests.find((r) => r.id === openId);

  return (
    <div className="inbox" data-open={open ? "" : undefined}>
      <section className="inbox__list" aria-label="Demandes">
        <div className="chips" role="group" aria-label="Filtrer">
          {filters.map((f) => (
            <button key={f.id} aria-pressed={f.id === filter} onClick={() => setFilter(f.id)}>
              {f.label} <span>{requests.filter(f.match).length}</span>
            </button>
          ))}
        </div>
        {shown.length === 0 && <p className="empty">{active.empty}</p>}
        <ul>
          {shown.map((r) => (
            <li key={r.id}>
              <button className="row" aria-current={r.id === openId ? "true" : undefined} onClick={() => { onOpen(r.id); scrollTo(0, 0); }}>
                <strong>{r.name}</strong>
                <time dateTime={r.created_at}>{since(r.created_at)}</time>
                <span>{r.kind === "rdv" ? meeting(r) : `Devis${r.service ? `, ${r.service.toLowerCase()}` : ""}`}</span>
                <em data-status={r.status}>{statusLabel(r.status)}</em>
              </button>
            </li>
          ))}
        </ul>
      </section>
      {open ? <Detail key={open.id} r={open} store={store} run={run} quotes={quotes.filter((q) => q.request_id === open.id)} onClose={() => onOpen(null)} onQuote={onQuote} /> : <p className="inbox__none">Choisissez une demande pour voir les détails.</p>}
    </div>
  );
}

function Detail({ r, store, run, quotes, onClose, onQuote }: { r: Request; store: Store; run: Run; quotes: Quote[]; onClose: () => void; onQuote: (q: Quote) => void }) {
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

  const facts: [string, string][] = r.details.length
    ? r.details.filter(([k]) => !["Nom", "E-mail", "Téléphone"].includes(k))
    : ([["Besoin", r.service], ["Entreprise", r.company], ["Message", r.message]] as [string, string][]).filter(([, v]) => v);

  return (
    <article className="detail">
      <button className="detail__back" onClick={onClose}>
        Retour aux demandes
      </button>
      <header>
        <h1 ref={title} tabIndex={-1}>{r.name}</h1>
        <p>
          {r.kind === "rdv" ? "Demande d’appel" : "Demande de devis"} reçue {since(r.created_at)}, référence {r.reference}
        </p>
      </header>
      {r.kind === "rdv" && <p className="detail__when">{meeting(r)}</p>}
      <div className="detail__actions">
        {r.phone && (
          <a className="b b--main" href={`https://wa.me/${whatsappNumber(r.phone)}?text=${encodeURIComponent(firstMessage(r))}`} target="_blank" rel="noopener noreferrer">
            <WhatsApp size={18} /> WhatsApp
          </a>
        )}
        {r.phone && (
          <a className="b" href={`tel:${r.phone.replace(/[^\d+]/g, "")}`}>
            Appeler {r.phone}
          </a>
        )}
        {r.email && (
          <a className="b" href={`mailto:${r.email}?subject=${encodeURIComponent("Votre projet avec MekWeb Agency")}&body=${encodeURIComponent(firstMessage(r))}`}>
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

      <section className="detail__quotes">
        {quotes.map((q) => (
          <button key={q.id} className="b" onClick={() => onQuote(q)}>
            Devis {q.number}, {money(total(q.lines), q.currency)}
          </button>
        ))}
        <button className="b b--dark" onClick={() => onQuote(blankQuote(r))}>
          Préparer un devis
        </button>
        <button
          className="detail__delete"
          onClick={() => {
            if (!confirm(`Supprimer la demande de ${r.name} ? Vous ne pourrez pas la récupérer.`)) return;
            latest.current.saved = latest.current.notes;
            run(() => store.deleteRequest(r.id), "Demande supprimée").then((ok) => ok && onClose());
          }}
        >
          Supprimer
        </button>
      </section>
    </article>
  );
}
