'use client';
// The check-in screen for an iPad at the coordinator desk. Parents tap their name when they arrive and again when they
// leave. It shows first names and an initial only, and a coordinator's PIN is needed to leave it.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useShared } from '@/components/Saved';
import { Button, Icon, ICONS } from '@/components/ui';
import { useNow } from '@/components/useNow';
import { TODAY, longDay } from '@/lib/co-op-dates';
import { coop } from '@/lib/data';
import { familiesOf } from '@/lib/families';
import { checkIn, checkOut, clockText, firstName, hoursText, pinOf, shortName, timeNow, todayList, undoMark, type Helper, type TodayShift } from '@/lib/helping';
import type { Shared } from '@/lib/shared';
import { loadStore, share } from '@/lib/store';

type Step = { at: 'list' } | { at: 'in' | 'out' | 'leaving'; id: string } | { at: 'find' } | { at: 'pick'; helper: Helper } | { at: 'exit' };
/** How long a thank-you stays up before the next person's turn. */
const BACK_AFTER = 10000;
/** A half-finished screen goes back to the list too, so nobody's name is left up. */
const IDLE_AFTER = 60000;
const BIG = 'min-h-16 px-8 text-lg!';
const LINE = 'flex w-full min-h-20 cursor-pointer items-center gap-4 rounded-card border border-solid border-line bg-panel px-5 py-4 text-left font-sans text-ink shadow-card active:bg-hover';

export default function CheckIn() {
  const d = useShared(), now = useNow(), router = useRouter();
  const [step, setStep] = useState<Step>({ at: 'list' });
  const list = todayList(d, now), shift = 'id' in step ? list.find((x) => x.id === step.id) : undefined;
  useEffect(() => { loadStore(); }, []);
  useEffect(() => {
    if (step.at === 'list') return;
    const wait = step.at === 'in' || step.at === 'out' ? BACK_AFTER : IDLE_AFTER, home = () => setStep({ at: 'list' });
    let timer = setTimeout(home, wait);
    const again = () => { clearTimeout(timer); timer = setTimeout(home, wait); };
    window.addEventListener('pointerdown', again);
    window.addEventListener('keydown', again);
    return () => { clearTimeout(timer); window.removeEventListener('pointerdown', again); window.removeEventListener('keydown', again); };
  }, [step]);
  const back = () => setStep({ at: 'list' });
  const arrive = (id: string, helper?: Helper) => { share((s: Shared) => checkIn(s, id, timeNow(), helper)); setStep({ at: 'in', id }); };
  const leave = (id: string) => { share((s: Shared) => checkOut(s, id, timeNow())); setStep({ at: 'out', id }); };
  const undo = (id: string) => { share((s: Shared) => undoMark(s, id)); back(); };

  return (
    <div className="flex min-h-dvh flex-col bg-surface text-ink">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-2 border-0 border-b border-solid border-line bg-panel px-8 py-4 max-sm:px-4">
        <span aria-hidden="true" className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-ink text-base font-bold text-white">CG</span>
        <span className="min-w-0 flex-1"><span className="block text-lg font-semibold">Volunteer check-in</span><span className="block text-[15px] text-ink-muted">{longDay(TODAY)}</span></span>
        <span className="text-2xl font-medium tabular-nums">{clockText(now)}</span>
        {step.at === 'list' && <Button variant="ghost" onClick={() => setStep({ at: 'exit' })}>Exit</Button>}
      </header>
      <main className="mx-auto box-border w-full max-w-[1040px] flex-1" style={{ padding: '36px 32px 64px' }}>
        {step.at === 'list' && <List list={list} tap={(x) => (x.status === 'here' ? setStep({ at: 'leaving', id: x.id }) : arrive(x.id))} find={() => setStep({ at: 'find' })} />}
        {step.at === 'find' && <Find back={back} pick={(helper) => setStep({ at: 'pick', helper })} />}
        {step.at === 'pick' && <Pick list={list} helper={step.helper} back={back} pick={(id) => arrive(id, step.helper)} />}
        {step.at === 'exit' && <Exit back={back} pin={pinOf(d)} leave={() => router.push('/admin?view=shifts')} />}
        {shift?.who && step.at === 'in' && (
          <Message key="in" good title={'You’re checked in, ' + firstName(shift.who)} actions={<><Button variant="primary" className={BIG} onClick={back}>Done</Button><Button className={BIG} onClick={() => undo(shift.id)}>That wasn’t me</Button></>}>
            <p className="m-0 font-medium text-ink">{shift.role} · {shift.time}</p>
            <p className="mt-2 mb-0">{shift.lateBy ? 'Your shift started at ' + clockText(shift.start) + '. The coordinator can see you arrived at ' + clockText(shift.in!) + '.' : 'Tap your name again when you leave, so your hours count.'}</p>
          </Message>
        )}
        {shift?.who && step.at === 'leaving' && (
          <Message key="leaving" title={'Leaving, ' + firstName(shift.who) + '?'} actions={<><Button variant="primary" className={BIG} onClick={() => leave(shift.id)}>Check out</Button><Button className={BIG} onClick={back}>Not yet</Button></>}>
            <p className="m-0 font-medium text-ink">{shift.role} · {shift.time}</p>
            <p className="mt-2 mb-0">You checked in at {clockText(shift.in!)}.{now < shift.end ? ' Your shift runs until ' + clockText(shift.end) + '.' : ''}</p>
          </Message>
        )}
        {shift?.who && step.at === 'out' && (
          <Message key="out" good title={'Thank you, ' + firstName(shift.who)} actions={<><Button variant="primary" className={BIG} onClick={back}>Done</Button><Button className={BIG} onClick={() => undo(shift.id)}>Undo</Button></>}>
            <p className="m-0">{hoursText(shift.hrs)} for {shift.role} added to your family’s total.</p>
          </Message>
        )}
      </main>
    </div>
  );
}

