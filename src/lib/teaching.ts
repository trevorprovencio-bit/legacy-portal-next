// The teacher side: each teacher's classes, rosters, updates, files, attendance and payouts.
// Parent class pages, Home, the charter packet and Admin > Teacher payouts read the same functions.
import { CLASS_DATA, shortTeacher } from './class-data';
import { TERMS, TODAY, daysOff, shortDay, weekday } from './co-op-dates';
import { familiesOf } from './families';
import { bill } from './family-bill';
import type { Shared } from './shared';
import { DAYS, kidsOf, levelOf } from './timetable';

export type Mark = 'here' | 'late' | 'absent';
export type Entry = { mark: Mark; why?: string };
export type Marks = Record<string, Entry>;
export type Photo = { id: string; name: string };
export type Post = { id: string; date: string; at?: number; title: string; body: string; photos?: Photo[] };
export type FileKind = 'Handout' | 'Assignment' | 'Work sample' | 'Syllabus';
export type ClassFile = { id: string; cls: string; name: string; file: string; kind: FileKind; size: number; date: string; student?: string; due?: string };
export type Teaching = {
  as?: string;
  cls?: string;
  posts?: Record<string, Post[]>;
  files?: ClassFile[];
  /** By "class|date", then by student. */
  attendance?: Record<string, Marks>;
  connected?: string[];
  invited?: string[];
};

export type ClassInfo = { name: string; when: string; day: string; kid: string; teacher: string; room: string; ages: string; price: string; initial: string; posts: { by: string; title: string; body: string }[] };
const CLASSES = CLASS_DATA as unknown as Record<string, ClassInfo>;

/** Merges a change into the teacher part of the shared store. */
export const teach = (d: Shared, patch: Partial<Teaching>): Partial<Shared> => ({ teaching: { ...d.teaching, ...patch } });

// ---- Teachers and classes
export const teacherOf = (c: ClassInfo) => shortTeacher(c.teacher) as string;
export const TEACHERS = [...new Set(Object.values(CLASSES).map(teacherOf))].sort((a, b) => a.split(' ').pop()!.localeCompare(b.split(' ').pop()!));
export const classesOf = (teacher: string) => Object.values(CLASSES).filter((c) => teacherOf(c) === teacher)
  .sort((a, b) => dayOf(a) - dayOf(b) || periodsOf(a)[0] - periodsOf(b)[0]);
/** 0 is Monday. */
export const dayOf = (c: ClassInfo) => DAYS.indexOf(c.day.replace(/s$/, ''));
export function periodsOf(c: ClassInfo): number[] {
  const [, from, to] = /Periods? (\d)(?:–(\d))?/.exec(c.when)!;
  return to ? [+from, +to] : [+from];
}
/** "8:45 – 9:45 AM" */
export const timeOf = (c: ClassInfo) => c.when.split(' · ').pop()!;
export const teacherNow = (d: Shared) => d.teaching?.as ?? 'Ms. Claire';
export const meetsToday = (d: Shared, c: ClassInfo) => sessionsOf(d, c).includes(TODAY);
/** The class the teacher is working on: the one picked, or today's, or the first. */
export function classNow(d: Shared): ClassInfo {
  const list = classesOf(teacherNow(d));
  return list.find((c) => c.name === d.teaching?.cls) ?? list.find((c) => meetsToday(d, c)) ?? list[0];
}

/** The days a class met this fall, through `to`. Days off are left out. */
export function sessionsOf(d: Shared, c: ClassInfo, to: string = TODAY): string[] {
  const off = daysOff(d), out: string[] = [];
  for (let t = Date.parse(TERMS.fall[0]); ; t += 864e5) {
    const day = new Date(t).toISOString().slice(0, 10);
    if (day > to || day > TERMS.fall[1]) return out;
    if (weekday(day) === DAYS[dayOf(c)] && !off[day]) out.push(day);
  }
}
/** The next day this class meets after today, this fall. */
export const nextSession = (d: Shared, c: ClassInfo) => sessionsOf(d, c, TERMS.fall[1]).find((x) => x > TODAY);

// ---- Rosters
export type Student = { name: string; first: string; grade: string };
const CLASS_SIZE = 14;
export const fullName = (kid: string) => kid + ' Carter';
/** Who is in a class: Lucy or Owen, and other member families' students in the class's grades (sample data). */
export function rosterOf(d: Shared, c: ClassInfo): Student[] {
  const level = (s: string) => (s === 'K' ? 0 : parseInt(s, 10));
  const [, low, high] = /^(K|\d)[a-z]*(?:–(\d))?/.exec(c.ages)!;
  const mine = kidsOf(d).filter((k) => k.name === c.kid).map((k) => ({ name: fullName(k.name), first: k.name, grade: k.grade }));
  // A family the office adds later has a dash in its id. Its students haven't registered, so they join no class here.
  const others = familiesOf(d).filter((f) => f.id !== 'carter' && !f.id.includes('-')).flatMap((f) => f.students.map((s) => ({ name: s.name + ' ' + f.name, first: s.name, grade: s.grade })))
    .filter((s) => levelOf(s.grade) >= level(low) && levelOf(s.grade) <= level(high ?? low));
  return [...mine, ...others.slice(0, CLASS_SIZE - mine.length)].sort((a, b) => a.first.localeCompare(b.first));
}

