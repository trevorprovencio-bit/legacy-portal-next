// The family's balance: what they owed to start, plus what they add in the portal, minus what they pay.
import { dateById, shortDay } from './co-op-dates';
import { coop } from './data';

export const MENU = coop.lunch.menu;
export const NIGHT_OUT_PRICE = coop.nightOutPrice;
/** "Jan 11": the Monday of the week lunch is being ordered for. */
export const LUNCH_WEEK = shortDay(coop.lunch.week);

const cents = (n) => Math.round(n * 100) / 100;
export const money = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const lunchTotal = (pick) => Object.values(pick || {}).reduce((a, i) => a + (i == null ? 0 : MENU[i][1]), 0);

/** Payments clear what they were made for. Anything else clears the oldest charges first: make-up fees, then classes,
 *  then events and lunch, then invoices with their own due date. `credit` is what's left over. */
export function bill(d) {
  const extras = [], night = dateById(d, 'pno');
  // Nobody pays for a night out the office took off the calendar.
  const kids = (night && night.type !== 'off' && (d.going || {}).pno) || [];
  if (kids.length) extras.push({ id: 'pno', group: 'extras', label: "Parent's Night Out · " + kids.join(' and '), amt: NIGHT_OUT_PRICE * kids.length });
  Object.entries(d.lunch || {}).forEach(([kid, pick]) => { if (pick) extras.push({ id: 'lunch-' + kid, group: 'extras', label: 'Lunch for ' + kid + ', week of ' + LUNCH_WEEK, amt: lunchTotal(pick) }); });
  (d.orders || []).forEach((o) => extras.push({ ...o, group: 'extras' }));
  const paid = (d.payments || []).filter((p) => !p.reg), all = (d.isNew ? [] : coop.family.charges).concat(extras.filter((x) => !x.dueOn), extras.filter((x) => x.dueOn));
  const own = all.map((x) => Math.min(x.amt, cents(paid.reduce((a, p) => a + ((p.covers || {})[x.id] || 0), 0))));
  let pool = cents(paid.reduce((a, p) => a + p.amt, 0) - own.reduce((a, n) => a + n, 0));
  const items = all.map((x, i) => { const used = Math.min(pool, x.amt - own[i]); pool = cents(pool - used); return { ...x, left: cents(x.amt - own[i] - used) }; }).filter((x) => x.left > 0);
  const sum = (g) => cents(items.filter((x) => !g || x.group === g).reduce((a, x) => a + x.left, 0));
  const firstFee = items.find((x) => x.group === 'fees');
  return { items, due: sum(), fees: sum('fees'), classes: sum('classes'), extras: sum('extras'), feeCount: items.filter((x) => x.group === 'fees').length, since: firstFee ? firstFee.due : null, credit: pool };
}
/** For a payment's `covers`: how much of each charge it pays. */
export const coversOf = (parts) => Object.fromEntries(parts.map((x) => [x.id, x.n]));

/** Which charges a payment of this size clears, in the same order as `bill`. */
export function allocate(b, amount) {
  let pool = amount;
  return b.items.map((x) => { const n = Math.min(pool, x.left); pool = cents(pool - n); return { ...x, n }; }).filter((x) => x.n > 0);
}
/** Receipt number for the family's payment at this place in the list. */
export const receiptNo = (d, i) => 'CG-' + ((d.isNew ? 20518 : 20418) + i);
export const feeText = (n) => (n === 1 ? '1 make-up shift fee' : n + ' make-up shift fees');
