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
/** `covers` is what a payment for a balance line pays off, and `order` the charge behind an invoice on a family's own balance. */
export type InvoiceRow = Invoice & { status: 'Paid' | 'Due' | 'Past due'; covers?: Record<string, number>; order?: string };
type BillItem = { id: string; label: string; left: number; dueOn?: string; no?: string; reminded?: boolean };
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

/** Changes what one family's own portal shows, from the office. The Carters' data is the store itself, and the family
 *  that joined online has its own part of it. */
export const inPortal = (id: string) => id === 'carter' || id === 'new-family';
export function changeFamily(d: Shared, id: string, change: (f: Shared) => Partial<Shared>): Partial<Shared> {
  if (id === 'carter') return change(d);
  const n = newcomerOf(d);
  return n ? { newcomer: { ...d.newcomer, ...change(n) } } : {};
}
/** The birthday and scholarship forms a family sent in. */
export const formsOf = (d: Shared, id: string) => (id === 'carter' ? d.forms : id === 'new-family' ? d.newcomer?.forms : undefined) ?? [];

/** The next free invoice number, counting invoices that sit on a family's own balance. */
export function nextInvoiceNo(d: Shared) {
  const used = new Set([...storedInvoices(d).map((x) => x.id), ...[...(d.orders ?? []), ...(d.newcomer?.orders ?? [])].map((o) => o.no)]);
  let n = 1002;
  while (used.has('CG-' + n)) n++;
  return 'CG-' + n;
}
/** A family's balance as invoices: one line for everything added in the portal, and one for each invoice from the office. */
function balanceRows(f: Shared, family: string, id: string): InvoiceRow[] {
  const b = bill(f), items = b.items as BillItem[], main = items.filter((x) => !x.dueOn);
  const row = (list: BillItem[]) => ({ family, amt: Math.round(list.reduce((a, x) => a + x.left, 0) * 100) / 100, covers: Object.fromEntries(list.map((x) => [x.id, x.left])) });
  return [
    ...(main.length ? [{ ...row(main), id, what: 'Portal balance: ' + main.length + (main.length === 1 ? ' charge' : ' charges'), due: b.since ? '2026-10-05' : '2027-01-15', status: b.since ? 'Past due' as const : 'Due' as const, reminded: !!f.saved?.officeReminded }] : []),
    ...items.filter((x) => x.dueOn).map((x) => ({ ...row([x]), id: x.no ?? x.id, order: x.id, what: x.label, due: x.dueOn!, status: x.dueOn! < TODAY ? 'Past due' as const : 'Due' as const, reminded: !!x.reminded })),
  ];
}

export const storedInvoices = (d: Shared) => d.invoices ?? coop.invoices;

/** Every invoice, with the Carters' portal balance as one line at the top. */
export function invoicesOf(d: Shared): InvoiceRow[] {
  const carter = balanceRows(d, 'carter', 'CG-1001');
  const paid: InvoiceRow[] = (d.payments ?? []).map((p, i) => ({ id: receiptNo(d, i), family: 'carter', what: p.label, amt: p.amt, due: TODAY, paid: TODAY, status: 'Paid' }));
  const gifts: InvoiceRow[] = (d.donations ?? []).map((g, i) => ({ id: 'CG-D' + (101 + i), family: 'carter', what: 'Donation: ' + g.fund.toLowerCase(), amt: g.amt, due: TODAY, paid: TODAY, status: 'Paid' }));
  const n = newcomerOf(d);
  const joined: InvoiceRow[] = n ? [
    ...balanceRows(n, 'new-family', 'CG-1101'),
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
