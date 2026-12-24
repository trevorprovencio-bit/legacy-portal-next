'use client';
// Order lunch for every student at once: one row a day, one choice per child, one total.
import { useState } from 'react';
import DcLink from '@/components/DcLink';
import { useShared } from '@/components/Saved';
import { Button, ButtonLink, Card } from '@/components/ui';
import { addDays, shortDay } from '@/lib/co-op-dates';
import { coop } from '@/lib/data';
import { LUNCH_WEEK, MENU, lunchTotal, money } from '@/lib/family-bill';
import type { Shared } from '@/lib/shared';
import { share } from '@/lib/store';
import { DAYS, kidsOf } from '@/lib/timetable';
import Shell from './Shell';

type Pick = Record<string, number | null>;
const meals = (pick?: Pick) => Object.values(pick ?? {}).filter((x) => x != null).length;
const count = (n: number) => n + (n === 1 ? ' lunch' : ' lunches');
const same = (a?: Pick, b?: Pick) => DAYS.every((_, i) => (a?.[i] ?? null) === (b?.[i] ?? null));

export default function Lunch() {
  const d = useShared(), kids = kidsOf(d), [editing, setEditing] = useState(false);
  const ordered = d.lunch ?? {}, hasOrder = kids.some((k) => meals(ordered[k.name]));
  // Choices are kept as they're made, so leaving the page doesn't lose them.
  const of = (name: string): Pick => d.lunchDraft?.[name] ?? ordered[name] ?? {};
  const set = (name: string, pick: Pick) => share((now: Shared) => ({ lunchDraft: { ...now.lunchDraft, [name]: pick } }));
  const total = kids.reduce((a, k) => a + lunchTotal(of(k.name)), 0), n = kids.reduce((a, k) => a + meals(of(k.name)), 0);
  const changed = kids.some((k) => !same(of(k.name), ordered[k.name]));
  const [first, ...rest] = kids;
  const usualOf = (name: string) => (d.isNew ? undefined : coop.family.students.find((x) => x.name === name)?.usualLunch) as Pick | undefined;
  const quick = [
    ...kids.filter((k) => meals(usualOf(k.name)) && !meals(of(k.name))).map((k) => ({ label: 'Add ' + k.name + '’s usual', go: () => set(k.name, usualOf(k.name)!) })),
    ...rest.filter((k) => meals(of(first.name)) && !same(of(first.name), of(k.name))).map((k) => ({ label: 'Same for ' + k.name + ' as ' + first.name, go: () => set(k.name, of(first.name)) })),
  ];
  const place = () => {
    share((now: Shared) => ({ lunch: Object.fromEntries(kids.map((k) => [k.name, of(k.name)] as const).filter(([, pick]) => meals(pick))), lunchDraft: now.lunchDraft && undefined }));
    setEditing(false);
    window.scrollTo(0, 0);
  };
  const list = (k: { name: string }) => DAYS.map((day, i) => { const at = of(k.name)[i]; return at == null ? null : <li key={day} className="flex justify-between gap-4 py-1 text-[15px] text-ink-muted"><span>{day.slice(0, 3)} · {MENU[at][0]}</span><span>{money(MENU[at][1])}</span></li>; });
  const summary = kids.filter((k) => meals(of(k.name))).map((k) => (
    <div key={k.name} className="mt-4">
      <p className="m-0 flex justify-between gap-4 text-[15px] font-semibold"><span>{k.name}</span><span>{money(lunchTotal(of(k.name)))}</span></p>
      <ul className="m-0 mt-1 list-none p-0">{list(k)}</ul>
    </div>
  ));

  if (hasOrder && !editing) return (
    <Shell active="resources" title="Lunch is ordered" sub={count(n) + ' for the week of ' + LUNCH_WEEK + ' · ' + money(total) + ' added to your balance'}>
      <Card className="max-w-[560px] box-border">
        <div className="-mt-4">{summary}</div>
        <div className="mt-6 flex flex-wrap gap-2">
          <ButtonLink href="/" variant="primary">Back to Home</ButtonLink>
          <Button onClick={() => setEditing(true)}>Change order</Button>
        </div>
      </Card>
    </Shell>
  );

  return (
    <Shell active="resources" title="Order lunch" sub={'Week of ' + LUNCH_WEEK + '. Orders close Friday at noon.'}>
      <div className="flex flex-wrap items-start gap-6">
        <Card className="box-border min-w-0 flex-[2_1_480px]">
          {quick.length > 0 && <div className="mb-5 flex flex-wrap gap-2">{quick.map((x) => <Button key={x.label} onClick={x.go}>{x.label}</Button>)}</div>}
          {DAYS.map((day, i) => (
            <div key={day} role="group" aria-label={day} className={'grid items-center gap-x-4 gap-y-3 py-4 sm:grid-cols-[92px_minmax(0,1fr)] ' + (i ? 'border-0 border-t border-solid border-[#eef0f3]' : 'pt-0')}>
              <p className="m-0"><span className="text-base font-semibold">{day}</span><span className="text-sm text-ink-muted sm:block max-sm:before:content-['_']"> {shortDay(addDays(coop.lunch.week, i))}</span></p>
              <div className="grid gap-3 max-sm:gap-2 sm:grid-cols-[repeat(auto-fit,minmax(150px,1fr))]">
                {kids.map((k) => (
                  <label key={k.name} className="block min-w-0 text-sm text-ink-muted max-sm:flex max-sm:items-center max-sm:gap-3"><span className="max-sm:w-14 max-sm:flex-none">{k.name}</span>
                    <select value={of(k.name)[i] ?? ''} onChange={(e) => set(k.name, { ...of(k.name), [i]: e.target.value === '' ? null : +e.target.value })}
                      className={'mt-1 block min-h-12 w-full min-w-0 max-sm:mt-0 cursor-pointer rounded-xl border bg-panel px-2.5 font-sans text-sm text-ink ' + (of(k.name)[i] == null ? 'border-line-strong' : 'border-brand font-medium')}>
                      <option value="">No lunch</option>
                      {MENU.map(([name, price], at) => <option key={name} value={at}>{name} · {money(price)}</option>)}
                    </select>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </Card>
        <aside aria-label="Your order" className="sticky top-[88px] min-w-0 flex-[1_1_280px]">
          <Card className="box-border">
            <h2 className="m-0 text-lg font-medium">Your order</h2>
            {n ? summary : <p className="mt-2 mb-0 text-[15px] text-ink-muted">Pick a meal for any day you want lunch.</p>}
            <p className="mt-4 mb-0 flex justify-between border-0 border-t border-solid border-line pt-4 text-[17px] font-semibold"><span>Total</span><span>{money(total)}</span></p>
            <div className="phone-bar mt-4">
              <span className="phone-bar-sum"><small>{count(n)}</small><b>{money(total)}</b></span>
              <Button variant="primary" size="lg" className="w-full" onClick={place} disabled={!changed}>{hasOrder ? (n ? 'Update order' : 'Cancel order') : 'Place order'}</Button>
            </div>
            <p className="mt-3 mb-0 text-sm text-ink-muted">Added to your balance. Allergies? <DcLink href="/account" className="font-medium text-brand-ink">Note them in Account</DcLink>.</p>
          </Card>
        </aside>
      </div>
    </Shell>
  );
}
