// Volunteer shifts (sample data) and the family's own list, used by the web and phone screens.
import { dateById, shortDay, timesOf, weekday } from './co-op-dates';
import { parentNames } from './who';

const MON = { JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5, JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11 };
export const isoOf = (mon, day) => { const m = MON[mon]; return (m >= 7 ? 2026 : 2027) + '-' + String(m + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0'); };

export const FALL = [
  { id: 'f1', mon: 'SEP', day: '14', role: 'Campus Setup', when: 'Mon · 7:15 – 8:15 AM', who: 'Daniel', hrs: 1 },
  { id: 'f2', mon: 'OCT', day: '8', role: 'Front Desk', when: 'Thu · 11:45 AM – 3:45 PM', who: 'Rachel', hrs: 4 },
  { id: 'f3', mon: 'NOV', day: '4', role: 'Study Hall Monitor', when: 'Wed · 7:45 AM – 1:00 PM', who: 'Rachel', hrs: 5.25 },
  { id: 'f4', mon: 'DEC', day: '2', role: 'Hallway Monitor', when: 'Wed · 7:45 AM – 1:00 PM', who: 'Daniel', hrs: 5.25 },
  { id: 'f5', mon: 'DEC', day: '10', role: 'Lunch Monitor', when: 'Thu · 11:45 AM – 1:00 PM', who: 'Daniel', hrs: 1.25 },
  { id: 'f6', mon: 'DEC', day: '10', role: 'Campus Teardown', when: 'Thu · 2:30 – 4:00 PM', who: 'Daniel', hrs: 1.5 },
];
const SPRING = [
  { id: 's1', mon: 'JAN', day: '6', role: 'Lunch Monitor', when: 'Wed · 11:45 AM – 1:00 PM', who: 'Daniel', hrs: 1.25 },
  { id: 's2', mon: 'FEB', day: '4', role: 'Study Hall Monitor', when: 'Thu · 11:45 AM – 3:00 PM', who: 'Rachel', hrs: 3.25 },
  { id: 's3', mon: 'APR', day: '22', role: 'Campus Teardown', when: 'Thu · 2:30 – 4:00 PM', who: 'Daniel', hrs: 1.5 },
  { id: 's4', mon: 'APR', day: '29', role: 'Campus Teardown', when: 'Thu · 2:30 – 4:00 PM', who: 'Daniel', hrs: 1.5 },
];
// Nothing falls in spring break (Mar 29 – Apr 2), when campus is closed.
export const POOL = [
  { id: 'o1', role: 'Front Desk', date: 'Tue, Mar 16', mon: 'MAR', day: '16', dow: 'Tue', time: '11:45 AM – 3:45 PM', hrs: 4, am: false },
  { id: 'o2', role: 'Study Hall Monitor', date: 'Thu, Mar 18', mon: 'MAR', day: '18', dow: 'Thu', time: '11:45 AM – 3:45 PM', hrs: 4, am: false },
  { id: 'o3', role: 'Campus Setup', date: 'Mon, Mar 22', mon: 'MAR', day: '22', dow: 'Mon', time: '7:15 – 8:15 AM', hrs: 1, am: true },
  { id: 'o4', role: 'Hallway Monitor', date: 'Mon, Mar 22', mon: 'MAR', day: '22', dow: 'Mon', time: '7:45 AM – 1:00 PM', hrs: 5.25, am: true },
  { id: 'o5', role: 'Study Hall Monitor', date: 'Wed, Mar 24', mon: 'MAR', day: '24', dow: 'Wed', time: '7:45 AM – 1:00 PM', hrs: 5.25, am: true },
  { id: 'o9', role: 'Front Desk', date: 'Mon, Apr 5', mon: 'APR', day: '5', dow: 'Mon', time: '7:45 – 11:45 AM', hrs: 4, am: true },
  { id: 'o6', role: 'Lunch Monitor', date: 'Tue, Apr 6', mon: 'APR', day: '6', dow: 'Tue', time: '11:45 AM – 1:00 PM', hrs: 1.25, am: false },
  { id: 'o7', role: 'Campus Teardown', date: 'Wed, Apr 7', mon: 'APR', day: '7', dow: 'Wed', time: '2:30 – 4:00 PM', hrs: 1.5, am: false },
  { id: 'o10', role: 'Lunch Monitor', date: 'Thu, Apr 8', mon: 'APR', day: '8', dow: 'Thu', time: '11:45 AM – 1:00 PM', hrs: 1.25, am: false },
  { id: 'o8', role: 'Library Helper', date: 'Thu, Apr 15', mon: 'APR', day: '15', dow: 'Thu', time: '8:30 – 10:00 AM', hrs: 1.5, am: true },
];

/** The family's spring shifts: the ones they had, plus any picked up in the portal. */
export function myShifts(d) {
  const craftDay = dateById(d, 'valentine');
  const added = (d.added || []).map(({ src, who }) => { const o = POOL.find((x) => x.id === src); return { id: 'a' + src, src, mon: o.mon, day: o.day, role: o.role, when: o.dow + ' · ' + o.time, who, hrs: o.hrs }; });
  const swap = d.took ? [{ id: 'sw', mon: 'FEB', day: '10', role: 'Hallway Monitor', when: 'Wed · 7:45 AM – 1:00 PM', who: parentNames(d)[0], hrs: 5.25 }] : [];
  const craft = craftDay ? ((d.going || {}).valentine || []).map((who) => ({ id: 'craft' + who, mon: shortDay(craftDay.date).slice(0, 3).toUpperCase(), day: shortDay(craftDay.date).slice(4), role: 'Valentine craft day helper', when: weekday(craftDay.date).slice(0, 3) + ' · ' + craftDay.time, who, hrs: 1 })) : [];
  return (d.isNew ? [] : SPRING).concat(added, swap, craft).sort((a, b) => isoOf(a.mon, a.day).localeCompare(isoOf(b.mon, b.day)));
}
export const fallShifts = (d) => (d.isNew ? [] : FALL);
export const openShifts = (d) => POOL.filter((o) => !(d.added || []).some((a) => a.src === o.id));
export const hoursOf = (list) => Math.round(list.reduce((a, m) => a + m.hrs, 0) * 100) / 100;
export const undoSignUp = (d, src) => ({ added: (d.added || []).filter((a) => a.src !== src), offered: { ...(d.offered || {}), ['a' + src]: false } });
export const undoSwap = (d) => ({ took: false, offered: { ...(d.offered || {}), sw: false } });

/** Hours a family owes each semester with students in both tracks. */
export const GOAL = 18;
const plural = (h) => h + (h === 1 ? ' hour' : ' hours');
/** One line on where the family stands, e.g. "6.5 hours to go." `done` once they have enough. */
export function hoursNote(hours) {
  const left = Math.round((GOAL - hours) * 100) / 100;
  if (left > 0) return { done: false, text: plural(left) + ' to go.' };
  return { done: true, text: 'You have enough hours for spring' + (left < 0 ? ', with ' + plural(-left) + ' to spare.' : '.') };
}

/** The shift this parent already has that overlaps the given one, if any. One ending as the other starts is fine. */
export function clashWith(list, { id, mon, day, time }, who) {
  const span = timesOf(time);
  return list.find((m) => {
    if (m.who !== who || m.id === id || m.mon !== mon || m.day !== day) return false;
    const other = timesOf(m.when.split(' · ')[1] || '');
    return !!span && !!other && span[0] < other[1] && other[0] < span[1];
  });
}
export const signUp = (d, src, who) => ({ added: (d.added || []).concat({ src, who }) });
export const toggleOffer = (d, id) => ({ offered: { ...(d.offered || {}), [id]: !(d.offered || {})[id] } });
