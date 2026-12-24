// Who the family's students are and what each one has this fall. Everything that shows a week reads this.
import { CLASS_DATA, shortTeacher } from './class-data';
import type { Shared } from './shared';
import { getStore } from './store';

export type Kid = { name: string; grade: string; level: number; ini: string; dot: string; soft: string; ink: string };
export const GRADES = ['TK', 'Kindergarten', '1st grade', '2nd grade', '3rd grade', '4th grade', '5th grade', '6th grade', '7th grade', '8th grade'];
/** TK is -1, kindergarten 0, 1st grade 1 and so on. */
export const levelOf = (grade: string) => GRADES.indexOf(grade) - 1;
const COLORS = [['#5266eb', '#e4e7fc', '#3a47b8'], ['#0b6b52', '#dff3ec', '#0f6b52'], ['#7c4dcc', '#f1eafb', '#5e34a8'], ['#7a5310', '#fdf3df', '#7a5310']];

/** Lucy, Owen, and any student an admin has approved since. */
export function kidsOf(d: Shared): Kid[] {
  const list = [...(d.isNew ? [] : [{ name: 'Lucy', grade: '2nd grade' }, { name: 'Owen', grade: '6th grade' }]), ...(d.newKids ?? []).filter((k) => k.approved)];
  return list.map(({ name, grade }, i) => { const [dot, soft, ink] = COLORS[i % COLORS.length]; return { name, grade, level: levelOf(grade), ini: name[0].toUpperCase(), dot, soft, ink }; });
}
/** The student picked in the "Lucy / Owen" switch. The choice carries from screen to screen. */
export const kidOf = (d: Shared) => kidsOf(d).find((k) => k.name === d.kid) ?? kidsOf(d)[0];

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday'];
export const PERIODS: [number, string, string][] = [[1, '8:45', '9:45'], [2, '9:55', '10:55'], [3, '11:05', '12:05'], [4, '12:50', '1:50'], [5, '2:00', '3:00']];
export const LUNCH = ['12:05', '12:50'];
const after = (p: number) => PERIODS.find(([n]) => n === p)!;
/** "8:45 – 10:55" for periods 1 and 2 */
export const periodTime = (periods: number[]) => after(periods[0])[1] + ' – ' + after(periods[periods.length - 1])[2];
export const periodLabel = (periods: number[]) => (periods.length > 1 ? 'Period ' + periods[0] + '–' + periods[periods.length - 1] : 'Period ' + periods[0]);

/** One class on one weekday (0 is Monday). */
export type Slot = { name: string; day: number; periods: number[]; teacher: string; room: string };
type ClassInfo = { name: string; when: string; day: string; kid: string; teacher: string; room: string };
/** A new family joins for spring, so it has no fall classes (even if a child is also called Lucy). */
export function fallClasses(kid: string): Slot[] {
  if ((getStore() as Shared).isNew) return [];
  return (Object.values(CLASS_DATA) as ClassInfo[]).filter((c) => c.kid === kid).map((c) => {
    const [, from, to] = /Periods? (\d)(?:–(\d))?/.exec(c.when)!;
    return { name: c.name, day: DAYS.indexOf(c.day.replace(/s$/, '')), periods: to ? [+from, +to] : [+from], teacher: shortTeacher(c.teacher), room: c.room };
  });
}
/** One day in order, with lunch in its place when there are classes that day. */
export function dayPlan(classes: Slot[], day: number) {
  const rows = classes.filter((c) => c.day === day).sort((a, b) => a.periods[0] - b.periods[0])
    .map((c) => ({ start: after(c.periods[0])[1], end: after(c.periods[c.periods.length - 1])[2], name: c.name, teacher: c.teacher, room: c.room, lunch: false, first: c.periods[0] }));
  if (!rows.length) return rows;
  return [...rows, { start: LUNCH[0], end: LUNCH[1], name: 'Lunch', teacher: '', room: 'Patio', lunch: true, first: 3.5 }].sort((a, b) => a.first - b.first);
}
/** "2:00" as "2:00 PM" */
export const clock = (t: string) => t + (+t.split(':')[0] >= 8 && +t.split(':')[0] < 12 ? ' AM' : ' PM');
