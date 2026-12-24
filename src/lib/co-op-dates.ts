// The co-op's dates: one list that admin edits and every parent screen reads.
import type { Shared } from './shared';

export type DateType = 'event' | 'off' | 'deadline';
export type CoopDate = { id: string; date: string; end?: string; title: string; type: DateType; time: string; about?: string; href?: string; cta?: string };

export const TODAY = '2026-12-15';
export const YEAR = { first: '2026-08-01', last: '2027-06-30' };
export const TERMS = { fall: ['2026-09-08', '2026-12-17'], spring: ['2027-01-06', '2027-05-20'] } as const;

const event = (id: string, date: string, title: string, time: string, about: string, href?: string, cta?: string): CoopDate => ({ id, date, title, type: 'event', time, about, href, cta });
const deadline = (id: string, date: string, title: string, time: string, about: string, href?: string, cta?: string): CoopDate => ({ id, date, title, type: 'deadline', time, about, href, cta });
const off = (id: string, date: string, title: string, end?: string): CoopDate => ({ id, date, end, title, type: 'off', time: 'No classes' });

const START: CoopDate[] = [
  event('picnic', '2026-09-04', 'Back-to-school picnic', '5:00 – 7:00 PM', 'Park lawn. Bring a blanket and a dish to share.'),
  off('labor', '2026-09-07', 'Labor Day'),
  event('fall', '2026-09-08', 'First day of fall classes', 'All day', 'Drop-off opens at 8:30 AM. Pick up lanyards at the front desk.', '/schedule', 'See the schedule'),
  event('festival', '2026-10-29', 'Fall festival', '12:00 – 3:00 PM', 'Games, a costume parade and a bake sale on the patio.'),
  off('veterans', '2026-11-11', 'Veterans Day'),
  off('thanksgiving', '2026-11-23', 'Thanksgiving break', '2026-11-27'),
  event('showcase', '2026-12-17', 'Winter showcase', '1:00 – 2:30 PM', 'Classes share songs, art and projects in the main hall. Last day before winter break.'),
  deadline('lunch', '2026-12-18', 'Lunch orders close for January', '12:00 PM', 'Order January lunches by noon.', '/lunch', 'Order lunch'),
  off('winter', '2026-12-18', 'Winter break', '2027-01-05'),
  event('spring', '2027-01-06', 'Spring classes begin', 'All day', 'First day of the spring semester. Drop-off opens at 8:30 AM. Check your schedule for room changes.', '/schedule?term=spring', 'See the schedule'),
  event('pno', '2027-01-09', "Parent's Night Out", '4:00 – 7:00 PM', 'Drop the kids off for dinner, snacks and a movie. $25 per student.', '/events?event=pno', 'Register'),
  event('tour', '2027-01-12', 'Campus tour for new families', '10:00 – 11:00 AM', 'Invite a family to tour classrooms and meet teachers.', '/events?event=tour', 'RSVP'),
  deadline('closes', '2027-01-15', 'Spring registration closes', '11:59 PM', 'Renew your membership and choose spring classes.', '/registration', 'Register now'),
  deadline('tuition', '2027-01-15', 'Spring tuition due', '11:59 PM', 'Pay spring class fees, or set up a payment plan.', '/payments', 'Pay now'),
  off('mlk', '2027-01-18', 'MLK Day'),
  event('belt', '2027-01-25', 'Martial arts belt check', '2:00 – 3:00 PM', 'Families are welcome to watch in the gym.', '/events?event=belt', 'See the event'),
  event('valentine', '2027-02-11', 'Valentine craft day', '12:05 – 12:50 PM', 'Kids make cards during lunch. All supplies provided.', '/events?event=valentine', 'See the event'),
  off('presidents', '2027-02-15', "Presidents' Day"),
  deadline('hours', '2027-02-19', 'Volunteer hours check-in', 'All day', 'Each family needs at least 6 spring hours signed up.', '/volunteering', 'Sign up for a shift'),
  deadline('yearbook', '2027-03-05', 'Yearbook orders due', '11:59 PM', 'Order a printed yearbook for $30.', '/resources/handbook?d=yearbook', 'Open the order form'),
  event('science', '2027-03-11', 'Science fair', '1:00 – 3:00 PM', 'Projects from every science class, judged by parent volunteers.'),
  off('springbreak', '2027-03-29', 'Spring break', '2027-04-02'),
  event('field', '2027-05-19', 'Field day', '9:00 AM – 12:00 PM', 'Relay races and water games on the field. Wear sneakers.'),
  event('last', '2027-05-20', 'Spring showcase and last day', '1:00 – 2:30 PM', 'End-of-year performances and a farewell for graduating students.'),
  off('memorial', '2027-05-31', 'Memorial Day'),
];

const byDate = (a: CoopDate, b: CoopDate) => a.date.localeCompare(b.date);
export const coopDates = (d: Shared) => [...(d.dates ?? START)].sort(byDate);
export const dateById = (d: Shared, id: string) => coopDates(d).find((x) => x.id === id);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const utc = (iso: string) => new Date(iso + 'T00:00:00Z');
/** "Jan 9" */
export const shortDay = (iso: string) => MONTHS[+iso.slice(5, 7) - 1] + ' ' + +iso.slice(8, 10);
export const weekday = (iso: string) => WEEKDAYS[utc(iso).getUTCDay()];
/** "Sat, Jan 9" */
export const dayText = (iso: string) => weekday(iso).slice(0, 3) + ', ' + shortDay(iso);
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
