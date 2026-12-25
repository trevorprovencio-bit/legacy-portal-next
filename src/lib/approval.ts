// The office's say on new families. Registration setup turns it on or off. While it is on, a family that joins can
// look around, sign up for a shift and order lunch, but can't register for classes until the office approves them.
import { coop } from './data';
import type { Applicant, Family } from './data/types';
import type { Approval, Shared } from './shared';
import { OFFICE } from './routes';
import { notice } from './shared';

/** What holds a new family back from registering: still waiting, or declined. Null for everyone else. */
export const approvalNeeded = (d: Shared): 'waiting' | 'declined' | null => (d.approval === 'waiting' || d.approval === 'declined' ? d.approval : null);
/** The same for whoever is signed in. */
export const heldBack = (d: Shared) => (d.isNew ? approvalNeeded(d) : null);

export type Request = { id: string; status: Approval; family: Pick<Family, 'name' | 'parents' | 'address'>; joined: string; contact: string; students: { name: string; grade: string; notes: string }[] };
const last = (name: string) => name.trim().split(/\s+/).pop()!;
const fromForm = ({ id, joined, form }: Applicant, status: Approval): Request => ({
  id, status, joined, contact: form.contact.name + ' · ' + form.contact.phone, students: form.kids,
  family: { name: form.you.last, address: form.address, parents: [form.you, form.other].flatMap((p) => (p ? [{ name: p.first + ' ' + p.last, email: p.email, phone: p.phone }] : [])) },
});
/** Families the office hasn't approved, newest first: the one that joined in this browser, then the sample ones. */
export function requestsOf(d: Shared): Request[] {
  const n = d.newcomer, held = n && approvalNeeded(n);
  const own: Request[] = n && held ? [{
    id: 'new-family', status: held, joined: coop.today, contact: String(n.saved?.em1 ?? ''),
    family: { name: last(n.family?.[0]?.name ?? ''), parents: n.family ?? [], address: String(n.saved?.address ?? '') },
    students: (n.newKids ?? []).map((k) => ({ name: k.name, grade: k.grade, notes: String(n.saved?.['allergies-' + k.name] ?? '') })),
  }] : [];
  return [...own, ...coop.applicants.map((a) => fromForm(a, d.decided?.[a.id] ?? 'waiting')).filter((r) => r.status !== 'approved')];
}
export const waitingOf = (d: Shared) => requestsOf(d).filter((r) => r.status === 'waiting');

/** Approves or declines one family. Called from Admin, which sees everything in the store. */
export function decide(d: Shared, r: Request, status: 'approved' | 'declined', stored: Family[]): Partial<Shared> {
  if (r.id === 'new-family') {
    if (!d.newcomer) return {};
    const note = status === 'approved' ? { title: 'The office approved your family', sub: 'You can register for spring now', href: '/registration' } : { title: 'A note about your request to join', sub: 'Message the office with any questions', href: OFFICE };
    return { newcomer: { ...d.newcomer, approval: status, ...notice(d.newcomer, note) } };
  }
  const row: Family = { ...r.family, id: r.id, students: r.students.map(({ name, grade }) => ({ name, grade })), hours: 0, spring: false, note: 'New family, joined online' };
  return { decided: { ...d.decided, [r.id]: status }, ...(status === 'approved' ? { families: [...stored, row] } : {}) };
}
