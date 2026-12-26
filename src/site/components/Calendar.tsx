import { useRef, useState } from "react";
import { addDays, dayLabel, firstOpenDay, fromIso, isOpen as isOpenDay, monthDays, monthLabel, toIso, type Availability } from "@site/integrations/booking";
import { Arrow } from "./Icons";

const shortMonth = new Intl.DateTimeFormat("fr-FR", { month: "short" });
const WEEKDAYS = ["lun", "mar", "mer", "jeu", "ven", "sam", "dim"];
const STEP: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

/**
 * One month at a time, in six full weeks. `today` is null in the prerendered page (the build date would be
 * wrong for the visitor): the grid then keeps its place, empty, until the browser fills it.
 */
export function Calendar({ today, rules, value, onChange, invalid }: { today: Date | null; rules: Availability; value: string; onChange: (iso: string) => void; invalid?: boolean }) {
  const isOpen = (d: Date, from: Date) => isOpenDay(d, from, rules);
  const first = today && firstOpenDay(today, rules);
  const [shift, setShift] = useState(0);
  const grid = useRef<HTMLDivElement>(null);
  const view = first && new Date(first.getFullYear(), first.getMonth() + shift, 1);
  const days = view ? monthDays(view.getFullYear(), view.getMonth()) : null;
  const inView = (d: Date) => d.getMonth() === view?.getMonth();
  const hasOpenDay = (offset: number) =>
    Boolean(today && first && monthDays(first.getFullYear(), first.getMonth() + offset).some((d) => d.getMonth() === (first.getMonth() + offset + 12) % 12 && isOpen(d, today)));

  /** The one day reachable with Tab; arrows move between the open days. */
  const open = days?.filter((d) => today && isOpen(d, today)) ?? [];
  const tabStop = open.find((d) => toIso(d) === value) ?? open[0];

  const focusDay = (d: Date) => requestAnimationFrame(() => grid.current?.querySelector<HTMLElement>(`[data-day="${toIso(d)}"]`)?.focus());
  const onKeyDown = (e: React.KeyboardEvent, from: Date) => {
    const step = STEP[e.key];
    if (!step || !today || !first) return;
    e.preventDefault();
    let next = addDays(from, step);
    for (let i = 0; i < 14 && !isOpen(next, today); i++) next = addDays(next, step);
    if (!isOpen(next, today)) return;
    if (!days?.some((d) => toIso(d) === toIso(next))) setShift((next.getFullYear() - first.getFullYear()) * 12 + next.getMonth() - first.getMonth());
    focusDay(next);
  };

  if (today && !first) return <p className="cal__none">Aucun jour n’est ouvert pour le moment. Écrivez-nous sur WhatsApp, nous trouverons un horaire.</p>;
  return (
    <div className="cal" role="group" aria-labelledby="cal-month" aria-describedby={invalid ? "date-err" : undefined}>
      <div className="cal__head">
        <strong id="cal-month" aria-live="polite">
          {view ? monthLabel(view.getFullYear(), view.getMonth()) : "\u00a0"}
        </strong>
        <button type="button" className="cal__nav cal__nav--prev" aria-label="Mois précédent" disabled={!hasOpenDay(shift - 1)} onClick={() => setShift(shift - 1)}>
          <Arrow />
        </button>
        <button type="button" className="cal__nav" aria-label="Mois suivant" disabled={!hasOpenDay(shift + 1)} onClick={() => setShift(shift + 1)}>
          <Arrow />
        </button>
      </div>
      <div className="cal__grid cal__grid--names" aria-hidden="true">
        {WEEKDAYS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="cal__grid" ref={grid}>
        {days && today
          ? days.map((d) => {
              const iso = toIso(d);
              /* the first days of the next month stay on the page, so its "1" carries the month's name */
              const month = !inView(d) && d.getDate() === 1 && <small>{shortMonth.format(d)}</small>;
              if (!isOpen(d, today))
                return (
                  <span key={iso} className="cal__day cal__day--off" aria-hidden="true">
                    {d.getDate()}
                    {month}
                  </span>
                );
              return (
                <button
                  key={iso}
                  type="button"
                  className="cal__day"
                  data-day={iso}
                  aria-label={dayLabel(d)}
                  aria-pressed={iso === value}
                  tabIndex={tabStop && iso === toIso(tabStop) ? 0 : -1}
                  onClick={() => onChange(iso)}
                  onKeyDown={(e) => onKeyDown(e, fromIso(iso))}
                >
                  {d.getDate()}
                  {month}
                </button>
              );
            })
          : Array.from({ length: 42 }, (_, i) => <span key={i} className="cal__day" />)}
      </div>
    </div>
  );
}