/** The heading gets the focus when a screen opens, so VoiceOver reads it. */
function Heading({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => { ref.current?.focus(); window.scrollTo(0, 0); }, []);
  return <h1 ref={ref} tabIndex={-1} className={'m-0 text-[34px] leading-tight font-medium tracking-[-0.02em] outline-none ' + className}>{children}</h1>;
}

function Message({ title, good, actions, children }: { title: string; good?: boolean; actions: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-[640px] flex-col items-center pt-[8vh] text-center">
      {good && <span className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-success-soft text-success"><Icon d={ICONS.tick} size={40} strokeWidth={2.4} /></span>}
      <Heading>{title}</Heading>
      <div className="mt-4 text-xl leading-normal text-ink-muted">{children}</div>
      <div className="mt-10 flex flex-wrap justify-center gap-4">{actions}</div>
    </div>
  );
}

function Person({ x, tap }: { x: TodayShift; tap: () => void }) {
  const here = x.status === 'here';
  return (
    <button type="button" className={LINE} onClick={tap}>
      <span className="min-w-0 flex-1">
        <span className="block text-[22px] font-semibold">{shortName(x.who!)}</span>
        <span className="mt-0.5 block text-base text-ink-muted">{x.role}</span>
        <span className="block text-base text-ink-muted">{x.time}</span>
      </span>
      <span className={'flex-none rounded-full px-5 py-3 text-base font-semibold ' + (here ? 'border border-solid border-line-strong bg-panel text-ink' : 'bg-brand text-white')}>{here ? 'Check out' : 'Check in'}</span>
    </button>
  );
}

function List({ list, tap, find }: { list: TodayShift[]; tap: (x: TodayShift) => void; find: () => void }) {
  const byStart = (a: TodayShift, b: TodayShift) => a.start.localeCompare(b.start) || a.who!.localeCompare(b.who!);
  const coming = list.filter((x) => ['due', 'late', 'missed'].includes(x.status)).sort(byStart), here = list.filter((x) => x.status === 'here').sort(byStart), done = list.filter((x) => x.status === 'done').length;
  const group = (title: string, people: TodayShift[]) => people.length > 0 && (
    <section aria-label={title} className="mt-9">
      <h2 className="m-0 text-lg font-medium">{title}</h2>
      <div className="mt-3 grid grid-cols-2 gap-4 max-[699px]:grid-cols-1">{people.map((x) => <Person key={x.id} x={x} tap={() => tap(x)} />)}</div>
    </section>
  );
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="m-0 text-[34px] leading-tight font-medium tracking-[-0.02em]">Tap your name</h1>
        <Button className="min-h-14 px-6 text-base!" onClick={find}>I’m not on the list</Button>
      </div>
      {group('Arriving', coming)}
      {group('Here now', here)}
      {!coming.length && !here.length && <p className="mt-9 text-xl text-ink-muted">Nobody else is expected today.</p>}
      {done > 0 && <p className="mt-9 mb-0 text-base text-ink-muted">{done} {done === 1 ? 'person has' : 'people have'} finished for today.</p>}
    </>
  );
}

