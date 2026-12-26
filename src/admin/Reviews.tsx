import { useEffect, useRef, useState } from "react";
import { WhatsApp } from "@site/components/Icons";
import type { Screen } from "./Admin";
import { reviewLink, reviewMessage, shortDate, since, whatsappNumber } from "./format";
import type { Review, Store } from "./store";

const sources = { lien: "Écrit par le client sur votre site", google: "Avis Google", whatsapp: "Reçu sur WhatsApp", email: "Reçu par e-mail" };
const groups: { status: Review["status"]; title: string }[] = [
  { status: "pending", title: "À lire avant de publier" },
  { status: "published", title: "En ligne" },
  { status: "invited", title: "Liens envoyés, sans réponse" },
  { status: "hidden", title: "Masqués" },
];

function Stars({ value }: { value: number }) {
  return (
    <span className="stars" role="img" aria-label={`${value} sur 5`}>
      {"★".repeat(value)}
      <i>{"★".repeat(5 - value)}</i>
    </span>
  );
}

/** The personal link, ready to send. */
export function ShareLink({ r, phone = "", children }: { r: Review; phone?: string; children?: React.ReactNode }) {
  const [copied, setCopied] = useState(false);
  const copy = () => navigator.clipboard.writeText(reviewLink(r)).then(() => setCopied(true), () => prompt("Copiez ce lien :", reviewLink(r)));
  return (
    <div className="actions">
      <a className="b b--main" href={`https://wa.me/${phone && whatsappNumber(phone)}?text=${encodeURIComponent(reviewMessage(r))}`} target="_blank" rel="noopener noreferrer">
        <WhatsApp size={18} /> Envoyer le lien
      </a>
      <button className="b" onClick={copy} aria-live="polite">
        {copied ? "Lien copié" : "Copier le lien"}
      </button>
      {children}
    </div>
  );
}

export function Reviews(screen: Screen) {
  const { data, store, run, id, go } = screen;
  const [form, setForm] = useState<"link" | "received" | null>(null);
  return (
    <section className="column">
      <header className="column__head">
        <h1>Avis</h1>
        <div className="actions">
          <button className="b b--main" aria-expanded={form === "link"} onClick={() => setForm(form === "link" ? null : "link")}>
            Demander un avis
          </button>
          <button className="b" aria-expanded={form === "received"} onClick={() => setForm(form === "received" ? null : "received")}>
            Ajouter un avis reçu
          </button>
        </div>
      </header>
      {form === "link" && (
        <NewLink
          onSubmit={async (r) => {
            let made: Review | null = null;
            await run(async () => (made = await store.addReview(r)), "Lien créé");
            if (!made) return;
            setForm(null);
            go(`avis/${(made as Review).id}`);
          }}
        />
      )}
      {form === "received" && <Received onSubmit={async (r) => (await run(() => store.addReview(r), "Avis enregistré")) && setForm(null)} />}
      {data.reviews.length === 0 && !form && <p className="empty">Aucun avis. Demandez le premier à un client satisfait : il reçoit un lien personnel et vous lisez son avis avant de le publier.</p>}
      {groups.map(({ status, title }) => {
        const list = data.reviews.filter((r) => r.status === status);
        return (
          list.length > 0 && (
            <section key={status} className="column__group">
              <h2>{title}</h2>
              <ul>
                {list.map((r) => (
                  <Item key={r.id} r={r} focused={r.id === id} phone={data.requests.find((q) => q.id === r.request_id)?.phone} store={store} run={run} />
                ))}
              </ul>
            </section>
          )
        );
      })}
    </section>
  );
}

function NewLink({ onSubmit }: { onSubmit: (r: { name: string; company: string }) => Promise<void> }) {
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    onSubmit({ name: String(d.get("name")).trim(), company: String(d.get("company")).trim() });
  };
  return (
    <form className="panel" onSubmit={submit}>
      <p className="hint">Le client ouvre son lien personnel, choisit une note et écrit son avis. Rien n’est publié sans vous.</p>
      <div className="two">
        <label>
          Nom du client
          <input name="name" required maxLength={160} autoFocus pattern=".*\S.*" />
        </label>
        <label>
          Entreprise (facultatif)
          <input name="company" maxLength={160} />
        </label>
      </div>
      <button className="b b--dark">Créer le lien</button>
    </form>
  );
}

