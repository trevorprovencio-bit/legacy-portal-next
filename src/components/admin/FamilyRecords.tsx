'use client';
// Admin > Family records. The Carters' record is the one they edit themselves under Account.
import { useState, type FormEvent } from 'react';
import { useShared } from '@/components/Saved';
import { Badge, Icon, ICONS } from '@/components/ui';
import { coop } from '@/lib/data';
import { decide as decideFamily, requestsOf, type Request } from '@/lib/approval';
import { shortDay } from '@/lib/co-op-dates';
import { familiesOf, familyCount, formsOf, invoicesOf, storedFamilies, type Family } from '@/lib/families';
import { money } from '@/lib/family-bill';
import { newId, notice, type NewKid, type Shared } from '@/lib/shared';
import { GOAL } from '@/lib/shifts';
import { share } from '@/lib/store';
import { OFFICE } from '@/lib/routes';
import { GRADES } from '@/lib/timetable';
import { Field, Title, type Flash } from './ui';

const BLANK: Family = { id: '', name: '', parents: [{ name: '', email: '', phone: '' }], address: '', students: [{ name: '', grade: '1st grade' }], hours: 0, spring: false, note: '' };

export default function FamilyRecords({ flash, find: start = '' }: { flash: Flash; find?: string }) {
  const d = useShared(), requests = requestsOf(d), families = familiesOf(d).filter((f) => !requests.some((r) => r.id === f.id));
  const [q, setQ] = useState(start);
  const [open, setOpen] = useState<string | null>(() => (start && families.find((f) => f.name === start)?.id) || null);
  const [draft, setDraft] = useState<Family | null>(null);
  const waiting = (d.newKids ?? []).filter((k) => !k.approved), find = q.trim().toLowerCase();
  const shown = families.filter((f) => !find || [f.name, ...f.parents.flatMap((p) => [p.name, p.email]), ...f.students.map((s) => s.name)].join(' ').toLowerCase().includes(find));
  const owed = (id: string) => {
    const rows = invoicesOf(d).filter((x) => x.family === id && x.status !== 'Paid');
    return { due: rows.reduce((a, x) => a + x.amt, 0), late: rows.some((x) => x.status === 'Past due') };
  };

  const decide = (kid: NewKid, yes: boolean) => {
    const taken = familiesOf(d).find((f) => f.id === 'carter')?.students.some((s) => s.name.toLowerCase() === kid.name.toLowerCase());
    if (yes && taken) return flash('The ' + coop.family.name + 's already have a student called ' + kid.name, true);
    share((s: Shared) => ({
      newKids: (s.newKids ?? []).flatMap((k) => (k !== kid ? [k] : yes ? [{ ...k, approved: true }] : [])),
      ...notice(s, yes ? { title: kid.name + ' was approved', ...(s.reg?.done ? { sub: 'Message the office to add spring classes', href: OFFICE } : { sub: 'Pick spring classes now', href: '/registration' }) } : { title: kid.name + ' was not added', sub: 'Message the office with questions', href: OFFICE }),
    }));
    flash(yes ? kid.name + ' is now a student in the ' + coop.family.name + ' family' : 'Declined · the family was told');
  };
  const review = (r: Request, yes: boolean) => {
    share((s: Shared) => decideFamily(s, r, yes ? 'approved' : 'declined', storedFamilies(s)));
    flash(yes ? 'The ' + r.family.name + ' family is approved and can register now' : 'Declined · the ' + r.family.name + ' family was asked to message the office');
  };
  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    const x: Family = { ...draft, name: draft.name.trim(), students: draft.students.filter((s) => s.name.trim()) };
    if (!x.id && families.some((f) => f.name.toLowerCase() === x.name.toLowerCase())) return flash('There is already a ' + x.name + ' family', true);
    if (!x.students.length) return flash('Add at least one student', true);
    if (!x.id) x.id = newId('new');
    share((s: Shared) => {
      const list = storedFamilies(s), next = list.some((f) => f.id === x.id) ? list.map((f) => (f.id === x.id ? x : f)) : [...list, x];
      return x.id === 'carter'
        ? { families: next, family: x.parents.map((p, i) => ({ role: i ? 'Secondary' : 'Primary', name: p.name, email: p.email, phone: p.phone })), saved: { ...s.saved, address: x.address } }
        : { families: next };
    });
    setDraft(null); setOpen(x.id); setQ('');
    flash('Saved the ' + x.name + ' family');
  };

  return (
    <>
      <Title title="Family records" sub={families.length + ' families are loaded in this sample, out of ' + familyCount(d) + '.'}>
        <button type="button" className="btn btn-primary" onClick={() => { setDraft(BLANK); setOpen(null); }}>Add a family</button>
      </Title>
      {requests.length > 0 && (
        <section className="card mb-6" aria-label="New families to approve">
          <h2 className="text-lg">New families to approve</h2>
          <p className="muted text-sm" style={{ marginTop: 6 }}>They can register for classes once you approve them.</p>
          {requests.map((r) => (
            <div key={r.id} className="mt-5 border-0 border-t border-solid border-[#eef0f3] pt-5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-3">
                <span className="min-w-0 flex-[1_1_240px]"><h3 className="text-base font-semibold">{r.family.name} family</h3><span className="muted block text-[13px]">Joined online {shortDay(r.joined)}{r.status === 'declined' && ' · Declined'}</span></span>
                <span className="flex gap-2">
                  {r.status === 'waiting' && <button type="button" className="btn" aria-label={'Decline the ' + r.family.name + ' family'} onClick={() => review(r, false)}>Decline</button>}
                  <button type="button" className={r.status === 'waiting' ? 'btn btn-primary' : 'btn'} aria-label={'Approve the ' + r.family.name + ' family'} onClick={() => review(r, true)}>{r.status === 'waiting' ? 'Approve' : 'Approve after all'}</button>
                </span>
              </div>
              {r.status === 'waiting' && <div className="stack mt-4 grid grid-cols-2 gap-5 text-sm">
                <div><p className="font-semibold">{r.students.length === 1 ? 'Student' : 'Students'}</p>{r.students.map((k) => <p key={k.name} className="muted">{k.name}, {k.grade}{k.notes && ' · ' + k.notes}</p>)}</div>
                <div className="[overflow-wrap:anywhere]"><p className="font-semibold">{r.family.parents.length === 1 ? 'Parent' : 'Parents'}</p>{r.family.parents.map((p) => <p key={p.name} className="muted">{p.name} · {p.phone}<br />{p.email}</p>)}</div>
                <div><p className="font-semibold">Address</p><p className="muted">{r.family.address}</p></div>
                <div><p className="font-semibold">Emergency contact</p><p className="muted">{r.contact}</p></div>
              </div>}
            </div>
          ))}
        </section>
      )}
      {waiting.length > 0 && (
        <section className="card mb-6" aria-label="New students to approve">
          <h2 className="text-lg">New students to approve</h2>
          {waiting.map((k, i) => (
            <div key={i} className="line flex-wrap items-center">
              <span className="min-w-0 flex-[1_1_220px]"><span className="block font-medium">{k.name}</span><span className="muted block text-[13px]">{k.grade} · added by the {coop.family.name} family</span></span>
              <span className="flex gap-2"><button type="button" className="btn" onClick={() => decide(k, false)}>Decline</button><button type="button" className="btn btn-primary" onClick={() => decide(k, true)}>Approve</button></span>
            </div>
          ))}
        </section>
      )}
      {draft && !draft.id && <section className="card mb-6"><Editor draft={draft} setDraft={setDraft} save={save} /></section>}
      <input className="input" aria-label="Search families" placeholder="Search by parent, student or email" value={q} onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 360, margin: '0 0 16px' }} />
      <section className="card" style={{ paddingTop: 12, paddingBottom: 12 }} aria-label="Families">
        {shown.map((f) => {
          const { due, late } = owed(f.id), on = open === f.id;
          return (
            <div key={f.id} className="border-0 border-t border-solid border-[#eef0f3] first:border-t-0">
              <button type="button" aria-expanded={on} onClick={() => { setOpen(on ? null : f.id); setDraft(null); }} className="flex w-full cursor-pointer flex-wrap items-center gap-3 border-0 bg-transparent py-3.5 text-left font-sans text-[15px] text-ink">
                <span className="min-w-0 flex-[1_1_240px]"><span className="block font-medium">{f.name}</span><span className="muted block text-[13px]">{f.students.map((s) => s.name + ', ' + s.grade).join(' · ')}</span></span>
                <Badge tone={f.spring ? 'success' : 'neutral'}>{f.spring ? 'Registered for spring' : 'Not registered'}</Badge>
                <span className="w-36 text-right text-sm max-sm:ml-auto max-sm:w-auto" style={{ color: late ? '#b3261e' : '#4d5564' }}>{due ? money(due) + (late ? ' past due' : ' due') : 'Paid up'}</span>
                <Icon d={ICONS.down} className={'flex-none text-ink-muted transition-transform ' + (on ? 'rotate-180' : '')} />
              </button>
              {on && <div className="mb-4 rounded-xl bg-surface p-5">{draft ? <Editor draft={draft} setDraft={setDraft} save={save} /> : <>
                <div className="stack grid grid-cols-2 gap-5 text-sm">
                  {f.parents.map((p) => <div key={p.name} className="[overflow-wrap:anywhere]"><p className="font-semibold">{p.name}</p><p className="muted">{p.email}</p><p className="muted">{p.phone}</p></div>)}
                  <div><p className="font-semibold">Address</p><p className="muted">{f.address || 'None on file'}</p></div>
                  <div><p className="font-semibold">Volunteer hours, spring</p><p className="muted">{f.hours} of {GOAL} signed up</p></div>
                  <div><p className="font-semibold">Office note</p><p className="muted">{f.note || 'None'}</p></div>
                </div>
                {formsOf(d, f.id).length > 0 && <div className="mt-5 text-sm"><p className="font-semibold">Forms sent in</p>{formsOf(d, f.id).map((x, i) => <div key={i} className="muted" style={{ marginTop: 4 }}>{x.form} · {x.about}{x.note && <p className="max-w-[640px] whitespace-pre-line [overflow-wrap:anywhere]" style={{ marginTop: 2 }}>“{x.note}”</p>}</div>)}</div>}
                {f.id === 'new-family' ? <p className="muted mt-5 text-sm">This family keeps its own details up to date under Account.</p> : <button type="button" className="btn mt-5" onClick={() => setDraft(f)}>Edit record</button>}
              </>}</div>}
            </div>
          );
        })}
        {!shown.length && <p className="muted py-4 text-[15px]">No families match.</p>}
      </section>
    </>
  );
}

