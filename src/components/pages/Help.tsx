'use client';
// Help: search the questions parents ask most, or write to the right person.
import { useState } from 'react';
import DcLink from '@/components/DcLink';
import withQuery from '@/components/WithQuery';
import { ButtonLink, Card, Icon, ICONS } from '@/components/ui';
import { coop } from '@/lib/data';
import { OFFICE } from '@/lib/routes';
import Shell, { FIELD } from './Shell';

const ASK = [
  ['A class or a teacher', 'Homework, absences and what to bring', '/messages?to=Ms.%20Claire'],
  ['Volunteer shifts', 'Hours, swaps and make-up fees', '/messages?to=Volunteer%20coordinators'],
  ['Anything else', 'The office', OFFICE],
];

function Help({ query }: { query: Record<string, string> }) {
  const [q, setQ] = useState(''), find = q.trim().toLowerCase();
  const groups = coop.help.map((g) => ({ ...g, items: g.items.filter((x) => !find || (g.title + ' ' + x.ask + ' ' + x.answer).toLowerCase().includes(find)) })).filter((g) => g.items.length);
  return (
    <Shell active="help" title="Help" sub="Quick answers, and who to ask when you need a person.">
      <div className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[2_1_480px] flex-col gap-6 max-sm:flex-[1_1_100%]">
          <label className="block text-sm font-medium">Search help<input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try fees, charter or swap" className={FIELD} /></label>
          <p role="status" className="sr-only">{find ? groups.reduce((n, g) => n + g.items.length, 0) + ' answers' : ''}</p>
          {groups.map((g) => (
            <Card key={g.title} className="pt-6 pb-2 max-sm:pb-1">
              <h2 className="mt-0 mb-3.5 text-[18px] font-medium">{g.title}</h2>
              {g.items.map((x) => (
                <details key={x.id} id={x.id} open={query.q === x.id || (!!find && groups.length === 1) || undefined} className="help-item border-0 border-t border-solid border-[#eef0f3]">
                  <summary className="flex min-h-13 cursor-pointer items-center justify-between gap-4 py-1 text-[15px] font-medium">{x.ask}<Icon d={ICONS.down} size={18} className="turn flex-none text-ink-muted" /></summary>
                  <p className="mt-0 mb-1 max-w-[60ch] text-[15px] leading-relaxed text-ink-muted">{x.answer}</p>
                  <DcLink href={x.see[1]} className="mb-3 inline-flex min-h-9 items-center text-sm font-semibold text-brand-ink no-underline">{x.see[0]}</DcLink>
                </details>
              ))}
            </Card>
          ))}
          {!groups.length && <Card><p className="m-0 text-[15px]">No answers for “{q.trim()}” yet. Message the office and they’ll help.</p><ButtonLink href={OFFICE} className="mt-4">Message the office</ButtonLink></Card>}
        </div>
        <Card className="flex-[1_1_280px] pt-6 pb-4">
          <h2 className="mt-0 mb-3.5 text-[18px] font-medium">Ask a person</h2>
          {ASK.map(([label, note, href]) => (
            <DcLink key={label} href={href} className="flex min-h-15 items-center gap-3 border-0 border-t border-solid border-[#eef0f3] py-2 text-ink no-underline">
              <span className="min-w-0 flex-1"><span className="block text-[15px] font-medium">{label}</span><span className="mt-0.5 block text-[13px] text-ink-muted">{note}</span></span>
              <Icon d={ICONS.right} size={16} strokeWidth={2} className="flex-none text-ink-subtle" />
            </DcLink>
          ))}
          <DcLink href="/resources/handbook" className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-brand-ink no-underline">Read the family handbook</DcLink>
        </Card>
      </div>
    </Shell>
  );
}
export default withQuery(Help);
