// A month grid is too narrow for titles on a phone. There, each day shows dots, and the day you tap lists its dates below the month.
// The .cal-day and .cal-list rules in globals.css show these under 640px only.
import type { ReactNode } from 'react';

const pad = (n: number) => String(n).padStart(2, '0');

/** The day the list shows: the one tapped, or today, or the first day with something on. `m` counts from 0. */
export function shownDay(tapped: string | null, y: number, m: number, today: string, busy: string[]): string {
  const month = `${y}-${pad(m + 1)}`;
  return [tapped, today, ...[...busy].sort()].find((d) => d?.startsWith(month)) ?? month + '-01';
}

export function DayButton({ num, dots, label, today, faded, picked, pick }: { num: number | string; dots: string[]; label: string; today?: boolean; faded?: boolean; picked: boolean; pick: () => void }) {
  return (
    <button type="button" className="cal-day" aria-label={label} aria-pressed={picked} data-today={today || undefined} data-faded={faded || undefined} onClick={pick}>
      <span>{num}</span>
      <span aria-hidden="true" className="cal-dots">{!faded && dots.slice(0, 3).map((c, i) => <i key={i} style={{ background: c }} />)}</span>
    </button>
  );
}

export function DayList({ title, items, empty, children }: { title: string; items: { label: string; sub: string; dot: string; on: boolean; pick: () => void }[]; empty: string; children?: ReactNode }) {
  return (
    <div className="cal-list" aria-live="polite">
      <h3>{title}</h3>
      {items.map((x, i) => (
        <button key={i} type="button" aria-pressed={x.on} onClick={x.pick}>
          <i aria-hidden="true" style={{ background: x.dot }} />
          <span><b>{x.label}</b><small>{x.sub}</small></span>
        </button>
      ))}
      {!items.length && <p>{empty}</p>}
      {children}
    </div>
  );
}
