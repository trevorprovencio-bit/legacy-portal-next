// Member families and their invoices for the admin screens (made-up names). The Carters are the family in
// the parent portal, so their record and balance are read from what that family sees.
import { bill } from './family-bill';
import { TODAY } from './co-op-dates';
import { kidsOf } from './timetable';
import { hoursOf, myShifts } from './shifts';
import type { Shared } from './shared';

export type Parent = { name: string; email: string; phone: string };
export type Family = { id: string; name: string; parents: Parent[]; address: string; students: { name: string; grade: string }[]; hours: number; spring: boolean; note: string };
export type Invoice = { id: string; family: string; what: string; amt: number; due: string; paid?: string; reminded?: boolean };
export type InvoiceRow = Invoice & { status: 'Paid' | 'Due' | 'Past due' };
export const FAMILY_COUNT = 128;

const f = (name: string, parent: string, n: number, students: string, hours: number, spring: boolean): Family => ({
  id: name.toLowerCase(), name, parents: [{ name: parent + ' ' + name, email: parent.toLowerCase() + '.' + name[0].toLowerCase() + '@example.com', phone: '(760) 555-01' + n }],
  address: n + '0 Sample Lane, Anytown, CA 90000', students: students.split(', ').map((s) => { const [kid, grade] = s.split(' / '); return { name: kid, grade }; }), hours, spring, note: '',
});
const START_FAMILIES: Family[] = [
  f('Adams', 'Nina', 12, 'Milo / 3rd grade', 4, false), f('Brooks', 'Tessa', 13, 'June / 1st grade, Eli / 4th grade', 13.5, true), f('Chen', 'Wes', 14, 'Ada / 5th grade', 6, false),
  f('Diaz', 'Marta', 15, 'Leo / 2nd grade, Sofia / 7th grade', 18, true), f('Evans', 'Paul', 16, 'Ruby / Kindergarten', 2, false), f('Foster', 'Gwen', 17, 'Max / 6th grade', 12, true),
  f('Garcia', 'Iris', 18, 'Noah / 3rd grade', 9.5, true), f('Hughes', 'Dean', 19, 'Ivy / 8th grade', 0, false), f('Ibarra', 'Lena', 20, 'Mateo / 1st grade', 5.25, false),
  f('Jensen', 'Kurt', 21, 'Freya / 4th grade, Nils / 6th grade', 7, true), f('Keller', 'Joan', 22, 'Otis / 2nd grade', 3.5, false), f('Lopez', 'Ana', 23, 'Lucia / 5th grade', 12, true),
  f('Morgan', 'Reed', 24, 'Hazel / Kindergarten, Finn / 3rd grade', 1.25, false), f('Novak', 'Petra', 25, 'Emil / 7th grade', 8, false), f('Owens', 'Troy', 26, 'Willa / 2nd grade', 14, true),
  f('Patel', 'Mira', 27, 'Dev / 4th grade', 12, true), f('Quinn', 'Sara', 28, 'Nora / 1st grade', 4, false), f('Rivera', 'Luis', 29, 'Elena / 6th grade', 15, true), f('Tran', 'Kim', 30, 'Bao / 5th grade', 18, true),
];
export const CARTERS: { role: string; name: string; email: string; phone: string }[] = [
  { role: 'Primary', name: 'Daniel Carter', email: 'daniel.c@example.com', phone: '(760) 555-0142' },
  { role: 'Secondary', name: 'Rachel Carter', email: 'rachel.c@example.com', phone: '(760) 555-0187' },
];
export const CARTER_ADDRESS = '1234 Sample Lane, Anytown, CA 90000';
export const storedFamilies = (d: Shared) => d.families ?? [{ id: 'carter', name: 'Carter', parents: [], address: '', students: [], hours: 0, spring: false, note: '' }, ...START_FAMILIES];
export function familiesOf(d: Shared): Family[] {
  return storedFamilies(d).map((x) => x.id !== 'carter' ? x : {
    ...x, parents: d.family ?? CARTERS, address: String(d.saved?.address ?? CARTER_ADDRESS), students: kidsOf(d).map(({ name, grade }) => ({ name, grade })), hours: hoursOf(myShifts(d)), spring: !!d.reg?.done,
  }).sort((a, b) => a.name.localeCompare(b.name));
}

