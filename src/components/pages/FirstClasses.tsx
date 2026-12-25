'use client';
// Screens that have nothing to show a new family until spring classes begin: Classes and the charter packet.
import DcLink from '@/components/DcLink';
import { useShared } from '@/components/Saved';
import { ButtonLink, Card } from '@/components/ui';
import { heldBack } from '@/lib/approval';
import { dateById, dayText } from '@/lib/co-op-dates';
import { pickedClasses, regIsOpen, regOf } from '@/lib/spring-catalog';
import { OFFICE } from '@/lib/routes';
import { DAYS, kidsOf, periodTime } from '@/lib/timetable';
import Shell from './Shell';

function RegisterCard({ title, text }: { title: string; text: string }) {
  const d = useShared(), held = heldBack(d), open = regIsOpen(d) && !held;
  return (
  <Card className="max-w-[560px]">
    <h2 className="m-0 text-[22px] font-medium">{title}</h2>
    <p className="mt-2 mb-6 text-[15px] text-ink-muted">{text}{held && ' Registration opens once the office approves your family.'}</p>
    <ButtonLink href={open ? '/registration' : OFFICE} variant="primary">{open ? 'Choose spring classes' : 'Message the office'}</ButtonLink>
  </Card>
  );
}

export default function FirstClasses() {
  const d = useShared(), done = regOf(d).done, start = dateById(d, 'spring');
  return (
    <Shell active="classes" title="Classes" sub={done && start ? 'Class pages open on ' + dayText(start.date) + ', with updates, photos and assignments.' : undefined}>
      {!done ? <RegisterCard title="No classes yet" text="Once you register, each class gets a page with updates, photos and the teacher’s contact." /> : (
        <div className="flex flex-col gap-6">
          {kidsOf(d).map((k) => {
            const mine = pickedClasses(d, k.name);
            return (
              <Card key={k.name}>
                <h2 className="mt-0 mb-3 flex items-center gap-3 text-[18px] font-medium"><span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-full text-[13px] font-bold text-white" style={{ background: k.dot }}>{k.ini}</span>{k.name}</h2>
                {mine.map((c) => (
                  <div key={c.id} className="flex flex-wrap items-center justify-between gap-x-4 border-0 border-t border-solid border-line py-3.5">
                    <span className="min-w-0"><span className="block text-base font-medium">{c.name}</span><span className="mt-0.5 block text-sm text-ink-muted">{DAYS[c.day]} · {periodTime(c.periods)} · {c.teacher}</span></span>
                    <DcLink href={'/messages?to=' + encodeURIComponent(c.teacher)} aria-label={'Message ' + c.teacher + ' about ' + c.name} className="inline-flex min-h-11 items-center text-sm font-semibold text-brand-ink no-underline">Message</DcLink>
                  </div>
                ))}
                {!mine.length && <p className="m-0 text-[15px] text-ink-muted">{k.name} isn’t in any spring classes.</p>}
              </Card>
            );
          })}
        </div>
      )}
    </Shell>
  );
}

export function FirstCharterPacket() {
  const d = useShared(), done = regOf(d).done, start = dateById(d, 'spring');
  return (
    <Shell active="resources" title="Charter packet" sub="Attendance, updates and work samples for your charter teacher, in one PDF.">
      {done ? (
        <Card className="max-w-[560px]">
          <h2 className="m-0 text-[22px] font-medium">Your packet starts with your first class</h2>
          <p className="mt-2 mb-6 text-[15px] text-ink-muted">Teachers add to it each week{start ? ' from ' + dayText(start.date) : ''}. You don’t need to do anything now.</p>
          <ButtonLink href="/account">Add your charter teacher</ButtonLink>
        </Card>
      ) : <RegisterCard title="Nothing to send yet" text="Once classes start, everything your charter teacher needs is gathered here for you." />}
    </Shell>
  );
}
