'use client';
// Report an absence once: pick the child, the day and the classes, and every teacher that day is told.
import { useEffect, useRef, useState } from 'react';
import KidSwitch from '@/components/KidSwitch';
import { useShared } from '@/components/Saved';
import { Button, ButtonLink, Card, SegmentedToggle } from '@/components/ui';
import { daysToMiss, reportAbsence, takeBackAbsence, teachersIn } from '@/lib/absences';
import { TERMS, TODAY, dayText } from '@/lib/co-op-dates';
import { coop } from '@/lib/data';
import type { Shared } from '@/lib/shared';
import { getStore, share } from '@/lib/store';
import { clock, kidOf, kidsOf } from '@/lib/timetable';
import { listNames } from '@/lib/who';
import Shell, { FIELD } from './Shell';

const dayName = (date: string) => (date === TODAY ? 'Today' : dayText(date));

export default function Absence() {
  const d = useShared(), kid = kidOf(d).name, heading = useRef<HTMLHeadingElement>(null);
  const [picked, setPicked] = useState(''), [going, setGoing] = useState<string[]>([]), [why, setWhy] = useState(''), [sent, setSent] = useState('');
  const days = daysToMiss(d, kid), day = days.find((x) => x.date === picked) ?? days[0];
  const key = (name: string) => kid + day.date + name, missing = day ? day.classes.filter((c) => !going.includes(key(c.name))) : [], teachers = teachersIn(missing);
  const reported = (d.absences ?? []).filter((a) => a.date >= TODAY), last = reported.find((a) => a.id === sent);
  const others = last ? kidsOf(d).filter((k) => k.name !== last.kid && daysToMiss(d, k.name).some((x) => x.date === last.date)) : [];
  useEffect(() => { if (sent) { heading.current?.focus(); window.scrollTo(0, 0); } }, [sent]);
  const send = () => {
    share((now: Shared) => reportAbsence(now, kid, day.date, missing, why));
    setSent((getStore() as Shared).absences!.at(-1)!.id);
  };
  const takeBack = (id: string) => share((now: Shared) => takeBackAbsence(now, id));

  if (last) return (
    <Shell active="schedule" title="Report an absence">
      <Card className="box-border max-w-[560px]">
        <h2 ref={heading} tabIndex={-1} className="m-0 text-[22px] font-medium outline-none">{teachersIn(last.classes).length === 1 ? last.kid + '’s teacher knows' : 'All ' + teachersIn(last.classes).length + ' of ' + last.kid + '’s teachers know'}</h2>
        <p className="mt-2 mb-0 text-[15px] leading-normal text-ink-muted">{listNames(teachersIn(last.classes))} got a message that {last.kid} will be away {last.date === TODAY ? 'today' : 'on ' + dayText(last.date)}.</p>
        <div className="mt-6 flex flex-wrap gap-2 max-sm:grid">
          {others.map((k) => <Button key={k.name} onClick={() => { share({ kid: k.name }); setPicked(last.date); setSent(''); }}>{k.name} is away too</Button>)}
          <ButtonLink href="/" variant="primary">Back to Home</ButtonLink>
          <Button variant="ghost" onClick={() => { takeBack(last.id); setSent(''); }}>Undo</Button>
        </div>
      </Card>
    </Shell>
  );

  return (
    <Shell active="schedule" title="Report an absence" sub="Tell us once. Every teacher that day gets a message from you.">
      <div className="flex max-w-[560px] flex-col gap-6">
        {!d.isNew && <div><KidSwitch /></div>}
        {day ? (
          <Card className="box-border">
            <h2 className="m-0 mb-3 text-lg font-medium">Which day?</h2>
            <SegmentedToggle label="Day" value={day.date} onChange={setPicked} options={days.map((x) => ({ value: x.date, label: dayName(x.date) }))} />
            <h2 className="mt-7 mb-1 text-lg font-medium">Classes {kid} will miss</h2>
            <p className="m-0 mb-2 text-sm text-ink-muted">Untick any {kid} will still go to.</p>
            {day.classes.map((c) => (
              <label key={c.name} className="flex min-h-12 cursor-pointer items-center gap-3 border-0 border-t border-solid border-[#eef0f3] text-[15px]">
                <input type="checkbox" checked={missing.includes(c)} onChange={() => setGoing(going.includes(key(c.name)) ? going.filter((x) => x !== key(c.name)) : [...going, key(c.name)])} className="h-5 w-5 flex-none accent-[#5266eb]" />
                <span className="min-w-0 flex-1 py-2"><span className="block font-medium">{c.name}</span><span className="block text-[13px] text-ink-muted">{clock(c.start)} · {c.teacher}</span></span>
              </label>
            ))}
            <label className="mt-6 block text-sm text-ink-muted">Reason (optional)
              <select value={why} onChange={(e) => setWhy(e.target.value)} className={FIELD}>
                <option value="">Rather not say</option>
                {coop.absenceReasons.slice(0, -1).map((x) => <option key={x}>{x}</option>)}
              </select>
            </label>
            <div className="phone-bar mt-6"><Button variant="primary" size="lg" className="max-sm:flex-1" onClick={send} disabled={!missing.length}>{teachers.length === 1 ? 'Tell ' + teachers[0] : teachers.length ? 'Tell all ' + teachers.length + ' teachers' : 'Pick a class'}</Button></div>
          </Card>
        ) : (
          <Card className="box-border">
            <h2 className="m-0 text-lg font-medium">{d.isNew ? 'Your classes start in spring' : 'No more fall classes to miss for ' + kid}</h2>
            <p className="mt-2 mb-5 text-[15px] text-ink-muted">If something comes up before then, message the office.</p>
            <ButtonLink href="/messages">Open messages</ButtonLink>
          </Card>
        )}
        {reported.length > 0 && (
          <Card className="box-border">
            <h2 className="m-0 mb-2 text-lg font-medium">Already reported</h2>
            {reported.map((a) => (
              <div key={a.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-0 border-t border-solid border-[#eef0f3] py-3">
                <span className="min-w-0 flex-[1_1_220px]"><span className="block text-[15px] font-medium">{a.kid} · {dayName(a.date)}</span><span className="block text-[13px] text-ink-muted">{listNames(a.classes.map((c) => c.name))}</span></span>
                <Button onClick={() => takeBack(a.id)}>{a.kid} will be there</Button>
              </div>
            ))}
          </Card>
        )}
        {day && <p className="m-0 text-sm text-ink-muted">Fall classes end {dayText(TERMS.fall[1])}. For a day in spring, message the teacher.</p>}
      </div>
    </Shell>
  );
}