function Received({ onSubmit }: { onSubmit: (r: Partial<Review> & { name: string }) => Promise<unknown> }) {
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const text = (k: string) => String(d.get(k) ?? "").trim();
    onSubmit({ name: text("name"), company: text("company"), source: text("source") as Review["source"], rating: Number(text("rating")), body: text("body"), status: "published", submitted_at: new Date(`${text("date")}T12:00:00`).toISOString() });
  };
  return (
    <form className="panel" onSubmit={submit}>
      <p className="hint">Pour un vrai avis reçu ailleurs. Copiez le texte exact du client, avec son accord. Le site indique d’où il vient.</p>
      <div className="two">
        <label>
          Nom du client
          <input name="name" required maxLength={160} autoFocus pattern=".*\S.*" />
        </label>
        <label>
          Entreprise (facultatif)
          <input name="company" maxLength={160} />
        </label>
        <label>
          Reçu sur
          <select name="source">
            <option value="google">Google</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="email">E-mail</option>
          </select>
        </label>
        <label>
          Note du client
          <select name="rating" required defaultValue="">
            <option value="" disabled>
              Choisir
            </option>
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} sur 5
              </option>
            ))}
          </select>
        </label>
        <label>
          Date de l’avis
          <input name="date" type="date" required max={new Date().toISOString().slice(0, 10)} />
        </label>
      </div>
      <label>
        Texte de l’avis
        <textarea name="body" rows={4} required maxLength={1500} />
      </label>
      <button className="b b--dark">Publier cet avis</button>
    </form>
  );
}

function Item({ r, focused, phone, store, run }: { r: Review; focused: boolean; phone?: string; store: Store; run: Screen["run"] }) {
  const el = useRef<HTMLLIElement>(null);
  const [answering, setAnswering] = useState(false);
  const [reply, setReply] = useState(r.reply);
  useEffect(() => {
    if (focused) el.current?.scrollIntoView({ block: "center" });
  }, [focused]);
  const set = (status: Review["status"], done: string) => run(() => store.updateReview(r.id, { status }), done);
  const remove = (
    <button
      className="quiet quiet--bad"
      onClick={() => confirm(r.status === "invited" ? `Supprimer le lien de ${r.name} ? Il ne fonctionnera plus.` : `Supprimer l’avis de ${r.name} ? Vous ne pourrez pas le récupérer.`) && run(() => store.deleteReview(r.id), "Supprimé")}
    >
      Supprimer
    </button>
  );
  return (
    <li ref={el} className="review" data-focus={focused ? "" : undefined}>
      <p className="review__who">
        <strong>{r.name}</strong>
        {r.company && <span>{r.company}</span>}
        {r.rating && <Stars value={r.rating} />}
      </p>
      {r.body && <blockquote>{r.body}</blockquote>}
      <p className="hint">{r.status === "invited" ? `Lien créé ${since(r.created_at)}` : `${sources[r.source]}, ${r.submitted_at ? shortDate(r.submitted_at) : ""}`}</p>
      {r.reply && !answering && (
        <p className="review__reply">
          <b>Votre réponse</b> {r.reply}
        </p>
      )}
      {answering && (
        <form
          className="review__form"
          onSubmit={(e) => {
            e.preventDefault();
            run(() => store.updateReview(r.id, { reply: reply.trim() }), reply.trim() ? "Réponse enregistrée" : "Réponse retirée").then((ok) => ok && setAnswering(false));
          }}
        >
          <label>
            Votre réponse, visible sur le site
            <textarea rows={3} maxLength={1000} value={reply} onChange={(e) => setReply(e.target.value)} autoFocus />
          </label>
          <div className="actions">
            <button className="b b--dark">Enregistrer la réponse</button>
            <button type="button" className="b" onClick={() => { setAnswering(false); setReply(r.reply); }}>
              Annuler
            </button>
          </div>
        </form>
      )}
      {r.status === "invited" && (
        <ShareLink r={r} phone={phone}>
          {remove}
        </ShareLink>
      )}
      {r.status !== "invited" && !answering && (
        <div className="actions">
          {(r.status === "pending" || r.status === "hidden") && (
            <button className="b b--main" onClick={() => set("published", "Avis publié")}>
              Publier
            </button>
          )}
          {(r.status === "pending" || r.status === "published") && (
            <button className="b" onClick={() => set("hidden", "Avis masqué")}>
              {r.status === "pending" ? "Ne pas publier" : "Masquer"}
            </button>
          )}
          <button className="b" onClick={() => setAnswering(true)}>
            {r.reply ? "Modifier la réponse" : "Répondre"}
          </button>
          {remove}
        </div>
      )}
    </li>
  );
}
