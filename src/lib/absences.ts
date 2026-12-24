// Absences a parent reports ahead of class. Every teacher that day gets a message, and the class list starts with the student marked absent.
import type { Absence, Shared } from './shared';
import { newId } from './shared';
import { NOW, TERMS, TODAY, addDays, daysOff, dayText, weekday } from './co-op-dates';
import type { Marks } from './teaching';
import { DAYS, dayPlan, fallClasses, minutes } from './timetable';

export type AbsenceDay = { date: string; classes: { name: string; start: string; teacher: string }[] };

/** The days left this semester when a student has class. Today leaves out classes that are over. */
export function daysToMiss(d: Shared, kid: string): AbsenceDay[] {
  const off = daysOff(d), classes = fallClasses(kid), out: AbsenceDay[] = [];
  for (let date = TODAY; date <= TERMS.fall[1]; date = addDays(date, 1)) {
    const day = DAYS.indexOf(weekday(date));
    if (day < 0 || off[date]) continue;
    const left = dayPlan(classes, day).filter((c) => !c.lunch && (date > TODAY || minutes(c.end) > minutes(NOW)) && !awayOn(d, kid, date, c.name));
    if (left.length) out.push({ date, classes: left.map(({ name, start, teacher }) => ({ name, start, teacher })) });
  }
  return out;
}
export const awayOn = (d: Shared, kid: string, date: string, cls: string) => (d.absences ?? []).some((a) => a.kid === kid && a.date === date && a.classes.some((c) => c.name === cls));

const names = (list: string[]) => (list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1]);
export const teachersIn = (classes: { teacher: string }[]) => [...new Set(classes.map((c) => c.teacher))];
/** One message to each teacher, naming only their own classes. */
function tell(d: Shared, classes: AbsenceDay['classes'], text: (theirs: string) => string) {
  const sent = { ...d.sentMessages };
  teachersIn(classes).forEach((t) => { sent[t] = [...(sent[t] ?? []), text(names(classes.filter((c) => c.teacher === t).map((c) => c.name)))]; });
  return sent;
}
export function reportAbsence(d: Shared, kid: string, date: string, classes: AbsenceDay['classes'], why: string): Partial<Shared> {
  const absence: Absence = { id: newId('away'), kid, date, classes, why };
  return { absences: [...(d.absences ?? []), absence], sentMessages: tell(d, classes, (theirs) => kid + ' will miss ' + theirs + ' on ' + dayText(date) + '.' + (why ? ' Reason: ' + why.toLowerCase() + '.' : '')) };
}
export function takeBackAbsence(d: Shared, id: string): Partial<Shared> {
  const a = d.absences?.find((x) => x.id === id);
  if (!a) return {};
  return { absences: d.absences!.filter((x) => x.id !== id), sentMessages: tell(d, a.classes, (theirs) => 'Change of plan: ' + a.kid + ' will be in ' + theirs + ' on ' + dayText(a.date) + ' after all.') };
}
/** What families already told us about one class day, by student. */
export const toldAbsent = (d: Shared, cls: string, date: string, fullName: (kid: string) => string): Marks =>
  Object.fromEntries((d.absences ?? []).filter((a) => a.date === date && a.classes.some((c) => c.name === cls)).map((a) => [fullName(a.kid), { mark: 'absent' as const, why: a.why || 'No reason given' }]));
