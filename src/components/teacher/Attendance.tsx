'use client';
// Attendance: tap who is late or away, mark everyone else here, save. The family's class page and hours log follow.
import { useState } from 'react';
import { useShared } from '@/components/Saved';
import { Button, Card } from '@/components/ui';
import { toldAbsent } from '@/lib/absences';
import { TODAY, dayText, shortDay } from '@/lib/co-op-dates';
import { classPath } from '@/lib/routes';
import { notice, type Shared } from '@/lib/shared';
import { share } from '@/lib/store';
import { WHY, classNow, count, fullName, marksOf, nextSession, recordOf, rosterOf, saveMarks, sessionsOf, type Entry, type Mark, type Marks } from '@/lib/teaching';
import TeacherShell, { FIELD, LABEL, ROW, useFlash } from './TeacherShell';

const MARKS: { mark: Mark; label: string; on: string }[] = [
  { mark: 'here', label: 'Here', on: 'bg-success-soft border-success text-success' },
  { mark: 'late', label: 'Late', on: 'bg-warning-soft border-warning text-[#7a5310]' },
  { mark: 'absent', label: 'Absent', on: 'bg-danger-soft border-danger text-[#a8322a]' },
];

export default function Attendance() {
  return <TeacherShell active="attendance" title="Attendance" sub="Families see their own student’s record as soon as you save." pickClass><Sheet /></TeacherShell>;
}

function Sheet() {
  const d = useShared(), flash = useFlash(), cls = classNow(d);
  const [picked, setPicked] = useState('');
  const days = sessionsOf(d, cls), date = days.includes(picked) ? picked : days[days.length - 1];
  const key = cls.name + '|' + date, saved = marksOf(d, cls, date), draft = d.marksDraft?.[key];
  // Absences families reported are already filled in.
  const told = toldAbsent(d, cls.name, date, fullName), marked = draft ?? saved ?? {};
  // One reported after marking started fills in too, unless the teacher already marked that student.
  const marks: Marks = { ...Object.fromEntries(Object.entries(told).filter(([name]) => rosterOf(d, cls).some((s) => s.name === name))), ...marked };
  const roster = rosterOf(d, cls), left = roster.filter((s) => !marks[s.name]).length, next = nextSession(d, cls);
  // Kept as it's marked, so another screen or a reload loses nothing.
  const setDraft = (m?: Marks) => share((s: Shared) => { const rest = { ...s.marksDraft }; if (m) rest[key] = m; else delete rest[key]; return { marksDraft: rest }; });
  const mark = (name: string, entry: Entry) => setDraft({ ...marked, [name]: entry });
  const markRest = () => setDraft({ ...Object.fromEntries(roster.filter((s) => !marks[s.name]).map((s) => [s.name, { mark: 'here' as Mark }])), ...marked });

  const save = () => {
    // The parent portal shows one family. They hear about a late or absent mark that is new.
    const mine = marks[fullName(cls.kid)], before = saved?.[fullName(cls.kid)];
    const tell = mine && mine.mark !== 'here' && !told[fullName(cls.kid)] && mine.mark !== before?.mark;
    share((s: Shared) => ({
      ...saveMarks(s, cls, date, marks),
      ...(tell ? notice(s, { title: cls.kid + ' was marked ' + mine.mark + ' in ' + cls.name, sub: dayText(date) + (mine.why ? ' · ' + mine.why : ''), href: classPath(cls.name) + '#attendance' }) : {}),
    }));
    setDraft();
    flash('Attendance saved' + (tell ? '. ' + cls.kid + '’s family has been told' : ''));
  };

  return (
    <>
      <Card>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <label className={LABEL + ' flex-[0_1_260px]'}>Class day
            <select value={date} onChange={(e) => setPicked(e.target.value)} className={FIELD}>
              {[...days].reverse().map((x) => <option key={x} value={x}>{x === TODAY ? 'Today, ' + shortDay(x) : dayText(x)}{marksOf(d, cls, x) ? '' : ' · Not taken'}</option>)}
            </select>
          </label>
          {left > 0 && <Button onClick={markRest}>{left === roster.length ? 'Mark everyone here' : 'Mark the other ' + left + ' here'}</Button>}
        </div>
        {date !== TODAY && next && !days.includes(TODAY) && <p className="mt-0 mb-5 text-sm text-ink-muted">This class doesn’t meet today. It meets next on {dayText(next)}.</p>}
        {roster.map((s) => {
          const e = marks[s.name], sum = recordOf(d, cls.name, s.name);
          return (
            <div key={s.name} className={ROW}>
              <span className="min-w-0 flex-[1_1_200px]">
                <span className="block text-[15px] font-medium">{s.name}</span>
                <span className="mt-0.5 block text-[13px] text-ink-muted">{s.grade} · came to {sum.attended} of {sum.held}</span>
                {told[s.name] && <span className="mt-0.5 block text-[13px] font-medium text-brand-ink">Family told you they’ll be away</span>}
              </span>
              {e?.mark === 'absent' && (
                <select aria-label={'Why ' + s.first + ' was absent'} value={e.why ?? WHY[3]} onChange={(x) => mark(s.name, { mark: 'absent', why: x.target.value })} className="box-border min-h-11 rounded-full border border-line-strong bg-panel px-4 font-sans text-sm text-ink max-sm:order-3 max-sm:w-full">
                  {WHY.map((w) => <option key={w}>{w}</option>)}
                </select>
              )}
              <span role="group" aria-label={s.name} className="flex gap-1.5 max-sm:w-full">
                {MARKS.map((m) => (
                  <button key={m.mark} type="button" aria-pressed={e?.mark === m.mark} onClick={() => mark(s.name, m.mark === 'absent' ? { mark: 'absent', why: e?.why ?? WHY[3] } : { mark: m.mark })}
                    className={`min-h-11 cursor-pointer rounded-full border px-4 font-sans text-sm max-sm:flex-1 ${e?.mark === m.mark ? m.on + ' font-semibold' : 'border-line-strong bg-panel font-medium text-ink hover:bg-hover'}`}>{m.label}</button>
                ))}
              </span>
            </div>
          );
        })}
      </Card>
      {(draft || !saved) && (
        <div className="sticky bottom-4 z-10 flex flex-wrap items-center gap-3 rounded-card border border-line bg-panel px-5 py-3.5 shadow-[0_8px_24px_rgba(23,26,51,0.14)] max-sm:bottom-20">
          <span className="flex-1 text-sm max-sm:basis-full" aria-live="polite">{draft && 'Not saved yet · '}{left ? left + ' of ' + roster.length + ' still to mark' : [count(marks, 'here') + ' here', count(marks, 'late') + ' late', count(marks, 'absent') + ' absent'].join(' · ')}</span>
          {draft && <Button variant="ghost" onClick={() => setDraft()}>{saved ? 'Undo changes' : 'Clear'}</Button>}
          <Button variant="primary" className="max-sm:flex-1" onClick={save} disabled={left > 0}>Save attendance</Button>
        </div>
      )}
    </>
  );
}