function Editor({ draft, setDraft, save }: { draft: Family; setDraft: (f: Family | null) => void; save: (e: FormEvent) => void }) {
  const parent = (i: number, k: 'name' | 'email' | 'phone', v: string) => setDraft({ ...draft, parents: draft.parents.map((p, j) => (j === i ? { ...p, [k]: v } : p)) });
  const student = (i: number, k: 'name' | 'grade', v: string) => setDraft({ ...draft, students: draft.students.map((s, j) => (j === i ? { ...s, [k]: v } : s)) });
  const carter = draft.id === 'carter';
  return (
    <form onSubmit={save} aria-label="Family record">
      <h2 className="text-lg">{draft.id ? draft.name + ' family' : 'Add a family'}</h2>
      {!draft.id && <div className="mt-4 flex"><Field label="Family name"><input className="input" required autoFocus value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></Field></div>}
      {draft.parents.map((p, i) => (
        <div key={i} className="mt-3 flex flex-wrap gap-3">
          <Field label={'Parent ' + (i + 1)}><input className="input" required value={p.name} onChange={(e) => parent(i, 'name', e.target.value)} /></Field>
          <Field label="Email"><input className="input" required type="email" value={p.email} onChange={(e) => parent(i, 'email', e.target.value)} /></Field>
          <Field label="Phone"><input className="input" value={p.phone} onChange={(e) => parent(i, 'phone', e.target.value)} /></Field>
        </div>
      ))}
      {!carter && draft.parents.length < 2 && <button type="button" className="btn mt-3" onClick={() => setDraft({ ...draft, parents: [...draft.parents, { name: '', email: '', phone: '' }] })}>Add a second parent</button>}
      <div className="mt-3 flex"><Field label="Home address" wide><input className="input" value={draft.address} onChange={(e) => setDraft({ ...draft, address: e.target.value })} /></Field></div>
      {carter ? <p className="muted text-[13px]" style={{ marginTop: 12 }}>Parents add students under Account, and you approve them at the top of this page.</p> : <>
        {draft.students.map((s, i) => (
          <div key={i} className="mt-3 flex flex-wrap items-end gap-3">
            <Field label={'Student ' + (i + 1)}><input className="input" value={s.name} onChange={(e) => student(i, 'name', e.target.value)} /></Field>
            <Field label="Grade"><select className="input" value={s.grade} onChange={(e) => student(i, 'grade', e.target.value)}>{GRADES.map((g) => <option key={g}>{g}</option>)}</select></Field>
          </div>
        ))}
        <button type="button" className="btn mt-3" onClick={() => setDraft({ ...draft, students: [...draft.students, { name: '', grade: '1st grade' }] })}>Add a student</button>
      </>}
      <div className="mt-3 flex"><Field label="Office note (parents don't see this)" wide><input className="input" value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} /></Field></div>
      <div className="mt-5 flex gap-2"><button type="submit" className="btn btn-primary">Save record</button><button type="button" className="btn" onClick={() => setDraft(null)}>Cancel</button></div>
    </form>
  );
}