const inv = (n: number, family: string, what: string, amt: number, due: string, paid?: string): Invoice => ({ id: 'CG-' + n, family, what, amt, due, paid });
const START_INVOICES: Invoice[] = [
  inv(1002, 'adams', 'Fall classes, balance', 700, '2026-10-04'), inv(1003, 'chen', 'Fall classes, balance', 875, '2026-10-15'), inv(1004, 'evans', 'Fall classes, balance', 525, '2026-10-15'),
  inv(1005, 'garcia', 'Make-up shift fees', 112.5, '2026-11-11'), inv(1006, 'hughes', 'Fall classes and membership', 1250, '2026-10-15'), inv(1007, 'ibarra', 'Fall classes, balance', 610, '2026-11-02'),
  inv(1008, 'jensen', 'Fall classes, balance', 940, '2026-11-02'), inv(1009, 'keller', 'Fall classes, balance', 350, '2026-11-02'), inv(1010, 'morgan', 'Fall classes and membership', 1375, '2026-10-15'),
  inv(1011, 'novak', 'Fall classes, balance', 585, '2026-11-15'), inv(1012, 'quinn', 'Make-up shift fees', 168.75, '2026-11-28'), inv(1013, 'lopez', 'Fall classes, balance', 455, '2026-11-15'), inv(1014, 'foster', 'Make-up shift fees', 225, '2026-11-28'),
  inv(1015, 'brooks', 'Spring classes', 850, '2027-01-15'), inv(1016, 'rivera', 'Spring classes', 745, '2027-01-15'), inv(1017, 'owens', 'Spring classes', 525, '2027-01-15'),
  inv(1018, 'patel', 'Fall classes, balance', 310, '2026-12-15', '2026-12-15'), inv(1019, 'tran', 'Fall classes, balance', 175, '2026-12-15', '2026-12-15'), inv(1020, 'diaz', 'Spring classes', 1120, '2027-01-15', '2026-12-08'),
];
export const storedInvoices = (d: Shared) => d.invoices ?? START_INVOICES;

/** Every invoice, with the Carters' portal balance as one line at the top. */
export function invoicesOf(d: Shared): InvoiceRow[] {
  const b = bill(d);
  const carter: InvoiceRow[] = b.due > 0 ? [{ id: 'CG-1001', family: 'carter', what: 'Portal balance: ' + b.items.length + (b.items.length === 1 ? ' charge' : ' charges'), amt: b.due, due: b.since ? '2026-10-05' : '2027-01-15', status: b.since ? 'Past due' : 'Due', reminded: !!d.saved?.carterReminded }] : [];
  const paid: InvoiceRow[] = (d.payments ?? []).map((p, i) => ({ id: 'CG-' + (20418 + i), family: 'carter', what: p.label, amt: p.amt, due: TODAY, paid: TODAY, status: 'Paid' }));
  const gifts: InvoiceRow[] = (d.donations ?? []).map((g, i) => ({ id: 'CG-D' + (101 + i), family: 'carter', what: 'Donation: ' + g.fund.toLowerCase(), amt: g.amt, due: TODAY, paid: TODAY, status: 'Paid' }));
  return [...carter, ...storedInvoices(d).filter((x) => x.family !== 'carter').map((x): InvoiceRow => ({ ...x, status: x.paid ? 'Paid' : x.due < TODAY ? 'Past due' : 'Due' })), ...paid, ...gifts];
}
/** Totals for the admin home page and the accounting page. */
export function accounts(d: Shared) {
  const rows = invoicesOf(d), sum = (list: InvoiceRow[]) => Math.round(list.reduce((a, x) => a + x.amt, 0) * 100) / 100;
  const late = rows.filter((x) => x.status === 'Past due');
  const oldest = late.map((x) => x.due).sort()[0];
  return { rows, pastDue: sum(late), lateFamilies: new Set(late.map((x) => x.family)).size, upcoming: sum(rows.filter((x) => x.status === 'Due')), collected: sum(rows.filter((x) => x.paid?.startsWith('2026-12'))), oldestDays: oldest ? Math.round((Date.parse(TODAY) - Date.parse(oldest)) / 864e5) : 0 };
}
