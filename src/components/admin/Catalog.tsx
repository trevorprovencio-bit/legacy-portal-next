'use client';
// Admin > Classes and catalog. The list parents pick from in Registration.
import { useState, type FormEvent } from 'react';
import { Badge } from '@/components/ui';
import { useShared } from '@/components/Saved';
import { money } from '@/lib/family-bill';
import { catalogOf, gradeText, periodsOn, seatsLeft, type SpringClass } from '@/lib/spring-catalog';
import { share } from '@/lib/store';
import { DAYS, GRADES, periodLabel, periodTime } from '@/lib/timetable';
import { newId, type Shared } from '@/lib/shared';
import { Chips, Field, Title, type Flash } from './ui';

const BLOCKS = [[1], [2], [3], [4], [5], [1, 2]];
type Draft = Omit<SpringClass, 'id' | 'spots' | 'price'> & { id: string | null; spots: string; price: string };

export default function Catalog({ flash, find: start = '', day: startDay = 1 }: { flash: Flash; find?: string; day?: number }) {
  const d = useShared();
  const [day, setDay] = useState(startDay);
  const [q, setQ] = useState(start);
  const [draft, setDraft] = useState<Draft | null>(null);
  const list = catalogOf(d), find = q.trim().toLowerCase();
  const shown = list.filter((x) => (find ? (x.name + ' ' + x.teacher).toLowerCase().includes(find) : x.day === day)).sort((a, b) => a.day - b.day || a.periods[0] - b.periods[0]);
  const change = (next: SpringClass[]) => share({ catalog: next });
  const edit = (patch: Partial<Draft>) => setDraft((x) => x && { ...x, ...patch });

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    const spots = Number(draft.spots), price = Number(draft.price);
    if (draft.lo > draft.hi) return flash('The youngest grade must come before the oldest', true);
    if (!Number.isInteger(spots) || spots < 0 || !(price >= 0)) return flash('Enter a number for seats and price', true);
    const x: SpringClass = { ...draft, id: draft.id ?? newId('new'), name: draft.name.trim(), teacher: draft.teacher.trim(), spots, price: Math.round(price * 100) / 100 };
    change(draft.id ? list.map((o) => (o.id === x.id ? x : o)) : [...list, x]);
    setDraft(null); setDay(x.day); setQ('');
    flash((draft.id ? 'Saved' : 'Added') + ' “' + x.name + '” · parents see it in Registration');
  };

  return (
    <>
      <Title title="Classes and catalog" sub="Spring 2027 classes. Changes show in Registration right away.">
        <button type="button" className="btn btn-primary" onClick={() => setDraft({ id: null, name: '', teacher: '', day, periods: [1], lo: 1, hi: 5, spots: '10', price: '175' })}>Add a class</button>
      </Title>

      {draft && (
        <form onSubmit={save} className="card mb-6" aria-label="Class details">
          <h2 className="text-lg">{draft.id ? 'Edit class' : 'Add a class'}</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            <Field label="Class name"><input className="input" required autoFocus value={draft.name} onChange={(e) => edit({ name: e.target.value })} /></Field>
            <Field label="Teacher"><input className="input" required value={draft.teacher} onChange={(e) => edit({ teacher: e.target.value })} /></Field>
          </div>
          <div className="mt-3 flex flex-wrap gap-3">
            <Field label="Day"><select className="input" value={draft.day} onChange={(e) => edit({ day: +e.target.value })}>{DAYS.map((x, i) => <option key={x} value={i}>{x}</option>)}</select></Field>
            <Field label="Time"><select className="input" value={draft.periods.join()} onChange={(e) => edit({ periods: e.target.value.split(',').map(Number) })}>{BLOCKS.map((b) => <option key={b.join()} value={b.join()}>{periodLabel(b) + ' · ' + periodTime(b)}</option>)}</select></Field>
          </div>
          <div className="mt-3 flex flex-wrap gap-3">
            <Field label="Youngest grade"><select className="input" value={draft.lo} onChange={(e) => edit({ lo: +e.target.value })}>{GRADES.map((g, i) => <option key={g} value={i - 1}>{g}</option>)}</select></Field>
            <Field label="Oldest grade"><select className="input" value={draft.hi} onChange={(e) => edit({ hi: +e.target.value })}>{GRADES.map((g, i) => <option key={g} value={i - 1}>{g}</option>)}</select></Field>
            <Field label="Open seats"><input className="input" required inputMode="numeric" value={draft.spots} onChange={(e) => edit({ spots: e.target.value })} /></Field>
            <Field label="Price per semester ($)"><input className="input" required inputMode="decimal" value={draft.price} onChange={(e) => edit({ price: e.target.value })} /></Field>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="submit" className="btn btn-primary">Save class</button>
            <button type="button" className="btn" onClick={() => setDraft(null)}>Cancel</button>
            {draft.id && <button type="button" className="btn" style={{ color: '#b3261e' }} onClick={() => { change(list.filter((x) => x.id !== draft.id)); setDraft(null); flash('Removed “' + draft.name + '” from the catalog'); }}>Remove class</button>}
          </div>
        </form>
      )}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Chips label="Day" options={DAYS.map((x, i) => [i, x])} value={find ? -1 : day} onChange={(v) => { setDay(v); setQ(''); }} />
        <input className="input search" aria-label="Search classes" placeholder="Search classes or teachers" value={q} onChange={(e) => setQ(e.target.value)} style={{ marginTop: 0 }} />
      </div>
      <section className="card" style={{ paddingTop: 12, paddingBottom: 12 }} aria-label="Classes">
        {shown.length > 0 && <div className="list-head"><span className="flex-[1_1_260px]">Class</span><span className="w-24">Seats</span><span className="w-20 text-right">Price</span><span className="w-40" /></div>}
        {shown.map((x) => (
          <div key={x.id} className="line flex-wrap items-center">
            <span className="min-w-0 flex-[1_1_260px]">
              <span className="block font-medium">{x.name} {x.hidden && <Badge tone="neutral">Hidden</Badge>}</span>
              <span className="muted block text-[13px]">{[find ? DAYS[x.day] : '', periodLabel(x.periods), x.teacher, gradeText(x)].filter(Boolean).join(' · ')}</span>
            </span>
            <span className="muted w-24 text-sm">{seats(d, x)}</span>
            <span className="w-20 text-right">{money(x.price)}</span>
            <span className="row-actions flex w-40 justify-end gap-2">
              <button type="button" className="btn" aria-label={'Edit ' + x.name} onClick={() => { setDraft({ ...x, spots: String(x.spots), price: String(x.price) }); window.scrollTo(0, 0); }}>Edit</button>
              <button type="button" className="btn" aria-label={(x.hidden ? 'Show ' : 'Hide ') + x.name} onClick={() => { change(list.map((o) => (o.id === x.id ? { ...o, hidden: !o.hidden } : o))); flash(x.hidden ? '“' + x.name + '” is back in Registration' : '“' + x.name + '” is hidden from parents'); }}>{x.hidden ? 'Show' : 'Hide'}</button>
            </span>
          </div>
        ))}
        {!shown.length && <p className="muted py-4 text-[15px]">{find ? 'No classes match.' : 'No classes on ' + DAYS[day] + ' yet.'}</p>}
      </section>
      {!find && <p className="muted text-[13px]" style={{ marginTop: 12 }}>{periodsOn(d, day).reduce((n, p) => n + p.classes.length, 0)} classes offered on {DAYS[day]}. Hidden classes are not counted.</p>}
    </>
  );
}
const seats = (d: Shared, x: SpringClass) => { const n = seatsLeft(d, x); return n <= 0 ? 'Full' : n + (n === 1 ? ' seat left' : ' seats left'); };
