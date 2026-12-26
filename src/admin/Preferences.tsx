import { useEffect, useState } from "react";
import type { Screen } from "./Admin";
import { csv, download, meeting, shortDate, statusLabel } from "./format";
import { pushState, turnOff, turnOn, type PushState } from "./notifications";
import type { Settings, Store } from "./store";

const DAYS = [["Lundi", 1], ["Mardi", 2], ["Mercredi", 3], ["Jeudi", 4], ["Vendredi", 5], ["Samedi", 6], ["Dimanche", 0]] as const;

function usePush(store: Store) {
  const [state, setState] = useState<PushState | null>(null);
  const [note, setNote] = useState("");
  useEffect(() => {
    pushState().then(setState, () => setState("unsupported"));
  }, []);
  const change = (work: () => Promise<PushState>) => {
    setNote("");
    work().then(setState, (e) => {
      console.error(e);
      setNote("Cela n’a pas fonctionné. Vérifiez votre réseau et réessayez.");
    });
  };
  const test = () =>
    store.testNotification().then(
      (n) => setNote(n ? "Notification envoyée. Elle arrive dans quelques secondes." : "Aucun appareil ne l’a reçue. Désactivez puis réactivez les notifications."),
      () => setNote("L’envoi a échoué. Réessayez."),
    );
  return { state, note, on: () => change(() => turnOn(store)), off: () => change(() => turnOff(store)), test };
}

const INSTALL = "Sur iPhone : ouvrez cette page dans Safari, touchez Partager, puis « Sur l’écran d’accueil ». Ouvrez ensuite l’admin depuis cette icône et revenez ici.";

/** On the first screen, until notifications are on (or the reminder is put aside). */
export function NotificationsPrompt({ store }: { store: Store }) {
  const push = usePush(store);
  const [hidden, setHidden] = useState(() => localStorage.getItem("mw-push-later") === "1");
  if (hidden || (push.state !== "off" && push.state !== "install")) return null;
  return (
    <div className="ask">
      <p>
        <strong>Soyez prévenu tout de suite.</strong> {push.state === "install" ? INSTALL : "Recevez une notification sur cet appareil à chaque demande, même quand l’admin est fermé."}
      </p>
      <div className="actions">
        {push.state === "off" && (
          <button className="b b--main" onClick={push.on}>
            Activer les notifications
          </button>
        )}
        <button
          className="quiet"
          onClick={() => {
            localStorage.setItem("mw-push-later", "1");
            setHidden(true);
          }}
        >
          Plus tard
        </button>
      </div>
      {push.note && <p role="alert">{push.note}</p>}
    </div>
  );
}

export function Preferences({ store, data, run, user, onSignOut }: Screen & { user: string; onSignOut: () => void }) {
  const push = usePush(store);
  const s = data.settings;
  const today = new Date().toLocaleDateString("sv-SE"); // yyyy-mm-dd, local
  const [day, setDay] = useState("");
  const save = (patch: Partial<Settings>, done: string) => run(() => store.saveSettings(patch), done);
  const closed = s.closed_dates.filter((d) => d >= today).sort();

  const exportRequests = () => {
    const rows = data.requests.map((r) => [r.reference, shortDate(r.created_at), r.kind === "rdv" ? "Appel" : "Devis", statusLabel(r.status), r.name, r.phone, r.email, r.company, r.service, meeting(r), r.message, r.notes]);
    download(new File([csv([["Référence", "Reçue le", "Type", "Statut", "Nom", "Téléphone", "E-mail", "Entreprise", "Besoin", "Rendez-vous", "Message", "Notes"], ...rows])], `demandes-${today}.csv`, { type: "text/csv" }));
  };

  return (
    <section className="column prefs">
      <h1>Réglages</h1>

      <section>
        <h2>Notifications</h2>
        {push.state === "on" && <p>Activées sur cet appareil.</p>}
        {push.state === "off" && <p>Recevez une notification sur cet appareil à chaque demande et à chaque avis, même quand l’admin est fermé.</p>}
        {push.state === "install" && <p>{INSTALL}</p>}
        {push.state === "blocked" && <p>Votre navigateur les bloque pour ce site. Autorisez-les dans ses réglages, puis rechargez la page.</p>}
        {push.state === "unsupported" && <p>Ce navigateur ne les accepte pas. Essayez avec Chrome, ou depuis votre téléphone.</p>}
        <div className="actions">
          {push.state === "off" && (
            <button className="b b--main" onClick={push.on}>
              Activer les notifications
            </button>
          )}
          {push.state === "on" && (
            <>
              <button className="b" onClick={push.test}>
                Envoyer un essai
              </button>
              <button className="b" onClick={push.off}>
                Désactiver ici
              </button>
            </>
          )}
        </div>
        {push.note && <p role="status">{push.note}</p>}
        <label className="check">
          <input type="checkbox" checked={s.notify_clicks} onChange={(e) => save({ notify_clicks: e.target.checked }, e.target.checked ? "Vous serez prévenu aussi des clics" : "Demandes et avis seulement")} />
          <span>Me prévenir aussi quand quelqu’un clique sur WhatsApp, le téléphone, l’e-mail ou Instagram</span>
        </label>
      </section>

      <section>
        <h2>Jours ouverts aux appels</h2>
        <p className="hint">Le calendrier de la page Contact suit ces réglages.</p>
        <div className="stages">
          {DAYS.map(([label, n]) => (
            <label key={n}>
              <input type="checkbox" checked={s.open_days.includes(n)} onChange={(e) => save({ open_days: e.target.checked ? [...s.open_days, n].sort() : s.open_days.filter((d) => d !== n) }, e.target.checked ? `${label} ouvert` : `${label} fermé`)} />
              <span>{label}</span>
            </label>
          ))}
        </div>
        {s.open_days.length === 0 && <p className="problem">Aucun jour n’est ouvert : personne ne peut réserver un appel.</p>}
        <form
          className="when__fields"
          onSubmit={(e) => {
            e.preventDefault();
            if (day && !s.closed_dates.includes(day)) save({ closed_dates: [...closed, day].sort() }, "Jour fermé");
            setDay("");
          }}
        >
          <label>
            Fermer un jour précis
            <input type="date" min={today} value={day} onChange={(e) => setDay(e.target.value)} />
          </label>
          <button className="b" disabled={!day}>
            Fermer ce jour
          </button>
        </form>
        {closed.length > 0 && (
          <ul className="closed">
            {closed.map((d) => (
              <li key={d}>
                {shortDate(d)}
                <button className="quiet" onClick={() => save({ closed_dates: closed.filter((x) => x !== d) }, "Jour rouvert")}>
                  Rouvrir
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2>Vos données</h2>
        <p className="hint">Toutes vos demandes dans un fichier qui s’ouvre avec Excel ou Google Sheets.</p>
        <button className="b" onClick={exportRequests} disabled={!data.requests.length}>
          Exporter les demandes
        </button>
      </section>

      {!store.demo && (
        <section>
          <h2>Compte</h2>
          <p>{user}</p>
          <button className="b" onClick={onSignOut}>
            Se déconnecter
          </button>
        </section>
      )}
    </section>
  );
}
