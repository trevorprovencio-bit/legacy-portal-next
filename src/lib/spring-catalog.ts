// Spring 2027 registration: the class list and the settings admin controls, and what each student has picked.
import { coop } from './data';
import type { SpringClass } from './data/types';
import { DAYS, fallClasses, kidsOf, periodLabel, periodTime, type Slot } from './timetable';
import { dateById, TODAY } from './co-op-dates';
import type { Shared } from './shared';

export type { SpringClass } from './data/types';
export const catalogOf = (d: Shared) => d.catalog ?? coop.springClasses;
const grade = (n: number) => (n < 0 ? 'TK' : n === 0 ? 'K' : n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'));
/** "1st–5th grade" */
export const gradeText = (x: { lo: number; hi: number }) => (x.lo === x.hi ? grade(x.lo) : grade(x.lo) + '–' + grade(x.hi)) + (x.hi > 0 ? ' grade' : '');
export const overlaps = (a: SpringClass, b: SpringClass) => a.day === b.day && a.periods.some((p) => b.periods.includes(p));

export type RegSetup = { open: boolean; membership: number; buyout: number; charter: boolean; approval: boolean; closes: string };
/** The closing day is the calendar's own "Spring registration closes" date, so the two always agree. */
export function regSetup(d: Shared): RegSetup {
  return { ...coop.registration, ...d.regSetup, closes: dateById(d, 'closes')?.date ?? '2027-01-15' };
}
export const regIsOpen = (d: Shared) => regSetup(d).open && regSetup(d).closes >= TODAY;

export type Booked = SpringClass & { kid: string; when: string };
export type Registration = { step: number; track: number; picks: Record<string, string[]>; read: boolean; contacts: boolean; /** The classes each student's charter school pays for, by id. */ charter: Record<string, string[]>; done: boolean; booked?: Booked[] };
/** Nothing is picked, and nothing is added to the total, until a parent picks it. `track` is 2 for a buy-out; the rest is worked out by trackOf. */
const REG_START: Registration = { step: 0, track: 1, picks: {}, read: false, contacts: false, charter: {}, done: false };
/** A new family gave an emergency contact when they joined. */
const NEW_START: Registration = { ...REG_START, contacts: true };
export const regOf = (d: Shared): Registration => ({ ...(d.isNew ? NEW_START : REG_START), ...d.reg });
export const tracksOf = (d: Shared): [string, number][] => [[coop.oneTrackGoal + ' hours', 0], [coop.volunteerGoal + ' hours', 0], ['Buy out of shifts', regSetup(d).buyout]];
/** 0 when the classes picked are on one pair of days (Mon/Wed or Tue/Thu), 1 when they're on both, 2 for a buy-out. */
export function trackOf(d: Shared) {
  if (regOf(d).track === 2) return 2;
  const days = pickedClasses(d).map((x) => x.day);
  return days.some((x) => x % 2 === 0) && days.some((x) => x % 2 === 1) ? 1 : 0;
}
/** The student's fall classes that run again this spring on the same day with a place left, and the ones that don't. */
export function fallAgain(d: Shared, kid: string) {
  const fall = fallClasses(kid), again = catalogOf(d).filter((x) => !x.hidden && seatsLeft(d, x, kid) > 0 && fall.some((f) => f.name === x.name && f.day === x.day));
  return { again, gone: fall.filter((f) => !again.some((x) => x.name === f.name && x.day === f.day)).map((f) => f.name) };
}

/** Seats in a class that the other family using this portal has paid for. */
const bookedElsewhere = (d: Shared, id: string) => ((d.isNew ? d.neighbor : d.newcomer)?.reg?.booked ?? []).filter((b) => b.id === id).length;
/** Classes picked so far, for one student or the whole family, in week order. Once paid, the list is fixed.
 *  Until then a pick is dropped when the office hides the class or another family pays for its last seat. */
export function pickedClasses(d: Shared, kid?: string): Booked[] {
  const reg = regOf(d), used: Record<string, number> = {};
  const seat = (x: SpringClass) => (used[x.id] = (used[x.id] ?? bookedElsewhere(d, x.id)) + 1) <= x.spots;
  const all = reg.done && reg.booked ? reg.booked : kidsOf(d).flatMap((k) => catalogOf(d).filter((x) => !x.hidden && (reg.picks[k.name] ?? []).includes(x.id) && seat(x)).map((x) => ({ ...x, kid: k.name, when: DAYS[x.day].slice(0, 3) + ' · ' + periodTime(x.periods).split(' ')[0] })));
  return all.filter((x) => !kid || x.kid === kid).sort((a, b) => a.day - b.day || a.periods[0] - b.periods[0]);
}
/** Seats still open to a student, after what brothers and sisters have picked. */
export const seatsLeft = (d: Shared, x: SpringClass, kid?: string) => x.spots - bookedElsewhere(d, x.id) - pickedClasses(d).filter((b) => b.id === x.id && b.kid !== kid).length;
/** What a family has to finish before it can pay for registration. */
export const readyToPay = (d: Shared) => regOf(d).read && regOf(d).contacts && pickedClasses(d).length > 0;
/** Picks a class for a student, or takes it back. A class at the same time is swapped out.
 *  A class that is dropped also loses its "the school pays" mark, so picking it again starts fresh. */
export function togglePick(d: Shared, kid: string, x: SpringClass): Partial<Shared> {
  const reg = regOf(d), mine = reg.picks[kid] ?? [], list = catalogOf(d);
  const next = mine.includes(x.id) ? mine.filter((id) => id !== x.id) : [...mine.filter((id) => { const o = list.find((y) => y.id === id); return !!o && !overlaps(o, x); }), x.id];
  return { reg: { ...reg, picks: { ...reg.picks, [kid]: next }, charter: { ...reg.charter, [kid]: (reg.charter[kid] ?? []).filter((id) => next.includes(id)) } } };
}
/** The classes of one weekday, grouped by period. */
export function periodsOn(d: Shared, day: number) {
  const groups = new Map<string, { periods: number[]; classes: SpringClass[] }>();
  catalogOf(d).filter((x) => x.day === day && !x.hidden).forEach((x) => { const k = x.periods.join(); if (!groups.has(k)) groups.set(k, { periods: x.periods, classes: [] }); groups.get(k)!.classes.push(x); });
  return [...groups.values()].sort((a, b) => a.periods[0] - b.periods[0] || b.periods.length - a.periods.length).map((g) => ({ ...g, label: periodLabel(g.periods), time: periodTime(g.periods) }));
}
export const springSlots = (d: Shared, kid: string): Slot[] => (regOf(d).done ? pickedClasses(d, kid).map((x) => ({ name: x.name, day: x.day, periods: x.periods, teacher: x.teacher, room: '' })) : []);

/** The charter school that can be billed for a student, or '' if there isn't one. New families type it in as they register. */
export const schoolOf = (d: Shared, kid: string) => String(d.saved?.['school-' + kid] ?? (d.isNew ? '' : coop.family.students.find((s) => s.name === kid)?.charterSchool) ?? '').trim();
/** The school paying for a picked class, or '' when the family pays. */
export const paidBySchool = (d: Shared, p: { id: string; kid: string }) => (regSetup(d).charter && regOf(d).charter?.[p.kid]?.includes(p.id) ? schoolOf(d, p.kid) : '');
/** Moves classes to the student's charter school, or back to the family. */
export function billSchool(d: Shared, kid: string, ids: string[], on: boolean): Partial<Shared> {
  const reg = regOf(d), rest = (reg.charter?.[kid] ?? []).filter((id) => !ids.includes(id));
  return { reg: { ...reg, charter: { ...reg.charter, [kid]: on ? [...rest, ...ids] : rest } } };
}

/** What registration costs today. Classes a charter school pays for go to the school instead. */
export function regBill(d: Shared) {
  const setup = regSetup(d), track = tracksOf(d)[trackOf(d)][1];
  const picked = pickedClasses(d), sum = (list: Booked[]) => list.reduce((a, p) => a + p.price, 0);
  const classes = sum(picked), toCharter = sum(picked.filter((p) => paidBySchool(d, p)));
  return { classes, track, membership: setup.membership, toCharter, extras: setup.membership + track, total: classes - toCharter + setup.membership + track };
}
