import { useEffect, useRef, useState } from "react";
import { pricing } from "@site/content/site";
import { toIso } from "@site/integrations/booking";
import type { Screen } from "./Admin";
import { fileSize, money, received, remaining, shortDate, sums, toAmount } from "./format";
import { methods, projectStatuses, type Invoice, type Payment, type Project, type ProjectInfo } from "./store";
import { useNotes } from "./useNotes";

const filters: { id: string; label: string; empty: string; match: (p: Project) => boolean }[] = [
  { id: "all", label: "Tous", empty: "Aucun projet. Ajoutez le premier, même s’il est déjà livré.", match: () => true },
  { id: "open", label: "En cours", empty: "Aucun projet en cours.", match: (p) => p.status !== "done" },
  { id: "done", label: "Livrés", empty: "Aucun projet livré.", match: (p) => p.status === "done" },
  { id: "due", label: "À encaisser", empty: "Tout est payé.", match: (p) => remaining(p) > 0 },
];
const today = () => toIso(new Date());
const statusLabel = (p: Project) => projectStatuses.find((s) => s.id === p.status)!.label;
const balance = (p: Project) => {
  const left = remaining(p);
  if (left > 0) return `Reste ${money(left, p.currency)}`;
  if (left < 0) return `${money(-left, p.currency)} de plus que le prix`;
  return p.price ? "Payé en entier" : "Prix à indiquer";
};

export function Projects(screen: Screen) {
  const { data, id, go } = screen;
  const { projects } = data;
  const [filter, setFilter] = useState("all");
  const active = filters.find((f) => f.id === filter)!;
  const shown = projects.filter(active.match);
  const open = projects.find((p) => p.id === id);
  const adding = id === "nouveau";
  const year = today().slice(0, 4);
  return (
    <div className="inbox" data-open={open || adding ? "" : undefined}>
      <section className="inbox__list" aria-label="Projets">
        <header className="column__head">
          <h1>Projets</h1>
          <button className="b b--main" onClick={() => go("projets/nouveau")}>
            Nouveau projet
          </button>
        </header>
        {projects.length > 0 && (
          <>
            <dl className="sums">
              <div>
                <dt>À encaisser</dt>
                <dd>{sums(projects, (p) => Math.max(0, remaining(p)))}</dd>
              </div>
              <div>
                <dt>Reçu en {year}</dt>
                <dd>{sums(projects, (p) => p.payments.filter((x) => x.paid_on.startsWith(year)).reduce((sum, x) => sum + x.amount, 0))}</dd>
              </div>
            </dl>
            <div className="chips" role="group" aria-label="Filtrer">
              {filters.map((f) => (
                <button key={f.id} aria-pressed={f.id === filter} onClick={() => setFilter(f.id)}>
                  {f.label} <span>{projects.filter(f.match).length}</span>
                </button>
              ))}
            </div>
          </>
        )}
        {shown.length === 0 && <p className="empty">{active.empty}</p>}
        <ul>
          {shown.map((p) => (
            <li key={p.id}>
              <button className="row" aria-current={p.id === id ? "true" : undefined} onClick={() => go(`projets/${p.id}`)}>
                <strong>{p.client_name}</strong>
                <b>{money(p.price, p.currency)}</b>
                <span>{[p.title, statusLabel(p).toLowerCase()].filter(Boolean).join(", ")}</span>
                <em data-status={remaining(p) > 0 ? "new" : "won"}>{balance(p)}</em>
              </button>
            </li>
          ))}
        </ul>
      </section>
      {adding ? <New {...screen} /> : open ? <Detail key={open.id} {...screen} p={open} /> : <p className="inbox__none">Choisissez un projet, ou ajoutez-en un.</p>}
    </div>
  );
}

const Back = ({ go }: Pick<Screen, "go">) => (
  <button className="detail__back" onClick={() => go("projets")}>
    Retour aux projets
  </button>
);

