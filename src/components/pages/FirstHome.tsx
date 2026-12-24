'use client';
// Home for a family that just joined: what to do before the first day, then what the first day looks like.
import DcLink from '@/components/DcLink';
import { useShared } from '@/components/Saved';
import PhoneTabs from '@/components/shell/PhoneTabs';
import Sidebar from '@/components/shell/Sidebar';
import TopBar from '@/components/boards/TopBar';
import { ButtonLink, Card, Icon, ICONS } from '@/components/ui';
import { TODAY, coopDates, dateById, dayText, shortDay, weekday } from '@/lib/co-op-dates';
import { docHref } from '@/lib/documents';
import { bill, money } from '@/lib/family-bill';
import { heldBack } from '@/lib/approval';
import { inDemo } from '@/lib/demo';
import { firstDays, firstSteps, type Step } from '@/lib/new-family';
import { kidsOf } from '@/lib/timetable';
import { initials, listNames, parentNames } from '@/lib/who';

const H2 = 'm-0 text-[18px] font-medium';
const LINK = 'inline-flex min-h-11 items-center text-sm font-semibold text-brand-ink no-underline';

function StepRow({ step, next }: { step: Step; next: boolean }) {
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 border-0 border-t border-solid border-line py-4">
      <span aria-hidden="true" className={'box-border flex h-8 w-8 flex-none items-center justify-center rounded-full ' + (step.done ? 'bg-success-soft text-success' : step.wait ? 'bg-hover text-ink-muted' : 'border-2 border-solid border-line-strong')}>
        {step.done ? <Icon d={ICONS.tick} size={16} strokeWidth={2.6} /> : step.wait ? <Icon d={ICONS.clock} size={16} strokeWidth={2} /> : null}
      </span>
      <span className={'min-w-0 ' + (step.done ? 'flex-1' : 'flex-[1_1_200px]')}>
        <span className="block text-base font-medium">{step.title}{step.optional && <span className="font-normal text-ink-muted"> (optional)</span>}{step.done && <span className="sr-only">, done</span>}</span>
        <span className="mt-0.5 block text-sm text-ink-muted">{step.sub}</span>
      </span>
      {!step.href ? null : step.done
        ? <DcLink href={step.href} className={LINK + ' flex-none'}>{step.cta}</DcLink>
        : <ButtonLink href={step.href} variant={next ? 'primary' : 'secondary'} className="max-sm:ml-12">{step.cta}</ButtonLink>}
    </li>
  );
}

