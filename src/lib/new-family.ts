// A new family's first days: what they fill in at /join, and what is left to do before the first class.
import { coop } from './data';
import type { JoinForm, Person } from './data/types';
import { LUNCH_WEEK } from './family-bill';
import { TERMS, daysOf, daysOff, weekday } from './co-op-dates';
import type { Approval, Shared } from './shared';
import { heldBack } from './approval';
import { OFFICE } from './routes';
import { hoursOf, myShifts } from './shifts';
import { pickedClasses, regIsOpen, regOf, type Booked } from './spring-catalog';
import { DAYS, clock, kidsOf, periodTime } from './timetable';

export type { JoinForm, Person } from './data/types';
export const BLANK_PERSON: Person = { first: '', last: '', email: '', phone: '' };
export const BLANK_KID = { name: '', grade: '', notes: '' };
export const BLANK_JOIN: JoinForm = { you: BLANK_PERSON, other: null, kids: [BLANK_KID], address: '', contact: { name: '', phone: '' } };
/** Made-up details, for anyone who only wants to look around. */
export const SAMPLE_JOIN = coop.sampleJoin;

const filled = (s: string) => s.trim().length > 0;
const phoneOk = (s: string) => s.replace(/\D/g, '').length >= 10;
const personOk = (p: Person) => filled(p.first) && filled(p.last) && /^\S+@\S+$/.test(p.email.trim()) && phoneOk(p.phone);
/** The first step of the join form with something missing, or -1. The browser's Forward button can skip a step. */
export function unfinishedStep(f: JoinForm): number {
  const names = f.kids.map((k) => k.name.trim().toLowerCase());
  if (!personOk(f.you) || (f.other && !personOk(f.other))) return 0;
  if (!f.kids.length || f.kids.some((k) => !filled(k.name) || !k.grade) || new Set(names).size < names.length) return 1;
  return filled(f.address) && filled(f.contact.name) && phoneOk(f.contact.phone) ? -1 : 2;
}

const tidy = (s: string) => s.trim().replace(/\s+/g, ' ');
/** The form as the family's own saved data, in the shape every screen already reads. */
export function toFamily(f: JoinForm, approval?: Approval): Shared {
  const parent = (p: Person, role: string) => ({ role, name: tidy(p.first + ' ' + p.last), email: p.email.trim(), phone: p.phone.trim() });
  return {
    ...(approval ? { approval } : {}),
    family: [parent(f.you, 'Primary'), ...(f.other ? [parent(f.other, 'Secondary')] : [])],
    newKids: f.kids.map((k) => ({ name: tidy(k.name), grade: k.grade, approved: true })),
    saved: {
      address: tidy(f.address), em1: tidy(f.contact.name) + ' · ' + f.contact.phone.trim(),
      ...Object.fromEntries(f.kids.filter((k) => k.notes.trim()).map((k) => ['allergies-' + tidy(k.name), tidy(k.notes)])),
    },
  };
}

export type FirstDay = { kid: string; date: string; classes: Booked[]; arrive: string };
/** Each student's first day with a class. Empty until registration is paid. */
export function firstDays(d: Shared): FirstDay[] {
  if (!regOf(d).done) return [];
  const off = daysOff(d), days = daysOf({ date: TERMS.spring[0], end: TERMS.spring[1] }).filter((x) => !off[x]);
  return kidsOf(d).flatMap((k) => {
    const mine = pickedClasses(d, k.name), date = days.find((x) => mine.some((c) => DAYS[c.day] === weekday(x)));
    if (!date) return [];
    const classes = mine.filter((c) => DAYS[c.day] === weekday(date));
    return [{ kid: k.name, date, classes, arrive: clock(periodTime(classes[0].periods).split(' ')[0]) }];
  });
}

export type Step = { id: string; title: string; sub: string; done: boolean; optional?: boolean; /** Nothing for the family to do yet. */ wait?: boolean; href?: string; cta?: string };
export function firstSteps(d: Shared): Step[] {
  const held = heldBack(d), reg = regOf(d), open = regIsOpen(d), picked = pickedClasses(d), shift = myShifts(d)[0];
  const buyout = reg.done && reg.track === 2, meals = Object.values(d.lunch ?? {}).some(Boolean), count = picked.length + (picked.length === 1 ? ' class' : ' classes');
  return [
    { id: 'account', title: 'Join Cedar Grove', sub: 'Your family and emergency contact are saved', done: true, href: '/account', cta: 'Edit' },
    ...(!d.approval ? [] : [
      held === 'declined'
        ? { id: 'approval', title: 'Office approval', sub: 'The office couldn’t approve your family yet. Send them a message to sort it out.', done: false, href: OFFICE, cta: 'Message the office' }
        : held
          ? { id: 'approval', title: 'Office approval', sub: 'The office is looking over your details. You don’t need to do anything.', done: false, wait: true }
          : { id: 'approval', title: 'Office approval', sub: 'The office approved your family', done: true },
    ]),
    held
      ? { id: 'register', title: 'Register for spring', sub: 'Opens as soon as the office approves your family.', done: false, wait: true }
      : reg.done
      ? { id: 'register', title: 'Register for spring', sub: count + ' booked and paid', done: true, href: '/schedule?term=spring', cta: 'See schedule' }
      : open
        ? { id: 'register', title: 'Register for spring', sub: picked.length ? count + ' picked so far. Finish and pay to save your places.' : 'Choose classes for each child, then pay. You can stop and come back.', done: false, href: '/registration', cta: d.reg ? 'Continue' : 'Start' }
        : { id: 'register', title: 'Register for spring', sub: 'Registration is closed. The office can tell you if places are left.', done: false, href: OFFICE, cta: 'Ask the office' },
    buyout
      ? { id: 'shift', title: 'Volunteer shifts', sub: 'You bought out of shifts this spring', done: true, href: '/volunteering', cta: 'See shifts' }
      : shift
        ? { id: 'shift', title: 'Pick your first volunteer shift', sub: shift.who + ' · ' + shift.role + ', ' + shift.mon[0] + shift.mon.slice(1).toLowerCase() + ' ' + shift.day + ' · ' + hoursOf(myShifts(d)) + ' hours signed up', done: true, href: '/volunteering?show=mine', cta: 'See shifts' }
        : { id: 'shift', title: 'Pick your first volunteer shift', sub: 'Every family helps out. Some shifts are only an hour.', done: false, href: '/volunteering', cta: 'Find a shift' },
    { id: 'lunch', title: 'Order lunch', sub: meals ? 'Ordered for the week of ' + LUNCH_WEEK : 'Or pack one from home. Orders close Friday at noon.', done: meals, optional: true, href: '/lunch', cta: meals ? 'Change' : 'See the menu' },
  ];
}
