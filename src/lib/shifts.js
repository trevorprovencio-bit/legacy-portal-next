// Volunteer shifts and the family's own list, used by the web and phone screens.
import { coop } from './data';
import { dateById, dayText, shortDay, timesOf, weekday } from './co-op-dates';
import { regOf, trackOf } from './spring-catalog';
import { parentNames } from './who';
import { familyIdOf, finishedToday } from './helping';

const MON = { JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5, JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11 };
export const isoOf = (mon, day) => { const m = MON[mon]; return (m >= 7 ? 2026 : 2027) + '-' + String(m + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0'); };

export const FALL = coop.family.fallShifts;
const SPRING = coop.family.springShifts;
export const POOL = coop.openShifts;
export const SWAP = coop.swapOffer;

/** The Carters' next shift, for Home on the web and the phone. */
const [first] = SPRING;
export const NEXT_SHIFT = { id: first.id, role: first.role, who: first.who, iso: isoOf(first.mon, first.day), time: first.when.split(' · ')[1] };
export const NEXT_SHIFT_TEXT = dayText(NEXT_SHIFT.iso) + ' · ' + NEXT_SHIFT.time;

/** The family's spring shifts: the ones they had, plus any picked up in the portal. */
export function myShifts(d) {
  const craftDay = dateById(d, 'valentine');
  const added = (d.added || []).map(({ src, who }) => { const o = POOL.find((x) => x.id === src); return { id: 'a' + src, src, mon: o.mon, day: o.day, role: o.role, when: o.dow + ' · ' + o.time, who, hrs: o.hrs }; });
  const swap = d.took ? [{ id: 'sw', mon: SWAP.mon, day: SWAP.day, role: SWAP.role, when: SWAP.when, who: d.tookBy || parentNames(d)[0], hrs: SWAP.hrs }] : [];
  const craft = craftDay && craftDay.type !== 'off' ? ((d.going || {}).valentine || []).map((who) => ({ id: 'craft' + who, mon: shortDay(craftDay.date).slice(0, 3).toUpperCase(), day: shortDay(craftDay.date).slice(4), role: 'Valentine craft day helper', when: weekday(craftDay.date).slice(0, 3) + ' · ' + craftDay.time, who, hrs: 1 })) : [];
  return (d.isNew ? [] : SPRING).concat(added, swap, craft).sort((a, b) => isoOf(a.mon, a.day).localeCompare(isoOf(b.mon, b.day)));
}
export const fallShifts = (d) => (d.isNew ? [] : FALL).concat(finishedToday(d, familyIdOf(d)));
/** Shifts the other family using this portal has. Each open shift needs one person. */
const takenElsewhere = (d) => ((d.isNew ? d.neighbor : d.newcomer) || {}).added || [];
export const openShifts = (d) => POOL.filter((o) => !(d.added || []).concat(takenElsewhere(d)).some((a) => a.src === o.id) && !(d.assigned || {})[o.id]);
export const hoursOf = (list) => Math.round(list.reduce((a, m) => a + m.hrs, 0) * 100) / 100;
export const undoSignUp = (d, src) => ({ added: (d.added || []).filter((a) => a.src !== src), offered: { ...(d.offered || {}), ['a' + src]: false } });
export const undoSwap = (d) => ({ took: false, offered: { ...(d.offered || {}), sw: false } });

/** Hours a family owes each semester with students in both tracks. */
export const GOAL = coop.volunteerGoal;
const plural = (h) => h + (h === 1 ? ' hour' : ' hours');
/** Hours this family owes in spring. Once they register, it follows the days they picked, or a buy-out. */
export const goalOf = (d) => (regOf(d).done ? [coop.oneTrackGoal, GOAL, 0][trackOf(d)] : GOAL);
/** One line on where the family stands, e.g. "6.5 hours to go." `done` once they have enough. */
export function hoursNote(hours, goal = GOAL) {
  if (!goal) return { done: true, text: 'You bought out of shifts this spring.' };
  const left = Math.round((goal - hours) * 100) / 100;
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