function New({ store, run, go, settle, unsaved }: Screen) {
  const save = async (info: Omit<ProjectInfo, "notes">) => {
    let id = "";
    if (await run(async () => void (id = await store.addProject({ ...info, notes: "" })), "Projet ajouté")) settle(`projets/${id}`);
  };
  return (
    <article className="detail">
      <Back go={go} />
      <header>
        <h1>Nouveau projet</h1>
        <p>Les paiements, les factures et vos notes s’ajoutent juste après.</p>
      </header>
      <Form unsaved={unsaved} onSave={save} onCancel={() => go("projets")} button="Ajouter le projet" />
    </article>
  );
}

function Form({ p, unsaved, onSave, onCancel, button }: { p?: Project; onSave: (info: Omit<ProjectInfo, "notes">) => Promise<unknown>; onCancel: () => void; button: string } & Pick<Screen, "unsaved">) {
  const [busy, setBusy] = useState(false);
  useEffect(() => () => void (unsaved.current = false), [unsaved]);
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const text = (k: string) => String(d.get(k) ?? "").trim();
    const url = text("url");
    setBusy(true);
    unsaved.current = false;
    await onSave({
      status: text("status") as ProjectInfo["status"],
      client_name: text("client_name"),
      client_contact: text("client_contact"),
      title: text("title"),
      url: url && !/^https?:\/\//i.test(url) ? `https://${url}` : url.replace(/^https?/i, (x) => x.toLowerCase()),
      currency: text("currency") as ProjectInfo["currency"],
      price: toAmount(text("price")),
      started_on: text("started_on") || null,
      delivered_on: text("delivered_on") || null,
    });
    setBusy(false);
  };
  return (
    <form className="panel panel--in" onSubmit={submit} onChange={() => (unsaved.current = true)}>
      <div className="two">
        <label>
          Client
          <input name="client_name" defaultValue={p?.client_name} required maxLength={160} pattern=".*\S.*" autoFocus autoComplete="off" />
        </label>
        <label>
          Projet
          <input name="title" defaultValue={p?.title} maxLength={160} list="offres" placeholder="Site vitrine" autoComplete="off" />
          <datalist id="offres">
            {pricing.websites.map((o) => (
              <option key={o.id} value={o.name} />
            ))}
          </datalist>
        </label>
        <label>
          Prix convenu
          <input name="price" defaultValue={p ? String(p.price).replace(".", ",") : ""} required inputMode="decimal" maxLength={14} pattern="[\d\s.,]*\d[\d\s.,]*" title="Un montant, par exemple 2300" autoComplete="off" />
        </label>
        <label>
          Devise
          <select name="currency" defaultValue={p?.currency ?? "DH"}>
            <option>DH</option>
            <option>€</option>
          </select>
        </label>
        <label>
          Début
          <input name="started_on" type="date" defaultValue={p?.started_on ?? ""} />
        </label>
        <label>
          Livraison (facultatif)
          <input name="delivered_on" type="date" defaultValue={p?.delivered_on ?? ""} />
        </label>
        <label>
          Où en est le projet ?
          <select name="status" defaultValue={p?.status ?? "active"}>
            {projectStatuses.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Lien du site (facultatif)
          <input name="url" defaultValue={p?.url} maxLength={290} inputMode="url" autoCapitalize="none" autoCorrect="off" placeholder="exemple.ma" pattern="\s*\S+\.\S+\s*" title="Une adresse, par exemple exemple.ma" />
        </label>
      </div>
      <label>
        Coordonnées du client (facultatif)
        <textarea name="client_contact" defaultValue={p?.client_contact} rows={2} maxLength={400} placeholder="Téléphone, e-mail, adresse" />
      </label>
      <div className="actions">
        <button className="b b--main" disabled={busy}>
          {busy ? "Enregistrement…" : button}
        </button>
        <button type="button" className="b" onClick={onCancel}>
          Annuler
        </button>
      </div>
    </form>
  );
}

