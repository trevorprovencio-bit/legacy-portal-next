// Volunteer check-in for today's shifts, sign-up sheets and year-long jobs. Everything is co-op-wide, so the
// check-in screen, the office and parents all read the same list.
import { coop } from './data';
import type { HelperShift, Job, Sheet } from './data/types';
import { NOW, TODAY, dayText, shortDay, timesOf, weekday } from './co-op-dates';
import type { Shared } from './shared';

export type { HelperShift, Job, Sheet } from './data/types';
export type Helper = { who: string; family: string };
/** Someone who signed up for a sheet item or a job. `slot` is the job's id, or the sheet's and the item's. */
export type Claim = Helper & { id: string; slot: string };
export type Helping = {
  pin?: string;
  /** Check-in and check-out times by shift. An entry replaces the sample times. */
  marks?: Record<string, { in?: string; out?: string }>;
  /** Who has a shift now, when it isn't who it was planned for. */
  took?: Record<string, Helper>;
  claims?: Claim[];
  sheets?: Sheet[];
  jobs?: Job[];
};

const of = (d: Shared): Helping => d.helping ?? {};
const change = (d: Shared, patch: Partial<Helping>): Partial<Shared> => ({ helping: { ...of(d), ...patch } });

// ---- Names and times
/** "Tessa Brooks" as "Tessa B.", which is all a shared screen shows. */
export const shortName = (name: string) => { const w = name.trim().split(/\s+/); return w.length > 1 ? w[0] + ' ' + w[w.length - 1][0] + '.' : w[0]; };
export const firstName = (name: string) => name.trim().split(/\s+/)[0];
const mins = (t: string) => +t.slice(0, 2) * 60 + +t.slice(-2);
/** "13:05" as "1:05 PM" */
export const clockText = (t: string) => ((+t.slice(0, 2) + 11) % 12 + 1) + ':' + t.slice(-2) + (+t.slice(0, 2) < 12 ? ' AM' : ' PM');
const opened = Date.now();
/** The time in the demo: it starts at the sample day's time and runs on while the page is open. */
export function timeNow() {
  const at = mins(NOW) + Math.floor((Date.now() - opened) / 60000);
  return String(Math.floor(at / 60) % 24).padStart(2, '0') + ':' + String(at % 60).padStart(2, '0');
}

// ---- Check-in
/** Minutes after the start that count as late, from the handbook. */
const LATE = 15;
export type Status = 'open' | 'due' | 'late' | 'missed' | 'here' | 'done';
export type TodayShift = HelperShift & { status: Status; start: string; end: string; /** Minutes late they checked in, or 0. */ lateBy: number };
export function todayList(d: Shared, now: string): TodayShift[] {
  const { marks = {}, took = {} } = of(d);
  return coop.todayShifts.map((planned) => {
    const x: HelperShift = { ...planned, ...took[planned.id], ...(marks[planned.id] ? { in: undefined, out: undefined, ...marks[planned.id] } : {}) };
    const [a, b] = timesOf(x.time)!, start = a.slice(0, 2) + ':' + a.slice(2), end = b.slice(0, 2) + ':' + b.slice(2);
    const status: Status = x.out ? 'done' : x.in ? 'here' : !x.who ? 'open' : mins(now) >= mins(end) ? 'missed' : mins(now) >= mins(start) + LATE ? 'late' : 'due';
    const by = x.in ? mins(x.in) - mins(start) : 0;
    return { ...x, status, start, end, lateBy: by >= LATE ? by : 0 };
  });
}
export const hoursText = (h: number) => h + (h === 1 ? ' hour' : ' hours');
const mark = (d: Shared, id: string, m: { in?: string; out?: string }) => change(d, { marks: { ...of(d).marks, [id]: m } });
/** `helper` is set when someone takes an open shift or covers for another parent. */
export const checkIn = (d: Shared, id: string, at: string, helper?: Helper): Partial<Shared> => change({ ...d, ...mark(d, id, { in: at }) }, helper ? { took: { ...of(d).took, [id]: helper } } : {});
export const checkOut = (d: Shared, id: string, at: string) => mark(d, id, { in: todayList(d, at).find((x) => x.id === id)?.in ?? at, out: at });
/** Takes back the last step: the check-out if there is one, otherwise the check-in and any cover that came with it. */
export function undoMark(d: Shared, id: string): Partial<Shared> {
  const x = todayList(d, NOW).find((s) => s.id === id)!;
  if (x.out) return mark(d, id, { in: x.in });
  const took = { ...of(d).took };
  delete took[id];
  return change({ ...d, ...mark(d, id, {}) }, { took });
}
export const pinOf = (d: Shared) => of(d).pin ?? coop.checkInPin;
export const setPin = (d: Shared, pin: string) => change(d, { pin });

/** Shifts a family finished today, for its own list of fall shifts. */
export const finishedToday = (d: Shared, family: string) => todayList(d, NOW).filter((x) => x.family === family && x.status === 'done').map((x) => {
  const [mon, day] = shortDay(TODAY).split(' ');
  return { id: 'today-' + x.id, mon: mon.toUpperCase(), day, role: x.role, when: weekday(TODAY).slice(0, 3) + ' · ' + x.time, who: firstName(x.who!), hrs: x.hrs };
});

// ---- Sign-up sheets and jobs
export const familyIdOf = (d: Shared) => (d.isNew ? 'new-family' : 'carter');
export const slotOf = (sheet: string, item: string) => sheet + '|' + item;
const claimsOn = (d: Shared, slot: string) => (of(d).claims ?? []).filter((c) => c.slot === slot);
/** Sheets that aren't over yet, soonest first. */
export const sheetsOf = (d: Shared) => [...(of(d).sheets ?? coop.sheets)].filter((s) => s.date >= TODAY).sort((a, b) => a.date.localeCompare(b.date)).map((s) => ({
  ...s, when: dayText(s.date), items: s.items.map((i) => { const claims = claimsOn(d, slotOf(s.id, i.id)); return { ...i, claims, slot: slotOf(s.id, i.id), left: Math.max(0, i.need - i.filled.length - claims.length) }; }),
}));
/** `who` is the sample holder, and `claim` someone who took it in the portal. */
export const jobsOf = (d: Shared) => (of(d).jobs ?? coop.jobs).map((j) => ({ ...j, claim: claimsOn(d, j.id)[0] }));
/** Does nothing if the last place went while the page was open. */
export function claim(d: Shared, slot: string, helper: Helper): Partial<Shared> {
  const free = sheetsOf(d).some((s) => s.items.some((i) => i.slot === slot && i.left > 0)) || jobsOf(d).some((j) => j.id === slot && !j.who && !j.claim);
  return free ? change(d, { claims: [...(of(d).claims ?? []), { ...helper, slot, id: slot + '-' + Date.now() }] }) : {};
}
export const unclaim = (d: Shared, id: string) => change(d, { claims: (of(d).claims ?? []).filter((c) => c.id !== id) });
export const addSheet = (d: Shared, s: Sheet) => change(d, { sheets: [...(of(d).sheets ?? coop.sheets), s] });
export const addJob = (d: Shared, j: Job) => change(d, { jobs: [...(of(d).jobs ?? coop.jobs), j] });
/** Opens a job again, whoever has it. */
export const reopenJob = (d: Shared, id: string) => change(d, { jobs: (of(d).jobs ?? coop.jobs).map((j) => (j.id === id ? { ...j, who: undefined } : j)), claims: (of(d).claims ?? []).filter((c) => c.slot !== id) });
