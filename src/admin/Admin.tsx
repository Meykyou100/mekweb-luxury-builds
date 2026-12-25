import { useCallback, useEffect, useRef, useState } from "react";
import { openStore, type Quote, type Request, type Store } from "./store";
import { Requests } from "./Requests";
import { Quotes } from "./Quotes";
import { blankQuote } from "./format";

export type Run = (work: () => Promise<unknown>, done?: string) => Promise<boolean>;

function Login({ store, onDone }: { store: Store; onDone: () => void }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      await store.signIn(String(data.get("email")).trim(), String(data.get("password")));
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Connexion impossible.");
      setBusy(false);
    }
  };
  return (
    <main className="gate">
      <form className="gate__box" onSubmit={submit}>
        <img src="/brand/mekweb-logo-trim.png" alt="MekWeb Agency" width={957} height={307} />
        <h1>Connexion</h1>
        <label>
          E-mail
          <input name="email" type="email" autoComplete="username" required autoFocus />
        </label>
        <label>
          Mot de passe
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        {error && <p role="alert" className="gate__error">{error}</p>}
        <button className="b b--main" disabled={busy}>
          {busy ? "Connexion…" : "Se connecter"}
        </button>
      </form>
    </main>
  );
}

function Notice({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <main className="gate">
      <div className="gate__box">
        <img src="/brand/mekweb-logo-trim.png" alt="MekWeb Agency" width={957} height={307} />
        <h1>{title}</h1>
        {children}
      </div>
    </main>
  );
}

export function Admin() {
  const [store, setStore] = useState<Store | null | undefined>();
  const [user, setUser] = useState<string | null | undefined>();
  const [requests, setRequests] = useState<Request[] | null>(null);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [tab, setTab] = useState<"requests" | "quotes">("requests");
  const [openRequest, setOpenRequest] = useState<string | null>(null);
  const [draft, setDraft] = useState<Quote | null>(null);
  const [toast, setToast] = useState<{ text: string; bad?: boolean } | null>(null);
  /** Set by the quote editor: unsaved text must not be lost by a click elsewhere. */
  const unsaved = useRef(false);

  useEffect(() => {
    openStore().then(setStore, () => setStore(null));
  }, []);
  const readSession = useCallback(() => {
    store?.session().then(setUser, () => setUser(null));
  }, [store]);
  useEffect(readSession, [readSession]);

  const refresh = useCallback(async () => {
    if (!store) return;
    const [r, q] = await Promise.all([store.requests(), store.quotes()]);
    setRequests(r);
    setQuotes(q);
  }, [store]);

  useEffect(() => {
    if (!user) return;
    const load = () => document.visibilityState === "visible" && refresh().catch(() => setToast({ text: "Les demandes ne se chargent pas. Vérifiez votre réseau.", bad: true }));
    load();
    const timer = setInterval(load, 60_000);
    document.addEventListener("visibilitychange", load);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", load);
    };
  }, [user, refresh]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), toast.bad ? 7000 : 2500);
    return () => clearTimeout(t);
  }, [toast]);

  const fresh = requests?.filter((r) => r.status === "new").length ?? 0;
  useEffect(() => {
    document.title = `${fresh ? `(${fresh}) ` : ""}Admin | MekWeb Agency`;
  }, [fresh]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => unsaved.current && e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, []);

  /** Runs a change, reloads what is shown, and says what happened. */
  const run: Run = async (work, done) => {
    try {
      await work();
      await refresh();
      if (done) setToast({ text: done });
      return true;
    } catch (e) {
      console.error(e);
      setToast({ text: "La modification n’a pas été enregistrée. Réessayez.", bad: true });
      return false;
    }
  };
  const leaveDraft = () => {
    if (unsaved.current && !confirm("Ce devis n’est pas enregistré. Quitter quand même ?")) return false;
    unsaved.current = false;
    setDraft(null);
    return true;
  };

  if (store === undefined || (store && user === undefined)) return null;
  if (!store)
    return (
      <Notice title="L’admin n’est pas encore connecté">
        <p>Il manque la base de données. Les étapes sont dans le fichier docs/ADMIN.md du projet. En attendant, les demandes arrivent sur WhatsApp et par e-mail.</p>
      </Notice>
    );
  if (!user) return <Login store={store} onDone={readSession} />;

  const go = (t: typeof tab) => leaveDraft() && setTab(t);
  return (
    <>
      <header className="bar">
        <img src="/brand/mekweb-logo-trim-dark.png" alt="MekWeb Agency" width={957} height={307} />
        <nav aria-label="Admin">
          <button aria-current={tab === "requests" ? "page" : undefined} onClick={() => go("requests")}>
            Demandes{fresh > 0 && <span className="bar__count" aria-label={`${fresh} nouvelles`}>{fresh}</span>}
          </button>
          <button aria-current={tab === "quotes" ? "page" : undefined} onClick={() => go("quotes")}>
            Devis
          </button>
        </nav>
        {store.demo ? (
          <span className="bar__demo">Données inventées</span>
        ) : (
          <button className="bar__out" onClick={() => leaveDraft() && store.signOut().then(() => { setRequests(null); setQuotes([]); setUser(null); })}>
            Se déconnecter
          </button>
        )}
      </header>
      <main className="page">
        {requests === null ? (
          <p className="empty">Chargement…</p>
        ) : tab === "requests" ? (
          <Requests
            store={store}
            run={run}
            requests={requests}
            quotes={quotes}
            openId={openRequest}
            onOpen={setOpenRequest}
            onQuote={(q) => {
              setDraft(q);
              setTab("quotes");
              scrollTo(0, 0);
            }}
          />
        ) : (
          <Quotes store={store} run={run} quotes={quotes} draft={draft} unsaved={unsaved} onOpen={(q) => { setDraft(q ?? blankQuote()); scrollTo(0, 0); }} onClose={leaveDraft} onSaved={setDraft} />
        )}
      </main>
      <div className="toast" role="status" data-show={toast ? "" : undefined} data-bad={toast?.bad ? "" : undefined}>
        {toast?.text}
      </div>
    </>
  );
}
