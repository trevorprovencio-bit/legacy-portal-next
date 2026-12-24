'use client';
// Gives an open shift to a parent, from Shift coverage. Parents who still owe the most hours come first.
import { useState } from 'react';
import { useShared } from '@/components/Saved';
import { familiesOf } from '@/lib/families';
import { GOAL } from '@/lib/shifts';

export default function AssignShift({ shift, assign, cancel }: { /** "Monday Campus Setup" */ shift: string; assign: (who: string, family: string) => void; cancel: () => void }) {
  const d = useShared(), [pick, setPick] = useState('');
  const people = familiesOf(d).filter((f) => f.hours < GOAL).sort((a, b) => a.hours - b.hours).flatMap((f) => f.parents.map((p) => ({ id: f.id + '|' + p.name, name: p.name, hours: f.hours })));
  return (
    <div role="group" aria-label={'Assign ' + shift} style={{ marginTop: 8 }}>
      <select autoFocus aria-label={'Who takes ' + shift + '?'} value={pick} onChange={(e) => setPick(e.target.value)} className="input" style={{ marginTop: 0, fontSize: 14 }}>
        <option value="" disabled>Choose a parent</option>
        {people.map((p) => <option key={p.id} value={p.id}>{p.name} · {p.hours} of {GOAL} hours</option>)}
      </select>
      <div className="mt-2 flex gap-2">
        <button type="button" className="btn btn-primary" disabled={!pick} onClick={() => { const [family, who] = pick.split('|'); assign(who, family); }} style={{ minHeight: 38, padding: '0 14px', flex: 1 }}>Assign</button>
        <button type="button" className="btn" onClick={cancel} style={{ minHeight: 38, padding: '0 12px' }}>Cancel</button>
      </div>
    </div>
  );
}
