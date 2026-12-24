// Member families and their invoices for the admin screens (made-up names). The Carters are the family in
// the parent portal, so their record and balance are read from what that family sees.
import { coop } from './data';
import type { Family, Invoice } from './data/types';
import { bill, receiptNo } from './family-bill';
import { TODAY, shortDay } from './co-op-dates';
import { kidsOf } from './timetable';
import { hoursOf, myShifts } from './shifts';
import type { Shared } from './shared';
import { approvalNeeded } from './approval';
import { familyName } from './who';

export type { Family, Invoice, Parent } from './data/types';
export type InvoiceRow = Invoice & { status: 'Paid' | 'Due' | 'Past due' };
/** Member families: the co-op's own number, plus any added since. A new family counts once it is approved. */
export const familyCount = (d: Shared) => coop.familyCount + Math.max(0, storedFamilies(d).length - coop.families.length - 1) + (d.newcomer && !approvalNeeded(d.newcomer) ? 1 : 0);

export const CARTERS = coop.family.parents;
export const CARTER_ADDRESS = coop.family.address;
export const storedFamilies = (d: Shared) => d.families ?? [{ id: 'carter', name: coop.family.name, parents: [], address: '', students: [], hours: 0, spring: false, note: '' }, ...coop.families];
/** The family that joined at /join, as their own screens see it. */
const newcomerOf = (d: Shared): Shared | null => (d.newcomer ? { dates: d.dates, catalog: d.catalog, regSetup: d.regSetup, ...d.newcomer, isNew: true } : null);
export function familiesOf(d: Shared): Family[] {
  const n = newcomerOf(d);
  const joined: Family[] = n ? [{ id: 'new-family', name: familyName(n), parents: n.family ?? [], address: String(n.saved?.address ?? ''), students: kidsOf(n).map(({ name, grade }) => ({ name, grade })), hours: hoursOf(myShifts(n)), spring: !!n.reg?.done, note: 'New family, joined online ' + shortDay(TODAY) }] : [];
  return [...joined, ...storedFamilies(d)].map((x) => x.id !== 'carter' ? x : {
    ...x, parents: d.family ?? CARTERS, address: String(d.saved?.address ?? CARTER_ADDRESS), students: kidsOf(d).map(({ name, grade }) => ({ name, grade })), hours: hoursOf(myShifts(d)), spring: !!d.reg?.done,
  }).sort((a, b) => a.name.localeCompare(b.name));
}

export const storedInvoices = (d: Shared) => d.invoices ?? coop.invoices;

/** Every invoice, with the Carters' portal balance as one line at the top. */
export function invoicesOf(d: Shared): InvoiceRow[] {
  const b = bill(d);
  const carter: InvoiceRow[] = b.due > 0 ? [{ id: 'CG-1001', family: 'carter', what: 'Portal balance: ' + b.items.length + (b.items.length === 1 ? ' charge' : ' charges'), amt: b.due, due: b.since ? '2026-10-05' : '2027-01-15', status: b.since ? 'Past due' : 'Due', reminded: !!d.saved?.carterReminded }] : [];
  const paid: InvoiceRow[] = (d.payments ?? []).map((p, i) => ({ id: receiptNo(d, i), family: 'carter', what: p.label, amt: p.amt, due: TODAY, paid: TODAY, status: 'Paid' }));
  const gifts: InvoiceRow[] = (d.donations ?? []).map((g, i) => ({ id: 'CG-D' + (101 + i), family: 'carter', what: 'Donation: ' + g.fund.toLowerCase(), amt: g.amt, due: TODAY, paid: TODAY, status: 'Paid' }));
  const n = newcomerOf(d), nb = n && bill(n);
  const joined: InvoiceRow[] = n && nb ? [
    ...(nb.due > 0 ? [{ id: 'CG-1101', family: 'new-family', what: 'Portal balance: ' + nb.items.length + (nb.items.length === 1 ? ' charge' : ' charges'), amt: nb.due, due: '2027-01-15', status: 'Due' as const }] : []),
    ...(n.payments ?? []).map((p, i) => ({ id: receiptNo(n, i), family: 'new-family', what: p.label, amt: p.amt, due: TODAY, paid: TODAY, status: 'Paid' as const })),
  ] : [];
  return [...carter, ...joined, ...storedInvoices(d).filter((x) => x.family !== 'carter').map((x): InvoiceRow => ({ ...x, status: x.paid ? 'Paid' : x.due < TODAY ? 'Past due' : 'Due' })), ...paid, ...gifts];
}
/** Totals for the admin home page and the accounting page. */
export function accounts(d: Shared) {
  const rows = invoicesOf(d), sum = (list: InvoiceRow[]) => Math.round(list.reduce((a, x) => a + x.amt, 0) * 100) / 100;
  const late = rows.filter((x) => x.status === 'Past due');
  const oldest = late.map((x) => x.due).sort()[0];
  return { rows, pastDue: sum(late), lateFamilies: new Set(late.map((x) => x.family)).size, upcoming: sum(rows.filter((x) => x.status === 'Due')), collected: sum(rows.filter((x) => x.paid?.startsWith('2026-12'))), oldestDays: oldest ? Math.round((Date.parse(TODAY) - Date.parse(oldest)) / 864e5) : 0 };
}
