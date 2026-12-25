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

const PICK_LABEL = 'block min-w-0 text-sm text-ink-muted max-sm:flex max-sm:items-center max-sm:gap-3';
const PICK = 'mt-1 block min-h-12 w-full min-w-0 max-sm:mt-0 cursor-pointer rounded-xl border bg-panel px-2.5 font-sans text-sm text-ink';

export default function Lunch() {
  const d = useShared(), kids = kidsOf(d), [editing, setEditing] = useState(false);
  // The last button that filled in several days, so it can be taken back.
  const [filled, setFilled] = useState<{ text: string; before: [string, Pick][] } | null>(null);
  const ordered = d.lunch ?? {}, hasOrder = kids.some((k) => meals(ordered[k.name]));
  // Choices are kept as they're made, so leaving the page doesn't lose them. The order page shows only what was ordered.
  const viewing = hasOrder && !editing, of = (name: string): Pick => (viewing ? undefined : d.lunchDraft?.[name]) ?? ordered[name] ?? {};
  const put = (name: string, pick: Pick) => share((now: Shared) => ({ lunchDraft: { ...now.lunchDraft, [name]: pick } }));
  const set = (name: string, pick: Pick) => { setFilled(null); put(name, pick); };
  const fill = (name: string, pick: Pick, text: string) => { setFilled({ text, before: [[name, of(name)]] }); put(name, pick); };
  const total = kids.reduce((a, k) => a + lunchTotal(of(k.name)), 0), n = kids.reduce((a, k) => a + meals(of(k.name)), 0);
  const changed = kids.some((k) => !same(of(k.name), ordered[k.name]));
  const [first, ...rest] = kids;
  const usualOf = (name: string) => (d.isNew ? undefined : coop.family.students.find((x) => x.name === name)?.usualLunch) as Pick | undefined;
  const say = (pick: Pick) => DAYS.flatMap((day, i) => (pick[i] == null ? [] : day.slice(0, 3) + ' ' + MENU[pick[i]!][0].toLowerCase())).join(', ');
  // Days a child already has a meal for are left as they are.
  const withFirst = (name: string): Pick => Object.fromEntries(DAYS.map((_, i) => [i, of(name)[i] ?? of(first.name)[i] ?? null]));
  const quick = [
    ...kids.filter((k) => meals(usualOf(k.name)) && !meals(of(k.name))).map((k) => ({ label: k.name + '’s usual: ' + say(usualOf(k.name)!), go: () => fill(k.name, usualOf(k.name)!, k.name + '’s usual is added.') })),
    ...rest.filter((k) => !same(withFirst(k.name), of(k.name))).map((k) => ({ label: meals(of(k.name)) ? 'Fill ' + k.name + '’s empty days like ' + first.name + '’s' : 'Same for ' + k.name + ' as ' + first.name, go: () => fill(k.name, withFirst(k.name), k.name + ' has the same lunches as ' + first.name + (meals(of(k.name)) ? ' on the days that were empty.' : '.')) })),
  ];
  const everyDay = (name: string) => { const all = DAYS.map((_, i) => of(name)[i] ?? null); return all.every((x) => x === all[0]) ? all[0] : null; };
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

  if (viewing) return (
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
          <div role="status">{filled && <p className="mt-0 mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl bg-success-soft px-4 py-2.5 text-[15px] text-[#14532d]"><span className="flex-[1_1_200px]">{filled.text}</span><Button onClick={() => { filled.before.forEach(([name, pick]) => put(name, pick)); setFilled(null); }}>Undo</Button></p>}</div>
          <div role="group" aria-label="Same meal every day" className="-mx-4 mb-2 grid items-center gap-x-4 gap-y-3 rounded-xl bg-surface px-4 py-3.5 sm:grid-cols-[92px_minmax(0,1fr)]">
            <p className="m-0 text-base font-semibold">Every day</p>
            <div className="grid gap-3 max-sm:gap-2 sm:grid-cols-[repeat(auto-fit,minmax(150px,1fr))]">
              {kids.map((k) => (
                <label key={k.name} className={PICK_LABEL}><span className="max-sm:w-14 max-sm:flex-none">{k.name}</span>
                  <select value={everyDay(k.name) ?? ''} onChange={(e) => { const at = e.target.value === 'none' ? null : +e.target.value; fill(k.name, Object.fromEntries(DAYS.map((_, i) => [i, at])), at == null ? k.name + ' has no lunches this week.' : k.name + ' has ' + MENU[at][0].toLowerCase() + ' every day.'); }} className={PICK + ' border-line-strong'}>
                    <option value="" disabled>Same meal all week</option>
                    {meals(of(k.name)) > 0 && <option value="none">No lunches</option>}
                    {MENU.map(([name], at) => <option key={name} value={at}>{name}</option>)}
                  </select>
                </label>
              ))}
            </div>
          </div>
          {DAYS.map((day, i) => (
            <div key={day} role="group" aria-label={day} className={'grid items-center gap-x-4 gap-y-3 py-4 sm:grid-cols-[92px_minmax(0,1fr)] ' + (i ? 'border-0 border-t border-solid border-[#eef0f3]' : '')}>
              <p className="m-0"><span className="text-base font-semibold">{day}</span><span className="text-sm text-ink-muted sm:block max-sm:before:content-['_']"> {shortDay(addDays(coop.lunch.week, i))}</span></p>
              <div className="grid gap-3 max-sm:gap-2 sm:grid-cols-[repeat(auto-fit,minmax(150px,1fr))]">
                {kids.map((k) => (
                  <label key={k.name} className={PICK_LABEL}><span className="max-sm:w-14 max-sm:flex-none">{k.name}</span>
                    <select value={of(k.name)[i] ?? ''} onChange={(e) => set(k.name, { ...of(k.name), [i]: e.target.value === '' ? null : +e.target.value })}
                      className={PICK + ' ' + (of(k.name)[i] == null ? 'border-line-strong' : 'border-brand font-medium')}>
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
