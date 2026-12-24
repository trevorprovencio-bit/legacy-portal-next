// The other member families and their invoices, as the office sees them. The Carters are in carter-family.ts.
import type { Family, Invoice } from '../types';

/** All member families. Only some are written out below. */
export const familyCount = 128;

const f = (name: string, parent: string, n: number, students: string, hours: number, spring: boolean): Family => ({
  id: name.toLowerCase(), name, parents: [{ name: parent + ' ' + name, email: parent.toLowerCase() + '.' + name[0].toLowerCase() + '@example.com', phone: '(760) 555-01' + n }],
  address: n + '0 Sample Lane, Anytown, CA 90000', students: students.split(', ').map((s) => { const [kid, grade] = s.split(' / '); return { name: kid, grade }; }), hours, spring, note: '',
});
export const families: Family[] = [
  f('Adams', 'Nina', 12, 'Milo / 3rd grade', 4, false), f('Brooks', 'Tessa', 13, 'June / 1st grade, Eli / 4th grade', 13.5, true), f('Chen', 'Wes', 14, 'Ada / 5th grade', 6, false),
  f('Diaz', 'Marta', 15, 'Leo / 2nd grade, Sofia / 7th grade', 18, true), f('Evans', 'Paul', 16, 'Ruby / Kindergarten', 2, false), f('Foster', 'Gwen', 17, 'Max / 6th grade', 12, true),
  f('Garcia', 'Iris', 18, 'Noah / 3rd grade', 9.5, true), f('Hughes', 'Dean', 19, 'Ivy / 8th grade', 0, false), f('Ibarra', 'Lena', 20, 'Mateo / 1st grade', 5.25, false),
  f('Jensen', 'Kurt', 21, 'Freya / 4th grade, Nils / 6th grade', 7, true), f('Keller', 'Joan', 22, 'Otis / 2nd grade', 3.5, false), f('Lopez', 'Ana', 23, 'Lucia / 5th grade', 12, true),
  f('Morgan', 'Reed', 24, 'Hazel / Kindergarten, Finn / 3rd grade', 1.25, false), f('Novak', 'Petra', 25, 'Emil / 7th grade', 8, false), f('Owens', 'Troy', 26, 'Willa / 2nd grade', 14, true),
  f('Patel', 'Mira', 27, 'Dev / 4th grade', 12, true), f('Quinn', 'Sara', 28, 'Nora / 1st grade', 4, false), f('Rivera', 'Luis', 29, 'Elena / 6th grade', 15, true), f('Tran', 'Kim', 30, 'Bao / 5th grade', 18, true),
];

const inv = (n: number, family: string, what: string, amt: number, due: string, paid?: string): Invoice => ({ id: 'CG-' + n, family, what, amt, due, paid });
export const invoices: Invoice[] = [
  inv(1002, 'adams', 'Fall classes, balance', 700, '2026-10-04'), inv(1003, 'chen', 'Fall classes, balance', 875, '2026-10-15'), inv(1004, 'evans', 'Fall classes, balance', 525, '2026-10-15'),
  inv(1005, 'garcia', 'Make-up shift fees', 112.5, '2026-11-11'), inv(1006, 'hughes', 'Fall classes and membership', 1250, '2026-10-15'), inv(1007, 'ibarra', 'Fall classes, balance', 610, '2026-11-02'),
  inv(1008, 'jensen', 'Fall classes, balance', 940, '2026-11-02'), inv(1009, 'keller', 'Fall classes, balance', 350, '2026-11-02'), inv(1010, 'morgan', 'Fall classes and membership', 1375, '2026-10-15'),
  inv(1011, 'novak', 'Fall classes, balance', 585, '2026-11-15'), inv(1012, 'quinn', 'Make-up shift fees', 168.75, '2026-11-28'), inv(1013, 'lopez', 'Fall classes, balance', 455, '2026-11-15'), inv(1014, 'foster', 'Make-up shift fees', 225, '2026-11-28'),
  inv(1015, 'brooks', 'Spring classes', 850, '2027-01-15'), inv(1016, 'rivera', 'Spring classes', 745, '2027-01-15'), inv(1017, 'owens', 'Spring classes', 525, '2027-01-15'),
  inv(1018, 'patel', 'Fall classes, balance', 310, '2026-12-15', '2026-12-15'), inv(1019, 'tran', 'Fall classes, balance', 175, '2026-12-15', '2026-12-15'), inv(1020, 'diaz', 'Spring classes', 1120, '2027-01-15', '2026-12-08'),
];
