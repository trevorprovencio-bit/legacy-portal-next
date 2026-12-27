'use client';
// Sign-up sheets and year-long jobs: who has what, and adding new ones.
import { useState, type FormEvent } from 'react';
import { useShared } from '@/components/Saved';
import { Badge } from '@/components/ui';
import { TODAY, YEAR } from '@/lib/co-op-dates';
import { addJob, addSheet, jobsOf, reopenJob, sheetsOf, shortName } from '@/lib/helping';
import { newId, type Shared } from '@/lib/shared';
import { share } from '@/lib/store';
import { listNames } from '@/lib/who';
import { Field, Title, type Flash } from './ui';

type Draft = { title: string; date: string; about: string; items: { name: string; need: string }[] };
const LINE = { borderTop: '1px solid #eef0f3' };

export default function SignUpSheets({ flash }: { flash: Flash }) {
  const d = useShared(), [sheet, setSheet] = useState<Draft | null>(null), [job, setJob] = useState<{ name: string; about: string; time: string } | null>(null);
  const setItem = (at: number, patch: Partial<Draft['items'][number]>) => setSheet({ ...sheet!, items: sheet!.items.map((x, i) => (i === at ? { ...x, ...patch } : x)) });
  const saveSheet = (e: FormEvent) => {
    e.preventDefault();
    const items = sheet!.items.filter((x) => x.name.trim());
    if (!sheet!.title.trim() || !items.length) return flash('Add a title and at least one thing to sign up for', true);
    if (items.some((x) => !(Number.isInteger(+x.need) && +x.need > 0))) return flash('Say how many of each you need', true);
    const id = newId('sheet');
    share((s: Shared) => addSheet(s, { id, title: sheet!.title.trim(), date: sheet!.date, about: sheet!.about.trim(), items: items.map((x, i) => ({ id: 'i' + i, name: x.name.trim(), need: +x.need, filled: [] })) }));
    setSheet(null);
    flash('Sheet added · parents can sign up now');
  };
  const saveJob = (e: FormEvent) => {
    e.preventDefault();
    if (!job!.name.trim() || !job!.time.trim()) return flash('Add a name and how much time it takes', true);
    share((s: Shared) => addJob(s, { id: newId('job'), name: job!.name.trim(), about: job!.about.trim(), time: job!.time.trim().replace(/\.$/, '') }));
    setJob(null);
    flash('Job added · parents can take it now');
  };
  return (
    <>
      <Title title="Sign-ups and jobs" sub="Sheets for events, and jobs one family does all year.">
        <span className="flex flex-wrap gap-2">
          <button type="button" className="btn" onClick={() => { setSheet(null); setJob({ name: '', about: '', time: '' }); }}>New job</button>
          <button type="button" className="btn btn-primary" onClick={() => { setJob(null); setSheet({ title: '', date: '', about: '', items: [{ name: '', need: '1' }] }); }}>New sheet</button>
        </span>
      </Title>
      {sheet && (
        <form className="card mb-6" onSubmit={saveSheet} aria-label="New sheet">
          <div className="flex flex-wrap gap-4">
            <Field label="What is it for?"><input autoFocus required className="input" value={sheet.title} onChange={(e) => setSheet({ ...sheet, title: e.target.value })} placeholder="e.g. Spring picnic" /></Field>
            <Field label="Date"><input required type="date" min={TODAY} max={YEAR.last} className="input" value={sheet.date} onChange={(e) => setSheet({ ...sheet, date: e.target.value })} /></Field>
            <Field label="Note for parents (optional)" wide><input className="input" value={sheet.about} onChange={(e) => setSheet({ ...sheet, about: e.target.value })} /></Field>
            {sheet.items.map((x, i) => (
              <div key={i} className="flex basis-full gap-4">
                <Field label="Thing to bring or do"><input className="input" value={x.name} onChange={(e) => setItem(i, { name: e.target.value })} placeholder="e.g. Fruit salad" /></Field>
                <label className="field w-28">How many<input inputMode="numeric" className="input" value={x.need} onChange={(e) => setItem(i, { need: e.target.value })} /></label>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="submit" className="btn btn-primary">Add sheet</button>
            <button type="button" className="btn" onClick={() => setSheet({ ...sheet, items: [...sheet.items, { name: '', need: '1' }] })}>Add another thing</button>
            <button type="button" className="btn" onClick={() => setSheet(null)}>Cancel</button>
          </div>
        </form>
      )}
      {job && (
        <form className="card mb-6" onSubmit={saveJob} aria-label="New job">
          <div className="flex flex-wrap gap-4">
            <Field label="Job"><input autoFocus required className="input" value={job.name} onChange={(e) => setJob({ ...job, name: e.target.value })} placeholder="e.g. Garden lead" /></Field>
            <Field label="Time it takes"><input required className="input" value={job.time} onChange={(e) => setJob({ ...job, time: e.target.value })} placeholder="e.g. About 1 hour a week" /></Field>
            <Field label="What they do" wide><input className="input" value={job.about} onChange={(e) => setJob({ ...job, about: e.target.value })} /></Field>
          </div>
          <div className="mt-4 flex flex-wrap gap-2"><button type="submit" className="btn btn-primary">Add job</button><button type="button" className="btn" onClick={() => setJob(null)}>Cancel</button></div>
        </form>
      )}
      {sheetsOf(d).map((s) => (
        <section key={s.id} aria-label={s.title} className="card mb-6">
          <h2 className="text-lg font-medium">{s.title}</h2>
          <p className="muted text-sm" style={{ margin: '4px 0 14px' }}>{s.when}</p>
          {s.items.map((i) => {
            const who = [...i.filled, ...i.claims.map((c) => shortName(c.who))];
            return (
              <div key={i.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3" style={LINE}>
                <span className="min-w-0 flex-[1_1_260px]"><span className="block text-[15px] font-medium">{i.name}</span><span className="muted block text-[13px]">{who.length ? listNames(who) : 'Nobody yet'}</span></span>
                <Badge tone={i.left ? 'warning' : 'success'} className="h-6 px-2">{who.length} of {i.need}</Badge>
              </div>
            );
          })}
        </section>
      ))}
      <section aria-label="Year-long jobs" className="card">
        <h2 className="text-lg font-medium" style={{ marginBottom: 14 }}>Year-long jobs</h2>
        {jobsOf(d).map((j) => {
          const who = j.claim ? shortName(j.claim.who) : j.who;
          return (
            <div key={j.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3" style={LINE}>
              <span className="min-w-0 flex-[1_1_260px]"><span className="block text-[15px] font-medium">{j.name}</span><span className="muted block text-[13px]">{j.time}</span></span>
              {who ? <><span className="text-sm">{who}</span><button type="button" className="btn" style={{ minHeight: 38, padding: '0 14px', fontSize: 13 }} aria-label={'Open ' + j.name + ' again'} onClick={() => { share((s: Shared) => reopenJob(s, j.id)); flash(j.name + ' is open again'); }}>Open it again</button></> : <Badge tone="warning" className="h-6 px-2">Open</Badge>}
            </div>
          );
        })}
      </section>
    </>
  );
}
