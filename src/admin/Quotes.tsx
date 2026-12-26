import { useEffect, useState } from "react";
import { business, pricing } from "@site/content/site";
import type { Screen } from "./Admin";
import { amount, blankQuote, money, shortDate, total } from "./format";
import type { Line, Quote } from "./store";

const presets: Line[] = pricing.websites.map((o) => ({ label: o.name, qty: 1, price: Number(o.price.replace(/\D/g, "")) }));

/** The address of a new quote, already filled with a client's details when it starts from a request. */
export const newQuote = (r?: { id: string }) => `devis/nouveau${r ? `-${r.id}` : ""}`;

export function Quotes(screen: Screen) {
  const { data, id, go } = screen;
  const [draft] = useState(() => (id.startsWith("nouveau") ? blankQuote(data.requests.find((r) => id === `nouveau-${r.id}`)) : data.quotes.find((q) => q.id === id)));
  if (draft && id) return <Editor {...screen} draft={draft} />;
  return (
    <section className="column">
      <header className="column__head">
        <h1>Devis</h1>
        <button className="b b--main" onClick={() => go(newQuote())}>
          Nouveau devis
        </button>
      </header>
      {data.quotes.length === 0 && <p className="empty">Aucun devis. Créez le premier, ou partez d’une demande.</p>}
      <ul>
        {data.quotes.map((q) => (
          <li key={q.id}>
            <button className="row" onClick={() => go(`devis/${q.id}`)}>
              <strong>{q.client_name}</strong>
              <time dateTime={q.issued_on}>{shortDate(q.issued_on)}</time>
              <span>Devis {q.number}</span>
              <b>{money(total(q.lines), q.currency)}</b>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The sheet on screen is the document itself: what is typed is what is printed. */
function Editor({ store, run, draft, unsaved, go, settle }: Screen & { draft: Quote }) {
  const [q, setQ] = useState(draft);
  const [dirty, setDirty] = useState(!draft.id);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  useEffect(() => {
    unsaved.current = dirty && (q.id !== "" || q.lines.length > 0);
  }, [dirty, q, unsaved]);

  const set = (patch: Partial<Quote>) => {
    setQ((p) => ({ ...p, ...patch }));
    setDirty(true);
    setProblem("");
  };
  const setLine = (i: number, patch: Partial<Line>) => set({ lines: q.lines.map((l, n) => (n === i ? { ...l, ...patch } : l)) });
  const number = (v: string) => Math.max(0, Math.min(9_999_999, Number(v.replace(/\s/g, "").replace(",", ".")) || 0));

  const save = async (): Promise<Quote | null> => {
    const lines = q.lines.filter((l) => l.label.trim());
    if (!q.client_name.trim()) return setProblem("Indiquez le nom du client."), null;
    if (!lines.length) return setProblem("Ajoutez au moins une prestation."), null;
    if (!dirty) return q;
    setBusy(true);
    let saved: Quote | null = null;
    await run(async () => {
      saved = await store.saveQuote({ ...q, lines, client_name: q.client_name.trim(), valid_until: q.valid_until || null });
    }, "Devis enregistré");
    setBusy(false);
    if (!saved) return null;
    setQ(saved);
    setDirty(false);
    unsaved.current = false;
    settle(`devis/${(saved as Quote).id}`);
    return saved;
  };
  const pdf = async () => {
    const saved = await save();
    if (!saved) return;
    const title = document.title;
    document.title = `Devis ${saved.number} ${saved.client_name}`; // becomes the file name
    addEventListener("afterprint", () => (document.title = title), { once: true });
    requestAnimationFrame(() => requestAnimationFrame(() => print()));
  };

  const legal = [
    business.legal.legalForm,
    business.legal.registeredAddress,
    business.legal.rc && `RC ${business.legal.rc}`,
    business.legal.ice && `ICE ${business.legal.ice}`,
    business.legal.taxId && `IF ${business.legal.taxId}`,
  ].filter(Boolean);

  return (
    <section className="editor">
      <div className="editor__bar">
        <button className="b" onClick={() => go("devis")}>
          Tous les devis
        </button>
        <button className="b" onClick={save} disabled={busy || !dirty}>
          {busy ? "Enregistrement…" : dirty ? "Enregistrer" : "Enregistré"}
        </button>
        <button className="b b--main" onClick={pdf} disabled={busy}>
          Télécharger le PDF
        </button>
        {q.id && (
          <button className="quiet quiet--bad" onClick={() => confirm(`Supprimer le devis ${q.number} ? Vous ne pourrez pas le récupérer.`) && run(() => store.deleteQuote(q.id), "Devis supprimé").then((ok) => { if (ok) { unsaved.current = false; go("devis"); } })}>
            Supprimer
          </button>
        )}
      </div>
      {problem && <p role="alert" className="problem editor__problem">{problem}</p>}

      <div className="sheet">
        <header>
          <img src="/brand/mekweb-logo-trim.png" alt="MekWeb Agency" width={957} height={307} />
          <div>
            <h1>Devis{q.number && ` ${q.number}`}</h1>
            <label>
              Date <input type="date" value={q.issued_on} onChange={(e) => e.target.value && set({ issued_on: e.target.value })} />
              <span className="ink-only">{shortDate(q.issued_on)}</span>
            </label>
            <label className={q.valid_until ? "" : "screen-only"}>
              Valable jusqu’au <input type="date" value={q.valid_until ?? ""} min={q.issued_on} onChange={(e) => set({ valid_until: e.target.value || null })} />
              {q.valid_until && <span className="ink-only">{shortDate(q.valid_until)}</span>}
            </label>
          </div>
        </header>

        <div className="sheet__to">
          <span>Pour</span>
          <input className="sheet__client" value={q.client_name} onChange={(e) => set({ client_name: e.target.value })} placeholder="Nom du client" aria-label="Nom du client" maxLength={160} />
          <Grow value={q.client_contact} onChange={(v) => set({ client_contact: v })} placeholder="Téléphone, e-mail, adresse" label="Coordonnées du client" max={400} />
        </div>

        <table>
          <thead>
            <tr>
              <th scope="col">Prestation</th>
              <th scope="col">Qté</th>
              <th scope="col">Prix</th>
              <th scope="col">Total</th>
            </tr>
          </thead>
          <tbody>
            {q.lines.map((l, i) => (
              <tr key={i}>
                <td>
                  <Grow value={l.label} onChange={(v) => setLine(i, { label: v })} placeholder="Prestation" label={`Prestation ${i + 1}`} max={600} />
                </td>
                <td>
                  <Num value={l.qty} onChange={(v) => setLine(i, { qty: number(v) })} label={`Quantité ${i + 1}`} />
                </td>
                <td>
                  <Num value={l.price} show={amount} onChange={(v) => setLine(i, { price: number(v) })} label={`Prix ${i + 1}`} />
                </td>
                <td>
                  {money(l.qty * l.price, q.currency)}
                  <button className="sheet__remove screen-only" onClick={() => set({ lines: q.lines.filter((_, n) => n !== i) })} aria-label={`Retirer ${l.label || `la ligne ${i + 1}`}`}>
                    <svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="m2.5 2.5 9 9m0-9-9 9" /></svg>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="sheet__add screen-only">
          {presets.map((p) => (
            <button key={p.label} onClick={() => set({ lines: [...q.lines, q.currency === "DH" ? p : { ...p, price: 0 }] })}>
              {p.label}
            </button>
          ))}
          <button onClick={() => set({ lines: [...q.lines, { label: "", qty: 1, price: 0 }] })}>Autre ligne</button>
          <label>
            Devise{" "}
            <select value={q.currency} onChange={(e) => set({ currency: e.target.value as Quote["currency"] })}>
              <option>DH</option>
              <option>€</option>
            </select>
          </label>
        </div>

        <p className="sheet__total">
          <span>Total</span> <strong>{money(total(q.lines), q.currency)}</strong>
        </p>

        <div className={q.note ? "sheet__note" : "sheet__note screen-only"}>
          <Grow value={q.note} onChange={(v) => set({ note: v })} placeholder="Conditions : acompte, délai, ce qui est inclus…" label="Conditions" max={4000} />
        </div>

        <footer>
          <p>
            {business.name}, {business.city}, {business.country}
            <br />
            {business.phones[0].display}, {business.email}, www.mekwebagency.com
          </p>
          {legal.length > 0 && <p>{legal.join(", ")}</p>}
        </footer>
      </div>
    </section>
  );
}

/** A text area exactly as tall as its text, on screen and on paper. */
function Grow({ value, onChange, placeholder, label, max }: { value: string; onChange: (v: string) => void; placeholder: string; label: string; max: number }) {
  return (
    <span className="grow" data-text={`${value || placeholder} `}>
      <textarea rows={1} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={label} maxLength={max} />
    </span>
  );
}

/** Keeps what is being typed ("12,") until the field is left. */
function Num({ value, onChange, label, show = (n) => String(n).replace(".", ",") }: { value: number; onChange: (v: string) => void; label: string; show?: (n: number) => string }) {
  const [text, setText] = useState<string | null>(null);
  const shown = text ?? show(value);
  return (
    <input
      inputMode="decimal"
      style={{ width: `${Math.max(3, shown.length + 1)}ch` }}
      value={shown}
      onFocus={(e) => e.target.select()}
      onChange={(e) => {
        setText(e.target.value);
        onChange(e.target.value);
      }}
      onBlur={() => setText(null)}
      aria-label={label}
    />
  );
}