function Detail({ store, run, go, unsaved, p }: Screen & { p: Project }) {
  const [editing, setEditing] = useState(false);
  const { notes, setNotes, flush, drop } = useNotes(p.notes, (notes) => run(() => store.updateProject(p.id, { notes }), "Note enregistrée"));
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => title.current?.focus({ preventScroll: true }), []);
  const setStatus = (s: (typeof projectStatuses)[number]) =>
    run(() => store.updateProject(p.id, { status: s.id, ...(s.id === "done" && !p.delivered_on ? { delivered_on: today() } : {}) }), `Projet : ${s.label.toLowerCase()}`);
  const facts = (
    [
      ["Début", p.started_on && shortDate(p.started_on)],
      ["Livraison", p.delivered_on && shortDate(p.delivered_on)],
      ["Coordonnées", p.client_contact],
    ] as [string, string | null][]
  ).filter(([, v]) => v);

  return (
    <article className="detail">
      <Back go={go} />
      <header>
        <h1 ref={title} tabIndex={-1}>
          {p.client_name}
        </h1>
        <p>
          {p.title || "Projet"}
          {p.url && (
            <>
              ,{" "}
              <a className="detail__link" href={p.url} target="_blank" rel="noopener noreferrer">
                {p.url.replace(/^https?:\/\/(www\.)?|\/$/g, "")}
              </a>
            </>
          )}
        </p>
      </header>

      {editing ? (
        <Form
          p={p}
          unsaved={unsaved}
          button="Enregistrer"
          onCancel={() => setEditing(false)}
          onSave={(info) => run(() => store.updateProject(p.id, info), "Projet enregistré").then((ok) => ok && setEditing(false))}
        />
      ) : (
        <>
          <fieldset className="stages">
            <legend>Où en est le projet ?</legend>
            {projectStatuses.map((s) => (
              <label key={s.id}>
                <input type="radio" name="status" checked={p.status === s.id} onChange={() => setStatus(s)} />
                <span>{s.label}</span>
              </label>
            ))}
          </fieldset>
          <Payments p={p} store={store} run={run} />
          <Invoices p={p} store={store} run={run} />
          <label className="detail__notes">
            Vos notes
            <textarea value={notes} rows={4} maxLength={8000} onChange={(e) => setNotes(e.target.value)} onBlur={flush} placeholder="Ce qui a été convenu, les accès à demander, ce qui reste à faire…" />
          </label>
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
          <div className="actions">
            <button className="b" onClick={() => setEditing(true)}>
              Modifier le projet
            </button>
            <button
              className="quiet quiet--bad"
              onClick={() => {
                if (!confirm(`Supprimer le projet de ${p.client_name}, avec ses paiements et ses factures ? Vous ne pourrez pas le récupérer.`)) return;
                drop();
                run(() => store.deleteProject(p), "Projet supprimé").then((ok) => ok && go("projets"));
              }}
            >
              Supprimer
            </button>
          </div>
        </>
      )}
    </article>
  );
}

type Part = { p: Project } & Pick<Screen, "store" | "run">;
const Cross = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <path d="m2.5 2.5 9 9m0-9-9 9" />
  </svg>
);