// ---- Attendance
export const WHY = ['Sick', 'Family trip', 'Appointment', 'No reason given'];
const slot = (c: ClassInfo, date: string) => c.name + '|' + date;
const hash = (s: string) => [...s].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 7);
function sampleMark(c: ClassInfo, date: string, student: Student, index: number): Entry {
  if (student.name === fullName(c.kid)) return index === 6 ? { mark: 'absent', why: 'Sick' } : { mark: 'here' };
  const n = hash(student.name + date + c.name) % 40;
  return n < 2 ? { mark: 'absent', why: WHY[n] } : n < 4 ? { mark: 'late' } : { mark: 'here' };
}
/** One class day's marks, or null when attendance hasn't been taken. Days before today start with sample marks. */
export function marksOf(d: Shared, c: ClassInfo, date: string): Marks | null {
  const saved = d.teaching?.attendance?.[slot(c, date)];
  if (saved) return saved;
  if (date >= TODAY) return null;
  const index = sessionsOf(d, c).indexOf(date);
  return Object.fromEntries(rosterOf(d, c).map((s) => [s.name, sampleMark(c, date, s, index)]));
}
export const saveMarks = (d: Shared, c: ClassInfo, date: string, marks: Marks) => teach(d, { attendance: { ...d.teaching?.attendance, [slot(c, date)]: marks } });
export const count = (marks: Marks, mark: Mark) => Object.values(marks).filter((x) => x.mark === mark).length;

/** One student's days in one class. `entry` is null for a day not marked yet. */
export function recordOf(d: Shared, cls: string, student: string, from: string = TERMS.fall[0], to: string = TODAY) {
  const c = CLASSES[cls];
  const days = sessionsOf(d, c, to).filter((x) => x >= from).map((date) => ({ date, entry: marksOf(d, c, date)?.[student] ?? null }));
  const marked = days.filter((x) => x.entry), attended = marked.filter((x) => x.entry!.mark !== 'absent').length;
  return { days, held: marked.length, attended, hours: attended * periodsOf(c).length };
}

// ---- Updates
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** Newest first. A class starts with the sample posts in class-data.js. */
export function postsOf(d: Shared, cls: string): Post[] {
  return d.teaching?.posts?.[cls] ?? CLASSES[cls].posts.map((p, i) => {
    const [, mon, day] = /(\w{3}) (\d+)$/.exec(p.by)!;
    return { id: 'sample-' + i, date: '2026-' + String(MONTHS.indexOf(mon) + 1).padStart(2, '0') + '-' + day.padStart(2, '0'), title: p.title, body: p.body };
  });
}
export const savePosts = (d: Shared, cls: string, posts: Post[]) => teach(d, { posts: { ...d.teaching?.posts, [cls]: posts } });
export const byLine = (cls: string, p: Post) => teacherOf(CLASSES[cls]) + ' · ' + shortDay(p.date);
export const isNew = (p: Post) => !p.id.startsWith('sample-');

/** The newest update from each of these students' classes, newest first. On the same day, today's classes come first. */
export function latestUpdates(d: Shared, kids: string[]) {
  const today = weekday(TODAY);
  return Object.values(CLASSES).filter((c) => kids.includes(c.kid)).flatMap((c) => postsOf(d, c.name).slice(0, 1).map((post) => ({ c, post, today: c.day.startsWith(today) })))
    .sort((a, b) => b.post.date.localeCompare(a.post.date) || (b.post.at ?? 0) - (a.post.at ?? 0) || +b.today - +a.today)
    .map(({ c, post }) => ({ kid: c.kid, cls: c.name, initial: c.initial, teacher: teacherOf(c), when: shortDay(post.date), title: post.title, body: post.body }));
}

// ---- Files
export const FILE_KINDS: { kind: FileKind; about: string }[] = [
  { kind: 'Handout', about: 'Readings, slides and anything to look at' },
  { kind: 'Assignment', about: 'Also shows under Assignments' },
  { kind: 'Work sample', about: 'One student’s work, seen only by that family' },
  { kind: 'Syllabus', about: 'Course plan or unit list' },
];
export const filesOf = (d: Shared, cls: string) => (d.teaching?.files ?? []).filter((f) => f.cls === cls);
/** What one student's family can see: files for the whole class, and that student's own. */
export const filesFor = (d: Shared, cls: string, student: string) => filesOf(d, cls).filter((f) => !f.student || f.student === student);

// ---- Payouts
const NOT_CONNECTED = ['Mrs. Kim', 'Mrs. Avery'];
export const NEXT_PAYOUT = '2026-12-18';
const PAST = [['2026-09-18', 0.4], ['2026-10-16', 0.3], ['2026-11-20', 0.2]] as const;
const cents = (n: number) => Math.round(n * 100) / 100;
/** Class fees go to the teacher as families pay them. What the Carters still owe holds back that much of the next payout. */
export function payoutsOf(d: Shared, teacher: string) {
  const classes = classesOf(teacher).map((c) => {
    const students = rosterOf(d, c).length, price = +/\$(\d+)/.exec(c.price)![1];
    return { name: c.name, students, price, total: students * price };
  });
  const total = classes.reduce((a, c) => a + c.total, 0), late = NOT_CONNECTED.includes(teacher);
  const connected = !late || !!d.teaching?.connected?.includes(teacher);
  const history = late ? [] : PAST.map(([date, part]) => ({ date, amt: Math.round(total * part) })).reverse();
  const paid = history.reduce((a, x) => a + x.amt, 0);
  const unpaid = cents((bill(d).items as { group: string; who?: string; left: number }[]).filter((x) => x.group === 'classes' && x.who === teacher).reduce((a, x) => a + x.left, 0));
  return { classes, total, connected, history, paid, unpaid, next: cents(total - paid - unpaid), invited: !!d.teaching?.invited?.includes(teacher) };
}
