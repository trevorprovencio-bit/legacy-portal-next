// What the Events page adds to the co-op's own dates (dates.ts), by date id. Links use the same id (?event=pno).
import type { EventInfo } from '../types';

/** Parent's Night Out, for each student. */
export const nightOutPrice = 25;

export const events: Record<string, EventInfo> = {
  spring: { tag: 'Campus', group: 'campus' },
  pno: { tag: 'Featured event', group: 'family', where: 'Main hall', cost: '$' + nightOutPrice, about: 'Drop the kids off for dinner, snacks, a movie and crafts on campus, run by our high school volunteers. Pizza and popcorn included. Pick-up is by 7:00 PM.', reg: true, price: '$' + nightOutPrice + ' per student, added to your balance', photo: true },
  tour: { tag: 'Campus', group: 'campus', about: 'Know a family thinking about Cedar Grove? Invite them to tour classrooms and meet teachers. Tours start at the front desk.', reg: true, cta: 'RSVP', price: 'Free', done: "We'll see you at the front desk." },
  closes: { about: 'Finish renewing your membership and choosing classes before registration closes.' },
  belt: { where: 'Gym', about: 'Families are welcome to watch Beginner Martial Arts students test for their first belt.' },
  valentine: { where: 'Patio', about: 'Kids make cards for friends and family. All supplies provided. Parent helpers welcome.', reg: true, cta: 'Volunteer to help', price: 'Counts as 1 volunteer hour', done: "Thanks! It's on your volunteer list." },
  hours: { about: 'Coordinators check that every family has at least 6 spring hours signed up. Sign up for shifts before then to avoid make-up fees.' }
};