export default function FirstHome({ phone = false }: { phone?: boolean }) {
  const d = useShared(), kids = kidsOf(d), names = listNames(kids.map((k) => k.name));
  const steps = firstSteps(d, phone), needed = steps.filter((s) => !s.optional), count = needed.filter((s) => s.done).length, ready = count === needed.length;
  const next = needed.find((s) => !s.done && !s.wait)?.id, held = heldBack(d), first = firstDays(d), due = bill(d).due;
  const start = first.map((f) => f.date).sort()[0] ?? dateById(d, 'spring')?.date;
  const coming = coopDates(d).filter((x) => x.type === 'event' && x.date > TODAY && x.id !== 'spring').slice(0, 3);
  const when = start ? weekday(start) + ', ' + shortDay(start) : '';

  // Once everything is done, the first day matters more than the list, so it moves to the top.
  const firstDay = (
    <Card className="max-sm:p-5">
      <h2 className={H2}>The first day</h2>
      <p className="mt-3 mb-0 text-[22px] font-medium tracking-[-0.01em]">{when}</p>
      {first.length ? first.map((f) => (
        <div key={f.kid} className="mt-4 border-0 border-t border-solid border-line pt-4">
          <p className="m-0 text-[15px] font-medium">{f.kid} starts at {f.arrive}{f.date !== start && ' on ' + dayText(f.date)}</p>
          <p className="mt-1 mb-0 text-sm text-ink-muted">{listNames(f.classes.map((c) => c.name))}</p>
        </div>
      )) : <p className="mt-2 mb-0 text-sm text-ink-muted">Class times show here once you register.</p>}
      <p className="mt-4 mb-2 border-0 border-t border-solid border-line pt-4 text-sm text-ink-muted">Drop-off opens at 8:30 AM. Pick up lanyards at the front desk.</p>
      <div className="flex flex-wrap gap-x-5"><DcLink href={docHref('campus-map')} className={LINK}>Campus map</DcLink><DcLink href="/resources/handbook" className={LINK}>Handbook</DcLink></div>
    </Card>
  );
  const body = (
    <>
      <h1 className="m-0 text-[28px] font-medium tracking-[-0.02em] sm:text-[32px]">{ready ? 'You’re ready' : 'Welcome'}, {parentNames(d)[0]}</h1>
      <p className="mt-2 mb-0 text-base text-ink-muted">{ready ? `Everything is set for ${names}.` : held === 'waiting' ? `Your details are with the office. Here’s what you can do for ${names} meanwhile.` : `Here’s how to get ${names} ready for spring.`}</p>
      <div className="mt-8 flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[2_1_480px] flex-col gap-6 max-sm:flex-[1_1_100%]">
          {ready && firstDay}
          <Card className="max-sm:p-5">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className={H2}>Before the first day</h2>
              <span className="flex-none text-sm text-ink-muted">{count} of {needed.length} done</span>
            </div>
            <div aria-hidden="true" className="mt-4 mb-5 h-2 overflow-hidden rounded-full bg-hover"><div className="h-full rounded-full bg-brand" style={{ width: (count / needed.length) * 100 + '%' }} /></div>
            <ol className="m-0 list-none p-0 [&>li:last-child]:pb-0">{steps.map((s) => <StepRow key={s.id} step={s} next={s.id === next} />)}</ol>
          </Card>
          {held && !inDemo && <p className="m-0 text-sm text-ink-muted">Trying the prototype? You can play the office too: <DcLink href="/admin?view=families" className="font-semibold text-brand-ink">approve this family in Admin</DcLink>.</p>}
          {due > 0 && (
            <Card className="flex flex-wrap items-center gap-4 max-sm:p-5">
              <div className="min-w-0 flex-[1_1_200px]"><h2 className={H2}>{money(due)} due Jan 15</h2><p className="mt-1 mb-0 text-sm text-ink-muted">For what you’ve added since you joined</p></div>
              <ButtonLink href={phone ? '/m/pay' : '/payments'}>See and pay</ButtonLink>
            </Card>
          )}
        </div>
        <div className="flex min-w-0 flex-[1_1_280px] flex-col gap-6 max-sm:flex-[1_1_100%]">
          {!ready && firstDay}
          <Card className="max-sm:p-5">
            <h2 className={H2}>Meet other families</h2>
            {coming.map((x) => (
              <DcLink key={x.id} href={'/events?event=' + x.id} className="mt-4 block text-ink no-underline">
                <span className="block text-[15px] font-medium">{x.title}</span>
                <span className="mt-0.5 block text-sm text-ink-muted">{[dayText(x.date), x.time].filter(Boolean).join(' · ')}</span>
              </DcLink>
            ))}
            <DcLink href="/events" className={LINK + ' mt-2'}>All events</DcLink>
          </Card>
          <Card className="max-sm:p-5">
            <h2 className={H2}>Questions?</h2>
            <p className="mt-2 mb-4 text-sm text-ink-muted">The office helps new families every day.</p>
            <ButtonLink href="/messages">Message the office</ButtonLink>
          </Card>
        </div>
      </div>
    </>
  );

  if (phone) return (
    <div className="flex min-h-screen flex-col bg-surface text-ink sm:min-h-[844px]">
      <header className="flex h-16 items-center justify-between border-0 border-b border-solid border-line bg-panel px-5">
        <span className="flex items-center gap-2.5 text-[15px] font-bold"><span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-xs text-white">CG</span>Cedar Grove Co-op</span>
        <DcLink href="/m/more" aria-label={initials(d) + ', your account'} className="flex h-10 w-10 items-center justify-center rounded-full bg-hover text-sm font-semibold text-ink no-underline">{initials(d)}</DcLink>
      </header>
      <div className="px-5 pt-6 pb-8 [&_h1]:text-[28px]">{body}</div>
      <PhoneTabs active="home" />
    </div>
  );
  return (
    <div className="flex min-h-screen flex-wrap items-stretch bg-surface">
      <Sidebar active="home" />
      <div className="min-w-0 flex-[999_1_640px]">
        <TopBar />
        <main className="mx-auto max-w-[1040px] text-ink" style={{ padding: '40px 40px 64px' }}>{body}</main>
      </div>
    </div>
  );
}
