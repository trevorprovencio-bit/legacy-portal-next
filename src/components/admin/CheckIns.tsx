'use client';
// Who is here today, from the check-in iPad. The office can check people in or out by hand and set the iPad's PIN.
import { useState } from 'react';
import DcLink from '@/components/DcLink';
import { useShared } from '@/components/Saved';
import { Badge } from '@/components/ui';
import { useNow } from '@/components/useNow';
import { TODAY, dayText } from '@/lib/co-op-dates';
import { checkIn, checkOut, clockText, pinOf, setPin, shortName, timeNow, todayList, undoMark, type Status, type TodayShift } from '@/lib/helping';
import type { Shared } from '@/lib/shared';
import { share } from '@/lib/store';
import type { Flash } from './ui';

const TONE: Record<Status, 'success' | 'warning' | 'danger' | 'neutral'> = { here: 'success', done: 'neutral', late: 'danger', missed: 'danger', open: 'warning', due: 'neutral' };
const LABEL: Record<Status, string> = { here: 'Here', done: 'Finished', late: 'Not here yet', missed: 'Missed', open: 'Open', due: 'Later today' };
const note = (x: TodayShift) => [x.in && 'In ' + clockText(x.in) + (x.lateBy ? ', ' + x.lateBy + ' min late' : ''), x.out && 'out ' + clockText(x.out)].filter(Boolean).join(', ');
const ORDER: Status[] = ['late', 'missed', 'open', 'here', 'due', 'done'];
const SMALL = { minHeight: 38, padding: '0 14px', fontSize: 13 };

export default function CheckIns({ flash }: { flash: Flash }) {
  const d = useShared(), now = useNow(), list = todayList(d, now), [pin, edit] = useState<string | null>(null);
  const count = (...s: Status[]) => list.filter((x) => s.includes(x.status)).length;
  const save = () => { if (!/^\d{4}$/.test(pin ?? '')) return flash('Use 4 numbers for the PIN', true); share((s: Shared) => setPin(s, pin!)); edit(null); flash('PIN saved'); };
  return (
    <section aria-label="Today’s check-ins" className="card" style={{ marginTop: 28 }}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-medium">Today, {dayText(TODAY)}</h2>
          <p className="muted text-sm" style={{ marginTop: 4 }}>{count('here')} here now, {count('late', 'missed')} not here yet, {count('open')} open</p>
        </div>
        <DcLink href="/check-in" className="btn btn-primary">Open the check-in screen</DcLink>
      </div>
      <div style={{ marginTop: 16 }}>
        {[...list].sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status) || a.start.localeCompare(b.start)).map((x) => (
          <div key={x.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3" style={{ borderTop: '1px solid #eef0f3' }}>
            <span className="min-w-0 flex-[1_1_220px]">
              <span className="block text-[15px] font-medium">{x.who ? shortName(x.who) : 'Nobody yet'}</span>
              <span className="muted block text-[13px]">{x.role} · {x.time}</span>
            </span>
            <span className="muted flex-[0_1_200px] text-[13px]">{note(x)}</span>
            <span className="flex w-28"><Badge tone={TONE[x.status]} className="h-6 px-2">{LABEL[x.status]}</Badge></span>
            <span className="flex w-48 justify-end gap-2 whitespace-nowrap">
              {['due', 'late', 'missed'].includes(x.status) && <button type="button" className="btn" style={SMALL} aria-label={'Check in ' + x.who} onClick={() => share((s: Shared) => checkIn(s, x.id, timeNow()))}>Check in</button>}
              {x.status === 'here' && <button type="button" className="btn" style={SMALL} aria-label={'Check out ' + x.who} onClick={() => share((s: Shared) => checkOut(s, x.id, timeNow()))}>Check out</button>}
              {(x.in || x.out) && <button type="button" className="btn" style={SMALL} aria-label={'Undo ' + (x.out ? 'check-out' : 'check-in') + ' for ' + x.who} onClick={() => share((s: Shared) => undoMark(s, x.id))}>Undo</button>}
            </span>
          </div>
        ))}
      </div>
      <details style={{ borderTop: '1px solid #eef0f3', paddingTop: 14 }}>
        <summary className="cursor-pointer text-sm font-medium">Set up the iPad</summary>
        <ol className="muted text-sm leading-relaxed" style={{ margin: '10px 0 0', paddingLeft: 20 }}>
          <li>Open the check-in screen in Safari on the iPad.</li>
          <li>Tap Share, then Add to Home Screen, and open it from there. It fills the whole screen.</li>
          <li>In Settings, under Accessibility, turn on Guided Access. Then triple-click the top or Home button, so parents can’t open other apps.</li>
        </ol>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
          {pin === null ? <><span>PIN to leave the screen: <strong>{pinOf(d)}</strong></span><button type="button" className="btn" style={SMALL} onClick={() => edit(pinOf(d))}>Change</button></> : (
            <form className="flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); save(); }}>
              <input autoFocus aria-label="New PIN, 4 numbers" inputMode="numeric" maxLength={4} value={pin} onChange={(e) => edit(e.target.value.replace(/\D/g, ''))} className="input" style={{ width: 110, marginTop: 0 }} />
              <button type="submit" className="btn btn-primary" style={SMALL}>Save PIN</button>
              <button type="button" className="btn" style={SMALL} onClick={() => edit(null)}>Cancel</button>
            </form>
          )}
        </div>
      </details>
    </section>
  );
}