function Find({ back, pick }: { back: () => void; pick: (h: Helper) => void }) {
  const d = useShared(), [q, setQ] = useState(''), find = q.trim().toLowerCase();
  // Two letters first, so the screen never lists every family.
  const people = find.length < 2 ? [] : familiesOf(d).flatMap((f) => f.parents.map((p) => ({ who: p.name, family: f.id }))).filter((p) => p.who.toLowerCase().split(/\s+/).some((w) => w.startsWith(find)) || p.who.toLowerCase().startsWith(find)).slice(0, 8);
  return (
    <div className="mx-auto max-w-[640px]">
      <Heading>What’s your name?</Heading>
      <input autoFocus aria-label="Your first or last name" placeholder="First or last name" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" autoCorrect="off" spellCheck={false} className="mt-6 box-border block min-h-16 w-full rounded-card border border-solid border-line-strong bg-panel px-5 font-sans text-xl text-ink" />
      <div className="mt-4 flex flex-col gap-3">
        {people.map((p) => <button key={p.family + p.who} type="button" className={LINE + ' text-[22px] font-semibold'} onClick={() => pick(p)}>{shortName(p.who)}<Icon d={ICONS.right} size={22} strokeWidth={2} className="ml-auto flex-none text-ink-subtle" /></button>)}
      </div>
      <p role="status" className="mt-4 mb-0 text-lg text-ink-muted">{find.length >= 2 && !people.length ? 'No parent by that name. Ask the coordinator to add you.' : ''}</p>
      <Button className={BIG + ' mt-6'} onClick={back}>Back</Button>
    </div>
  );
}

function Pick({ list, helper, back, pick }: { list: TodayShift[]; helper: Helper; back: () => void; pick: (id: string) => void }) {
  const row = (x: TodayShift) => (
    <button key={x.id} type="button" className={LINE} onClick={() => pick(x.id)}>
      <span className="min-w-0 flex-1"><span className="block text-xl font-semibold">{x.role}</span><span className="mt-0.5 block text-base text-ink-muted">{x.time}{x.who ? ' · for ' + shortName(x.who) : ''}</span></span>
      <span className="flex-none rounded-full bg-brand px-5 py-3 text-base font-semibold text-white">Check in</span>
    </button>
  );
  const mine = list.filter((x) => x.who && x.family === helper.family && x.who === helper.who && ['due', 'late'].includes(x.status));
  const open = list.filter((x) => x.status === 'open' && x.end > timeNow()), cover = list.filter((x) => ['due', 'late'].includes(x.status) && !mine.includes(x));
  const group = (title: string, items: TodayShift[]) => items.length > 0 && <section aria-label={title} className="mt-8"><h2 className="m-0 mb-3 text-lg font-medium">{title}</h2><div className="flex flex-col gap-3">{items.map(row)}</div></section>;
  return (
    <div className="mx-auto max-w-[640px]">
      <Heading>Hi {firstName(helper.who)}, which shift?</Heading>
      {group('Your shift', mine)}
      {group('Needs someone', open)}
      {group('Covering for another parent', cover)}
      {!mine.length && !open.length && !cover.length && <p className="mt-6 text-xl text-ink-muted">Every shift today has someone. Ask the coordinator where to help.</p>}
      <Button className={BIG + ' mt-8'} onClick={back}>Back</Button>
    </div>
  );
}

function Exit({ pin, back, leave }: { pin: string; back: () => void; leave: () => void }) {
  const [typed, setTyped] = useState(''), [wrong, setWrong] = useState(false);
  const press = (n: string) => {
    const next = (typed + n).slice(0, 4);
    setWrong(false);
    if (next.length < 4) return setTyped(next);
    if (next === pin) return leave();
    setTyped('');
    setWrong(true);
  };
  const key = (label: string, onClick: () => void, name?: string) => <button key={label} type="button" aria-label={name} onClick={onClick} className="flex h-20 cursor-pointer items-center justify-center rounded-card border border-solid border-line bg-panel font-sans text-[28px] font-medium text-ink active:bg-hover">{label}</button>;
  return (
    <div className="mx-auto max-w-[340px] text-center" onKeyDown={(e) => { if (/^\d$/.test(e.key)) press(e.key); if (e.key === 'Backspace') setTyped(typed.slice(0, -1)); }}>
      <Heading>Coordinator PIN</Heading>
      <p className="mt-3 mb-0 text-base text-ink-muted">{pin === coop.checkInPin ? 'Sample PIN: ' + pin : 'Set by the office under Shift coverage.'}</p>
      <p role="status" aria-label={typed.length + ' of 4 digits'} className="my-6 flex justify-center gap-4">{[0, 1, 2, 3].map((i) => <span key={i} className={'h-4 w-4 rounded-full border-2 border-solid border-ink ' + (i < typed.length ? 'bg-ink' : 'bg-transparent')} />)}</p>
      <p role="alert" className="m-0 mb-3 min-h-6 text-base font-medium text-[#a8322a]">{wrong ? 'That PIN isn’t right. Try again.' : ''}</p>
      <div className="grid grid-cols-3 gap-3">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((n) => key(n, () => press(n)))}
        <span />{key('0', () => press('0'))}{key('⌫', () => setTyped(typed.slice(0, -1)), 'Delete')}
      </div>
      <Button className={BIG + ' mt-6 w-full'} onClick={back}>Back to check-in</Button>
    </div>
  );
}
