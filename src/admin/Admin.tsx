import { useCallback, useEffect, useRef, useState } from "react";
import { OWN_DEVICE } from "@site/lib/contactEvents";
import { Dashboard } from "./Dashboard";
import { Posts } from "./Posts";
import { Preferences } from "./Preferences";
import { Projects } from "./Projects";
import { Quotes } from "./Quotes";
import { Requests } from "./Requests";
import { Reviews } from "./Reviews";
import { keepOn, turnOff } from "./notifications";
import { openStore, type Data, type Store } from "./store";

/** `done` is what the user reads afterwards; a function when it depends on how the work went ("" says nothing). */
export type Run = (work: () => Promise<unknown>, done?: string | (() => string)) => Promise<boolean>;
/** What every screen receives. */
export type Screen = {
  store: Store;
  data: Data;
  run: Run;
  /** The open item: "" for the list, "nouveau" for a new one. */
  id: string;
  /** Opens "demandes", "devis/<id>", "blog/nouveau"… Refused when the user prefers to keep unsaved work. */
  go: (to: string) => boolean;
  /** The new item was saved: its address changes, the screen stays. */
  settle: (to: string) => void;
  unsaved: React.MutableRefObject<boolean>;
};

const tabs = [
  { id: "accueil", label: "Accueil", icon: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z", view: Dashboard },
  { id: "demandes", label: "Demandes", icon: "M3 13h5l1.5 3h5L16 13h5M5.5 5h13L21 13v6H3v-6z", view: Requests },
  { id: "devis", label: "Devis", icon: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6", view: Quotes },
  { id: "projets", label: "Projets", icon: "M3 7h18v12H3zM9 7V4.5h6V7M3 12.5h18", view: Projects },
  { id: "avis", label: "Avis", icon: "M12 3.5l2.6 5.5 6 .7-4.4 4.1 1.2 5.9L12 16.8l-5.4 2.9 1.2-5.9L3.4 9.7l6-.7z", view: Reviews },
  { id: "blog", label: "Blog", icon: "M4 20h4L19 9l-4-4L4 16zM13 7l4 4", view: Posts },
] as const;
const SETTINGS = "reglages";

type Route = { tab: string; id: string; /** changes at each visit, so that a screen starts fresh */ visit: number };
const read = (): Omit<Route, "visit"> => {
  const [tab, id = ""] = location.hash.slice(1).split("/");
  return tab === SETTINGS || tabs.some((t) => t.id === tab) ? { tab, id } : { tab: "accueil", id: "" };
};

function useRoute() {
  const [route, setRoute] = useState<Route>(() => ({ ...read(), visit: 0 }));
  /** Set by the editors: unsaved text must not be lost by a click elsewhere. */
  const unsaved = useRef(false);
  const shown = useRef(location.hash);
  const mayLeave = () => {
    if (unsaved.current && !confirm("Vos modifications ne sont pas enregistrées. Quitter quand même ?")) return false;
    unsaved.current = false;
    return true;
  };
  const open = useCallback(() => {
    shown.current = location.hash;
    setRoute((r) => ({ ...read(), visit: r.visit + 1 }));
    scrollTo(0, 0);
  }, []);
  useEffect(() => {
    // the browser's back and forward buttons
    const moved = () => {
      if (location.hash === shown.current) return;
      if (mayLeave()) open();
      else history.pushState(null, "", shown.current || "#accueil");
    };
    const warn = (e: BeforeUnloadEvent) => unsaved.current && e.preventDefault();
    addEventListener("popstate", moved);
    addEventListener("beforeunload", warn);
    return () => {
      removeEventListener("popstate", moved);
      removeEventListener("beforeunload", warn);
    };
  }, [open]);
  const go = useCallback(
    (to: string) => {
      if (!mayLeave()) return false;
      if (`#${to}` !== location.hash) history.pushState(null, "", `#${to}`);
      open();
      return true;
    },
    [open],
  );
  const settle = useCallback((to: string) => {
    history.replaceState(null, "", `#${to}`);
    shown.current = location.hash;
    setRoute((r) => ({ ...r, ...read() }));
  }, []);
  return { route, go, settle, unsaved };
}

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
        {error && <p role="alert" className="problem">{error}</p>}
        <button className="b b--main" disabled={busy}>
          {busy ? "Connexion…" : "Se connecter"}
        </button>
      </form>
    </main>
  );
}

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export function Admin() {
  const [store, setStore] = useState<Store | null | undefined>();
  const [user, setUser] = useState<string | null | undefined>();
  const [data, setData] = useState<Data | null>(null);
  const [toast, setToast] = useState<{ text: string; bad?: boolean } | null>(null);
  const { route, go, settle, unsaved } = useRoute();

  useEffect(() => {
    openStore().then(setStore, () => setStore(null));
  }, []);
  const readSession = useCallback(() => {
    store?.session().then(setUser, () => setUser(null));
  }, [store]);
  useEffect(readSession, [readSession]);

  const refresh = useCallback(async () => {
    if (store) setData(await store.load());
  }, [store]);

  useEffect(() => {
    if (!user || !store) return;
    try {
      localStorage.setItem(OWN_DEVICE, "1"); // our own clicks on the site are not counted
    } catch {
      /* storage refused */
    }
    keepOn(store).catch((e) => console.error(e));
    const load = () => document.visibilityState === "visible" && refresh().catch(() => setToast({ text: "Les données ne se chargent pas. Vérifiez votre réseau.", bad: true }));
    load();
    const timer = setInterval(load, 30_000);
    const message = (e: MessageEvent<{ refresh?: boolean; open?: string }>) => {
      if (e.data?.open) go(e.data.open);
      load();
    };
    document.addEventListener("visibilitychange", load);
    navigator.serviceWorker?.addEventListener("message", message);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", load);
      navigator.serviceWorker?.removeEventListener("message", message);
    };
  }, [user, store, refresh, go]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), toast.bad ? 7000 : 2500);
    return () => clearTimeout(t);
  }, [toast]);

  const counts: Record<string, number> = {
    demandes: data?.requests.filter((r) => r.status === "new").length ?? 0,
    avis: data?.reviews.filter((r) => r.status === "pending").length ?? 0,
  };
  const waiting = counts.demandes + counts.avis;
  useEffect(() => {
    document.title = `${waiting ? `(${waiting}) ` : ""}Admin | MekWeb Agency`;
    const app = navigator as { setAppBadge?: (n: number) => Promise<void> };
    if (data) app.setAppBadge?.(waiting).catch(() => {});
  }, [waiting, data]);

  /** Runs a change, reloads what is shown, and says what happened. */
  const run: Run = async (work, done) => {
    try {
      await work();
      await refresh();
      const text = typeof done === "function" ? done() : done;
      if (text) setToast({ text });
      return true;
    } catch (e) {
      console.error(e);
      setToast({ text: "La modification n’a pas été enregistrée. Réessayez.", bad: true });
      return false;
    }
  };

  if (store === undefined || (store && user === undefined)) return null;
  if (!store)
    return (
      <main className="gate">
        <div className="gate__box">
          <img src="/brand/mekweb-logo-trim.png" alt="MekWeb Agency" width={957} height={307} />
          <h1>L’admin n’est pas encore connecté</h1>
          <p>Il manque la base de données. Les étapes sont dans le fichier docs/ADMIN.md du projet. En attendant, les demandes arrivent sur WhatsApp et par e-mail.</p>
        </div>
      </main>
    );
  if (!user) return <Login store={store} onDone={readSession} />;

  const signOut = async () => {
    if (!go("accueil")) return;
    // a signed-out device must not keep showing clients' names
    await turnOff(store).catch((e) => console.error(e));
    await store.signOut();
    setData(null);
    setUser(null);
  };
  const View = tabs.find((t) => t.id === route.tab)?.view;
  const screen = data && { store, data, run, id: route.id, go, settle, unsaved };
  const current = (id: string) => (route.tab === id ? ("page" as const) : undefined);
  return (
    <>
      <header className="bar">
        <img src="/brand/mekweb-logo-trim-dark.png" alt="MekWeb Agency" width={957} height={307} />
        <nav aria-label="Admin" className="tabs">
          {tabs.map((t) => (
            <button key={t.id} aria-current={current(t.id)} onClick={() => go(t.id)}>
              <Icon d={t.icon} />
              {t.label}
              {counts[t.id] > 0 && (
                <span className="tabs__count">
                  {counts[t.id]} <span className="sr">à traiter</span>
                </span>
              )}
            </button>
          ))}
        </nav>
        {store.demo && <span className="bar__demo">Données inventées</span>}
        <button className="bar__settings" aria-current={current(SETTINGS)} onClick={() => go(SETTINGS)}>
          <Icon d="M4 7h9M17 7h3M4 17h3M11 17h9M15 4.8v4.4M9 14.8v4.4" />
          <span>Réglages</span>
        </button>
      </header>
      <main className="page">
        {!screen ? (
          <p className="empty">Chargement…</p>
        ) : View ? (
          // lists keep their filters while you open an item; editors start fresh at each visit
          <View key={route.tab === "devis" || route.tab === "blog" ? `${route.tab}${route.visit}` : route.tab} {...screen} />
        ) : (
          <Preferences {...screen} user={user} onSignOut={signOut} />
        )}
      </main>
      <div className="toast" role="status" data-show={toast ? "" : undefined} data-bad={toast?.bad ? "" : undefined}>
        {toast?.text}
      </div>
    </>
  );
}
