// The family's balance: what they owed to start, plus what they add in the portal, minus what they pay.
import { shortDay } from './co-op-dates';
import { coop } from './data';

export const MENU = coop.lunch.menu;
export const NIGHT_OUT_PRICE = coop.nightOutPrice;
/** "Jan 11": the Monday of the week lunch is being ordered for. */
export const LUNCH_WEEK = shortDay(coop.lunch.week);

const cents = (n) => Math.round(n * 100) / 100;
export const money = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const lunchTotal = (pick) => Object.values(pick || {}).reduce((a, i) => a + (i == null ? 0 : MENU[i][1]), 0);

/** Payments clear the oldest charges first: make-up fees, then classes, then events and lunch. */
export function bill(d) {
  const extras = [];
  const kids = (d.going || {}).pno || [];
  if (kids.length) extras.push({ id: 'pno', group: 'extras', label: "Parent's Night Out · " + kids.join(' and '), amt: NIGHT_OUT_PRICE * kids.length });
  Object.entries(d.lunch || {}).forEach(([kid, pick]) => { if (pick) extras.push({ id: 'lunch-' + kid, group: 'extras', label: 'Lunch for ' + kid + ', week of ' + LUNCH_WEEK, amt: lunchTotal(pick) }); });
  (d.orders || []).forEach((o) => extras.push({ ...o, group: 'extras' }));
  let pool = (d.payments || []).filter((p) => !p.reg).reduce((a, p) => a + p.amt, 0);
  const items = (d.isNew ? [] : coop.family.charges).concat(extras).map((x) => { const used = Math.min(pool, x.amt); pool = cents(pool - used); return { ...x, left: cents(x.amt - used) }; }).filter((x) => x.left > 0);
  const sum = (g) => cents(items.filter((x) => !g || x.group === g).reduce((a, x) => a + x.left, 0));
  const firstFee = items.find((x) => x.group === 'fees');
  return { items, due: sum(), fees: sum('fees'), classes: sum('classes'), extras: sum('extras'), feeCount: items.filter((x) => x.group === 'fees').length, since: firstFee ? firstFee.due : null };
}

/** Which charges a payment of this size clears, in the same order as `bill`. */
export function allocate(b, amount) {
  let pool = amount;
  return b.items.map((x) => { const n = Math.min(pool, x.left); pool = cents(pool - n); return { ...x, n }; }).filter((x) => x.n > 0);
}
/** Receipt number for the family's payment at this place in the list. */
export const receiptNo = (d, i) => 'CG-' + ((d.isNew ? 20518 : 20418) + i);
export const feeText = (n) => (n === 1 ? '1 make-up shift fee' : n + ' make-up shift fees');
