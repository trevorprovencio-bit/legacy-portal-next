// Spring 2027 registration: the class list and the settings admin controls, and what each student has picked.
import { DAYS, kidsOf, periodLabel, periodTime, type Slot } from './timetable';
import { dateById, TODAY } from './co-op-dates';
import type { Shared } from './shared';

/** `lo` and `hi` are grade levels (kindergarten is 0). `hidden` classes are not offered to parents. */
export type SpringClass = { id: string; name: string; teacher: string; day: number; periods: number[]; spots: number; price: number; lo: number; hi: number; hidden?: boolean };
const c = (id: string, day: number, periods: number[], name: string, teacher: string, spots: number, price: number, lo: number, hi: number): SpringClass => ({ id, day, periods, name, teacher, spots, price, lo, hi });
const START: SpringClass[] = [
  c('m1', 0, [1, 2], 'Second Grade', 'Mrs. Bennett', 4, 350, 2, 2), c('m2', 0, [1, 2], 'Kindergarten Prep', 'Mrs. Lyle', 6, 350, -1, 0),
  c('m3', 0, [3], 'Spanish K–2', 'Sra. Ruiz', 3, 175, 0, 2), c('m4', 0, [3], 'Sign Language', 'Ms. Ford', 8, 175, 1, 8), c('m5', 0, [3], 'Writing Workshop 6–8', 'Mrs. Kim', 5, 175, 6, 8),
  c('m6', 0, [4], 'Math Games 1–3', 'Mrs. Patel', 5, 175, 1, 3), c('m7', 0, [4], 'Lego Engineering', 'Mr. Shaw', 2, 195, 1, 6),
  c('m8', 0, [5], 'Beginner Martial Arts', 'Sensei Cole', 6, 185, 1, 5), c('m9', 0, [5], 'Music & Movement', 'Ms. Park', 9, 175, 0, 3),
  c('t1', 1, [1], 'Marine Biology', 'Ms. Claire', 3, 175, 1, 5), c('t2', 1, [1], 'Rock Hounds Geology', 'Mr. Hale', 7, 175, 1, 5), c('t3', 1, [1], 'Pre-Algebra', 'Mr. Grant', 4, 195, 6, 8),
  c('t4', 1, [2], 'Kidokinetics Sports Play', 'Coach Dana', 5, 185, 0, 5), c('t5', 1, [2], 'Little Chefs', 'Mrs. Harper', 1, 210, 1, 5), c('t6', 1, [2], 'Earth Science', 'Mr. Dunn', 6, 195, 6, 8),
  c('t7', 1, [3], 'Harmony Grove Ceramics', 'Mrs. Ortiz', 4, 225, 1, 5), c('t8', 1, [3], 'Puppet Theater', 'Ms. Lane', 6, 175, 0, 5), c('t9', 1, [3], 'Literature & Composition', 'Mrs. Kim', 7, 175, 6, 8),
  c('t10', 1, [4], 'Wonderful World of Bugs', 'Mr. Hale', 6, 175, 1, 4), c('t11', 1, [4], 'Space Explorers', 'Mr. Reyes', 3, 175, 1, 5), c('t12', 1, [4], 'Robotics', 'Ms. Ito', 3, 225, 6, 8),
  c('t13', 1, [5], 'Writing Lab', 'Mrs. Kim', 8, 175, 2, 5), c('t14', 1, [5], 'Board Game Club', 'Mr. Lowe', 10, 150, 1, 8), c('t15', 1, [5], 'PE', 'Coach Dana', 9, 150, 6, 8),
  c('w1', 2, [1, 2], 'Second Grade', 'Mrs. Bennett', 4, 350, 2, 2), c('w2', 2, [1, 2], 'Kindergarten Prep', 'Mrs. Lyle', 6, 350, -1, 0), c('w3', 2, [1, 2], 'World History', 'Mr. Webb', 5, 350, 6, 8),
  c('w4', 2, [3], 'Countries & Cultures', 'Mrs. Nguyen', 5, 175, 1, 5), c('w5', 2, [3], 'Pioneer History', 'Mr. Webb', 7, 175, 2, 8),
  c('w6', 2, [4], 'Chess4Kidz', 'Mr. Lowe', 9, 175, 1, 5), c('w7', 2, [4], 'Coding Basics', 'Ms. Ito', 2, 195, 2, 8),
  c('w8', 2, [5], 'Art: Drawing & Painting', 'Ms. Rivera', 3, 195, 1, 5), c('w9', 2, [5], 'Choir', 'Mrs. Day', 12, 150, 1, 8),
  c('h1', 3, [2], 'Study Hall', 'Mr. Grant', 15, 125, 0, 8), c('h2', 3, [2], 'Reading Buddies', 'Mrs. Cho', 6, 150, 0, 3),
  c('h3', 3, [3], 'Science Buddies', 'Mr. Hale', 4, 175, 1, 3), c('h4', 3, [3], 'Nature Journaling', 'Ms. Bloom', 8, 175, 1, 8),
  c('h5', 3, [4], 'Homesteading & Gardening', 'Mrs. Avery', 5, 185, 1, 5), c('h6', 3, [4], 'Sewing Circle', 'Mrs. Grey', 6, 195, 2, 8),
  c('h7', 3, [5], 'Creative Storytelling', 'Mrs. Kim', 7, 175, 0, 3), c('h8', 3, [5], 'Drama Club', 'Ms. Lane', 4, 175, 6, 8),
];
export const catalogOf = (d: Shared) => d.catalog ?? START;
const grade = (n: number) => (n < 0 ? 'TK' : n === 0 ? 'K' : n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'));
/** "1st–5th grade" */
export const gradeText = (x: { lo: number; hi: number }) => (x.lo === x.hi ? grade(x.lo) : grade(x.lo) + '–' + grade(x.hi)) + (x.hi > 0 ? ' grade' : '');
export const overlaps = (a: SpringClass, b: SpringClass) => a.day === b.day && a.periods.some((p) => b.periods.includes(p));

export type RegSetup = { open: boolean; membership: number; buyout: number; charter: boolean; closes: string };
/** The closing day is the calendar's own "Spring registration closes" date, so the two always agree. */
export function regSetup(d: Shared): RegSetup {
  return { open: true, membership: 150, buyout: 540, charter: true, ...d.regSetup, closes: dateById(d, 'closes')?.date ?? '2027-01-15' };
}
export const regIsOpen = (d: Shared) => regSetup(d).open && regSetup(d).closes >= TODAY;

export type Booked = SpringClass & { kid: string; when: string };
export type Registration = { step: number; track: number; picks: Record<string, string[]>; read: boolean; contacts: boolean; charter: boolean; done: boolean; booked?: Booked[] };
/** Each student starts with this fall's Tuesday classes. */
const REG_START: Registration = { step: 0, track: 1, picks: { Lucy: ['t1', 't4', 't7', 't10', 't13'], Owen: ['t3', 't6', 't9', 't12', 't15'] }, read: false, contacts: false, charter: false, done: false };
/** A new family starts with nothing picked. They gave an emergency contact when they joined. */
const NEW_START: Registration = { ...REG_START, picks: {}, contacts: true };
export const regOf = (d: Shared): Registration => ({ ...(d.isNew ? NEW_START : REG_START), ...d.reg });
export const tracksOf = (d: Shared): [string, string, number][] => [['12-hour track', 'One parent, about 1 shift a month', 0], ['18-hour track', 'Both tracks; most families pick this', 0], ['Buy out of shifts', 'Pay instead of volunteering', regSetup(d).buyout]];

/** Classes picked so far, for one student or the whole family, in week order. Once paid, the list is fixed. */
export function pickedClasses(d: Shared, kid?: string): Booked[] {
  const reg = regOf(d);
  const all = reg.done && reg.booked ? reg.booked : kidsOf(d).flatMap((k) => catalogOf(d).filter((x) => !x.hidden && (reg.picks[k.name] ?? []).includes(x.id)).map((x) => ({ ...x, kid: k.name, when: DAYS[x.day].slice(0, 3) + ' · ' + periodTime(x.periods).split(' ')[0] })));
  return all.filter((x) => !kid || x.kid === kid).sort((a, b) => a.day - b.day || a.periods[0] - b.periods[0]);
}
/** Seats still open to a student, after what brothers and sisters have picked. */
export const seatsLeft = (d: Shared, x: SpringClass, kid?: string) => x.spots - pickedClasses(d).filter((b) => b.id === x.id && b.kid !== kid).length;
/** Picks a class for a student, or takes it back. A class at the same time is swapped out. */
export function togglePick(d: Shared, kid: string, x: SpringClass): Partial<Shared> {
  const reg = regOf(d), mine = reg.picks[kid] ?? [], list = catalogOf(d);
  const next = mine.includes(x.id) ? mine.filter((id) => id !== x.id) : [...mine.filter((id) => { const o = list.find((y) => y.id === id); return !!o && !overlaps(o, x); }), x.id];
  return { reg: { ...reg, picks: { ...reg.picks, [kid]: next } } };
}
/** The classes of one weekday, grouped by period. */
export function periodsOn(d: Shared, day: number) {
  const groups = new Map<string, { periods: number[]; classes: SpringClass[] }>();
  catalogOf(d).filter((x) => x.day === day && !x.hidden).forEach((x) => { const k = x.periods.join(); if (!groups.has(k)) groups.set(k, { periods: x.periods, classes: [] }); groups.get(k)!.classes.push(x); });
  return [...groups.values()].sort((a, b) => a.periods[0] - b.periods[0] || b.periods.length - a.periods.length).map((g) => ({ ...g, label: periodLabel(g.periods), time: periodTime(g.periods) }));
}
export const springSlots = (d: Shared, kid: string): Slot[] => (regOf(d).done ? pickedClasses(d, kid).map((x) => ({ name: x.name, day: x.day, periods: x.periods, teacher: x.teacher, room: '' })) : []);

/** What registration costs today. Charter-funded classes go to the school instead. */
export function regBill(d: Shared) {
  const reg = regOf(d), setup = regSetup(d), track = tracksOf(d)[reg.track][2];
  const classes = pickedClasses(d).reduce((a, p) => a + p.price, 0);
  const toCharter = reg.charter && setup.charter ? classes : 0;
  return { classes, track, membership: setup.membership, toCharter, extras: setup.membership + track, total: classes - toCharter + setup.membership + track };
}
