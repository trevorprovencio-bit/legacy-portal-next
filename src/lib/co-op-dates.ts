// The co-op's dates: one list that admin edits and every parent screen reads.
import { coop } from './data';
import type { CoopDate } from './data/types';
import type { Shared } from './shared';

export type { CoopDate, DateType } from './data/types';

export const TODAY = coop.today;
export const NOW = coop.now;
export const YEAR = { first: coop.year.first, last: coop.year.last };
export const TERMS = coop.year.terms;

const byDate = (a: CoopDate, b: CoopDate) => a.date.localeCompare(b.date);
export const coopDates = (d: Shared) => [...(d.dates ?? coop.dates)].sort(byDate);
export const dateById = (d: Shared, id: string) => coopDates(d).find((x) => x.id === id);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const utc = (iso: string) => new Date(iso + 'T00:00:00Z');
/** "Jan 9" */
export const shortDay = (iso: string) => MONTHS[+iso.slice(5, 7) - 1] + ' ' + +iso.slice(8, 10);
export const weekday = (iso: string) => WEEKDAYS[utc(iso).getUTCDay()];
/** "Sat, Jan 9" */
export const dayText = (iso: string) => weekday(iso).slice(0, 3) + ', ' + shortDay(iso);
/** "Tuesday, December 15" */
export const longDay = (iso: string) => weekday(iso) + ', ' + new Date(iso + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' }) + ' ' + +iso.slice(8, 10);
/** A number of days before or after. */
export const addDays = (iso: string, n: number) => new Date(Date.parse(iso) + n * 864e5).toISOString().slice(0, 10);
/** "Dec 18 – Jan 5", or just the day when it is one day. */
export const rangeText = (x: CoopDate) => (x.end && x.end > x.date ? shortDay(x.date) + ' – ' + (x.end.slice(0, 7) === x.date.slice(0, 7) ? String(+x.end.slice(8, 10)) : shortDay(x.end)) : shortDay(x.date));

/** Every day a date covers, first to last. */
export function daysOf(x: { date: string; end?: string }): string[] {
  const out = [];
  for (let t = utc(x.date); t <= utc(x.end && x.end > x.date ? x.end : x.date); t = new Date(t.getTime() + 864e5)) out.push(t.toISOString().slice(0, 10));
  return out;
}
/** Days with no classes, each with its reason. */
export function daysOff(d: Shared): Record<string, string> {
  return Object.fromEntries(coopDates(d).filter((x) => x.type === 'off').flatMap((x) => daysOf(x).map((day) => [day, x.title])));
}
/** "4:00 – 7:00 PM" as ["1600", "1900"], or null for all-day and free text. */
export function timesOf(time: string): [string, string] | null {
  const to = (h: string, m: string, ap: string) => String((+h % 12) + (ap.toUpperCase() === 'PM' ? 12 : 0)).padStart(2, '0') + m;
  const span = /(\d+):(\d+)\s*(AM|PM)?\s*[–-]\s*(\d+):(\d+)\s*(AM|PM)/i.exec(time);
  if (span) return [to(span[1], span[2], span[3] ?? span[6]), to(span[4], span[5], span[6])];
  const one = /(\d+):(\d+)\s*(AM|PM)/i.exec(time);
  return one ? [to(one[1], one[2], one[3]), to(one[1], one[2], one[3])] : null;
}
