import { useState } from "react";
import type { Screen } from "./Admin";
import { NotificationsPrompt } from "./Preferences";
import { activityLabel, byMeeting, isUpcoming, meeting, pageName, since } from "./format";
import type { Data } from "./store";

const DAY = 86_400_000;

/** The numbers of the last 7 days, next to the 7 days before. */
function week(data: Data, now: number) {
  const count = (dates: string[]) => {
    const age = dates.map((d) => now - Date.parse(d));
    return [age.filter((a) => a < 7 * DAY).length, age.filter((a) => a >= 7 * DAY && a < 14 * DAY).length] as const;
  };
  const clicks = (kind: string) => count(data.activity.filter((a) => a.kind === kind).map((a) => a.created_at));
  const asked = (kind: string) => count(data.requests.filter((r) => r.kind === kind).map((r) => r.created_at));
  return [
    ["Demandes d’appel", asked("rdv")],
    ["Demandes de devis", asked("devis")],
    ["Clics sur WhatsApp", clicks("whatsapp")],
    ["Clics sur le téléphone", clicks("telephone")],
    ["Clics sur l’e-mail", clicks("email")],
    ["Clics sur Instagram", clicks("instagram")],
    ["Formulaires quittés", clicks("abandon")],
  ] as const;
}

type Entry = { key: string; at: string; text: string; detail: string; to?: string };
function feed(data: Data): Entry[] {
  return [
    ...data.requests.map((r) => ({ key: r.id, at: r.created_at, text: `${r.name} a demandé ${r.kind === "rdv" ? "un appel" : "un devis"}`, detail: r.service, to: `demandes/${r.id}` })),
    ...data.reviews.filter((r) => r.source === "lien" && r.submitted_at).map((r) => ({ key: r.id, at: r.submitted_at!, text: `${r.name} a laissé un avis`, detail: `${r.rating} sur 5`, to: `avis/${r.id}` })),
    ...data.activity.map((a) => ({ key: `a${a.id}`, at: a.created_at, text: activityLabel[a.kind], detail: `Page : ${pageName(a.page)}` })),
  ].sort((a, b) => b.at.localeCompare(a.at));
}

export function Dashboard({ store, data, go }: Screen) {
  const [shown, setShown] = useState(12);
  const fresh = data.requests.filter((r) => r.status === "new");
  const calls = data.requests.filter((r) => isUpcoming(r)).sort(byMeeting);
  const reviews = data.reviews.filter((r) => r.status === "pending");
  const entries = feed(data);

  return (
    <div className="home">
      <h1>{fresh.length + reviews.length ? "À faire" : "Tout est à jour"}</h1>
      <NotificationsPrompt store={store} />

      <div className="home__main">
        {fresh.length + reviews.length > 0 && (
          <ul className="todo">
            {fresh.map((r) => (
              <li key={r.id}>
                <button onClick={() => go(`demandes/${r.id}`)}>
                  <strong>{r.name}</strong>
                  <time dateTime={r.created_at}>{since(r.created_at)}</time>
                  <span>{r.kind === "rdv" ? meeting(r) : `Devis${r.service ? `, ${r.service.toLowerCase()}` : ""}`}</span>
                </button>
              </li>
            ))}
            {reviews.map((r) => (
              <li key={r.id}>
                <button onClick={() => go(`avis/${r.id}`)}>
                  <strong>Avis de {r.name}</strong>
                  <time dateTime={r.submitted_at ?? r.created_at}>{since(r.submitted_at ?? r.created_at)}</time>
                  <span>À lire avant de le publier</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        <section>
          <h2>Appels à venir</h2>
          {calls.length === 0 && <p className="hint">Aucun appel prévu.</p>}
          <ul>
            {calls.map((r) => (
              <li key={r.id}>
                <button className="row" onClick={() => go(`demandes/${r.id}`)}>
                  <strong>{meeting(r)}</strong>
                  {!r.meeting_time && <em data-status="new">Heure à fixer</em>}
                  <span>{[r.name, r.service].filter(Boolean).join(", ")}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="home__activity">
        <h2>Sur votre site</h2>
        {entries.length === 0 && <p className="hint">Rien pour le moment. Chaque demande, avis ou clic sur vos contacts s’affichera ici.</p>}
        <ul>
          {entries.slice(0, shown).map((e) => {
            const inside = (
              <>
                <strong>{e.text}</strong>
                <time dateTime={e.at}>{since(e.at)}</time>
                {e.detail && <span>{e.detail}</span>}
              </>
            );
            return <li key={e.key}>{e.to ? <button className="row" onClick={() => go(e.to!)}>{inside}</button> : <div className="row">{inside}</div>}</li>;
          })}
        </ul>
        {entries.length > shown && (
          <button className="b" onClick={() => setShown(shown + 30)}>
            Voir plus
          </button>
        )}
      </section>

      <section className="home__week">
        <h2>Votre semaine</h2>
        <table>
          <thead>
            <tr>
              <th scope="col">
                <span className="sr">Action</span>
              </th>
              <th scope="col">7 derniers jours</th>
              <th scope="col">7 jours d’avant</th>
            </tr>
          </thead>
          <tbody>
            {week(data, Date.now()).map(([label, [last, before]]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td>{last}</td>
                <td>{before}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="hint">Les clics sont anonymes : on ne sait pas qui a cliqué.</p>
      </section>
    </div>
  );
}