function Payments({ p, store, run }: Part) {
  const [adding, setAdding] = useState(false);
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const left = remaining(p);
  const list = [...p.payments].sort((a, b) => b.paid_on.localeCompare(a.paid_on));
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const amount = toAmount(String(d.get("amount")));
    if (!amount) return setProblem("Indiquez un montant, par exemple 1000.");
    setProblem("");
    setBusy(true);
    const payment = { amount, paid_on: String(d.get("paid_on")), method: d.get("method") as Payment["method"], note: String(d.get("note")).trim() };
    if (await run(() => store.addPayment(p.id, payment), "Paiement ajouté")) setAdding(false);
    setBusy(false);
  };
  return (
    <section className="when">
      <h2 className="sr">Paiements</h2>
      <p className="when__text">{balance(p)}</p>
      <div className="paid" aria-hidden="true">
        <span style={{ width: `${p.price ? Math.min(100, (received(p) / p.price) * 100) : 0}%` }} />
      </div>
      <p className="hint">
        {money(received(p), p.currency)} reçus sur {money(p.price, p.currency)}
      </p>
      {list.length > 0 && (
        <ul className="lines">
          {list.map((x) => (
            <li key={x.id}>
              <b>{money(x.amount, p.currency)}</b>
              <span>{[shortDate(x.paid_on), methods.find((m) => m.id === x.method)!.label.toLowerCase(), x.note].filter(Boolean).join(", ")}</span>
              <button aria-label={`Retirer le paiement de ${money(x.amount, p.currency)}`} onClick={() => confirm(`Retirer le paiement de ${money(x.amount, p.currency)} du ${shortDate(x.paid_on)} ?`) && run(() => store.deletePayment(x.id), "Paiement retiré")}>
                <Cross />
              </button>
            </li>
          ))}
        </ul>
      )}
      {adding ? (
        <form className="panel panel--in" onSubmit={submit}>
          <div className="two">
            <label>
              Montant reçu ({p.currency})
              <input name="amount" inputMode="decimal" maxLength={14} defaultValue={left > 0 ? String(left).replace(".", ",") : ""} onFocus={(e) => e.target.select()} autoFocus autoComplete="off" required />
            </label>
            <label>
              Reçu le
              <input name="paid_on" type="date" defaultValue={today()} required />
            </label>
            <label>
              Payé par
              <select name="method">
                {methods.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Détail (facultatif)
              <input name="note" maxLength={200} placeholder="Acompte, solde…" />
            </label>
          </div>
          {problem && <p role="alert" className="problem">{problem}</p>}
          <div className="actions">
            <button className="b b--main" disabled={busy}>
              {busy ? "Enregistrement…" : "Ajouter ce paiement"}
            </button>
            <button type="button" className="b" onClick={() => setAdding(false)}>
              Annuler
            </button>
          </div>
        </form>
      ) : (
        <div className="actions">
          <button className={left > 0 ? "b b--main" : "b"} onClick={() => setAdding(true)}>
            Ajouter un paiement
          </button>
        </div>
      )}
    </section>
  );
}

const TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
function Invoices({ p, store, run }: Part) {
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const list = [...p.invoices].sort((a, b) => b.created_at.localeCompare(a.created_at));
  const add = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // the same file can be chosen again
    if (!file) return;
    if (!TYPES.includes(file.type)) return setProblem("Choisissez un PDF ou une photo (JPG, PNG).");
    if (file.size > 10_000_000) return setProblem("Ce fichier dépasse 10 Mo. Choisissez une version plus légère.");
    setProblem("");
    setBusy(true);
    await run(() => store.addInvoice(p.id, file), "Facture ajoutée");
    setBusy(false);
  };
  /** The tab opens with the click, before the address is known: otherwise phones block it. */
  const show = async (i: Invoice) => {
    setProblem("");
    const page = open("", "_blank");
    try {
      const url = await store.invoiceUrl(i);
      if (page) page.location.href = url;
      else location.assign(url);
    } catch (e) {
      console.error(e);
      page?.close();
      setProblem("La facture ne s’ouvre pas. Vérifiez votre réseau et réessayez.");
    }
  };
  return (
    <section className="when">
      <h2>Factures</h2>
      {list.length === 0 && <p className="hint">Gardez ici les factures de ce projet, en PDF ou en photo. Vous seul pouvez les ouvrir.</p>}
      {list.length > 0 && (
        <ul className="lines">
          {list.map((i) => (
            <li key={i.id}>
              <button className="lines__open" onClick={() => show(i)}>
                {i.name}
              </button>
              <span>
                {shortDate(i.created_at)}, {fileSize(i.size)}
              </span>
              <button aria-label={`Supprimer ${i.name}`} onClick={() => confirm(`Supprimer la facture « ${i.name} » ? Vous ne pourrez pas la récupérer.`) && run(() => store.deleteInvoice(i), "Facture supprimée")}>
                <Cross />
              </button>
            </li>
          ))}
        </ul>
      )}
      {problem && <p role="alert" className="problem">{problem}</p>}
      <div className="actions">
        <label className="b file" aria-disabled={busy}>
          {busy ? "Envoi…" : "Ajouter une facture"}
          <input type="file" accept={TYPES.join(",")} onChange={add} disabled={busy} />
        </label>
      </div>
    </section>
  );
}
