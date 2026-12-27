'use client';
// Sign-up sheets for events, and the jobs a family can take for the whole year.
import { useState } from 'react';
import DcLink from '@/components/DcLink';
import { useShared } from '@/components/Saved';
import { Badge, Button, Card } from '@/components/ui';
import { claim, familyIdOf, jobsOf, sheetsOf, unclaim, type Claim } from '@/lib/helping';
import type { Shared } from '@/lib/shared';
import { share } from '@/lib/store';
import { familyName, parentNames } from '@/lib/who';
import Shell from './Shell';

const ROW = 'flex flex-wrap items-center gap-x-4 gap-y-3 border-0 border-t border-solid border-[#eef0f3] py-4';

export default function SignUps() {
  const d = useShared(), [asking, setAsking] = useState(''), names = parentNames(d), last = familyName(d), family = familyIdOf(d);
  const take = (slot: string, first: string) => { share((s: Shared) => claim(s, slot, { who: first + ' ' + last, family })); setAsking(''); };
  const mineOf = (claims: Claim[]) => claims.filter((c) => c.family === family);
  /** Asks which parent when there are two. */
  const button = (slot: string, label: string, what: string) => asking === slot && names.length > 1 ? (
    <span role="group" aria-label="Who’s doing it?" className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-ink-muted">Who’s doing it?</span>
      {names.map((n, i) => <Button key={n} variant="primary" autoFocus={!i} onClick={() => take(slot, n)}>{n}</Button>)}
      <Button onClick={() => setAsking('')}>Cancel</Button>
    </span>
  ) : <Button variant="primary" aria-label={label + ', ' + what} onClick={() => (names.length > 1 ? setAsking(slot) : take(slot, names[0]))}>{label}</Button>;
  const yours = (c: Claim, what: string) => (
    <span key={c.id} className="flex items-center gap-3"><Badge tone="success" className="h-7 px-2.5">{c.who.split(' ')[0]} is signed up</Badge><Button variant="ghost" aria-label={'Undo, ' + what} onClick={() => share((s: Shared) => unclaim(s, c.id))}>Undo</Button></span>
  );
  return (
    <Shell active="volunteering" title="Sign-up sheets and jobs" sub="Bring something to an event, or take on one job for the year.">
      <div className="flex max-w-[760px] flex-col gap-6">
        {sheetsOf(d).map((s) => (
          <Card key={s.id} role="region" aria-label={s.title}>
            <h2 className="m-0 text-lg font-medium">{s.title}</h2>
            <p className="mt-1 mb-4 text-[15px] text-ink-muted">{s.when}{s.about ? '. ' + s.about : ''}</p>
            {s.items.map((i) => {
              const mine = mineOf(i.claims);
              return (
                <div key={i.id} className={ROW}>
                  <span className="min-w-0 flex-[1_1_240px]">
                    <span className="block text-base font-medium">{i.name}</span>
                    <span className="mt-0.5 block text-sm text-ink-muted">{i.left ? i.left + ' of ' + i.need + ' still needed' : 'All ' + i.need + ' covered'}</span>
                  </span>
                  {mine.map((c) => yours(c, i.name))}
                  {!mine.length && i.left > 0 && button(i.slot, 'Sign up', i.name)}
                </div>
              );
            })}
          </Card>
        ))}
        <Card role="region" aria-label="Year-long jobs">
          <h2 className="m-0 text-lg font-medium">Year-long jobs</h2>
          <p className="mt-1 mb-4 text-[15px] text-ink-muted">One family has each job for the school year.</p>
          {jobsOf(d).map((j) => {
            const mine = j.claim?.family === family ? j.claim : null;
            return (
              <div key={j.id} className={ROW}>
                <span className="min-w-0 flex-[1_1_280px]">
                  <span className="block text-base font-medium">{j.name}</span>
                  <span className="mt-0.5 block text-sm leading-normal text-ink-muted">{j.about} {j.time}.</span>
                </span>
                {mine ? yours(mine, j.name) : j.who || j.claim ? <Badge tone="neutral" className="h-7 px-2.5">Taken</Badge> : button(j.id, 'Take this job', j.name)}
              </div>
            );
          })}
        </Card>
        <p className="m-0 text-sm text-ink-muted">Looking for a shift that counts toward your hours? <DcLink href="/volunteering" className="font-medium text-brand-ink">Find a shift</DcLink></p>
      </div>
    </Shell>
  );
}
