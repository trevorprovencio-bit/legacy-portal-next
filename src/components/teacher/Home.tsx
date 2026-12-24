'use client';
// Teacher home: today's classes, what still needs doing, the week and the newest updates.
import DcLink from '@/components/DcLink';
import { useShared } from '@/components/Saved';
import { Badge, ButtonLink, Card, Icon, ICONS } from '@/components/ui';
import { TODAY, dayText, shortDay, weekday } from '@/lib/co-op-dates';
import { money } from '@/lib/family-bill';
import type { Shared } from '@/lib/shared';
import { share } from '@/lib/store';
import { NEXT_PAYOUT, classesOf, count, marksOf, meetsToday, nextSession, payoutsOf, postsOf, rosterOf, teach, teacherNow, timeOf } from '@/lib/teaching';
import TeacherShell, { H2, ROW } from './TeacherShell';

const LINK = 'inline-flex min-h-11 items-center text-sm font-semibold text-[#3f51d6] no-underline';
const pick = (cls: string) => () => share((s: Shared) => teach(s, { cls }));

export default function Home() {
  const d = useShared(), teacher = teacherNow(d), classes = classesOf(teacher), pay = payoutsOf(d, teacher);
  const today = classes.filter((c) => meetsToday(d, c));
  const next = classes.map((c) => ({ c, date: nextSession(d, c) })).filter((x) => x.date).sort((a, b) => a.date!.localeCompare(b.date!))[0];
  const posts = classes.flatMap((c) => postsOf(d, c.name).map((p) => ({ c, p }))).sort((a, b) => b.p.date.localeCompare(a.p.date) || (b.p.at ?? 0) - (a.p.at ?? 0)).slice(0, 3);

  return (
    <TeacherShell active="home" title={'Hello, ' + teacher} sub={weekday(TODAY) + ', December ' + +TODAY.slice(8)}>
      <section aria-label="Today’s classes" className="flex flex-col gap-4">
        <h2 className={H2}>Today</h2>
        {today.map((c) => {
          const marks = marksOf(d, c, TODAY), students = rosterOf(d, c).length, away = marks ? count(marks, 'absent') : 0;
          return (
            <Card key={c.name} className="flex flex-wrap items-center gap-x-6 gap-y-5">
              <div className="min-w-0 flex-[1_1_260px]">
                <h3 className="m-0 text-xl font-medium">{c.name}</h3>
                <p className="mt-1.5 mb-0 text-[15px] text-ink-muted">{timeOf(c)} · {c.room} · {students} students</p>
                {marks && <p className="mt-2 mb-0 text-sm font-medium text-success"><Icon d={ICONS.tick} size={16} strokeWidth={2.4} className="ic-back" />Attendance taken · {away ? away + ' absent' : 'everyone came'}</p>}
              </div>
              <div className="flex flex-wrap gap-2">
                <span onClickCapture={pick(c.name)}><ButtonLink href="/teacher/attendance" variant={marks ? 'secondary' : 'primary'}>{marks ? 'Change attendance' : 'Take attendance'}</ButtonLink></span>
                <span onClickCapture={pick(c.name)}><ButtonLink href="/teacher/updates">Post an update</ButtonLink></span>
                <span onClickCapture={pick(c.name)}><ButtonLink href="/teacher/files">Add a file</ButtonLink></span>
              </div>
            </Card>
          );
        })}
        {!today.length && <Card><p className="m-0 text-[15px]">No classes today.{next && <span className="text-ink-muted"> Next up: {next.c.name}, {dayText(next.date!)}.</span>}</p></Card>}
      </section>

      <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] items-start gap-6 max-[899px]:grid-cols-1">
        <Card>
          <div className="mb-3.5 flex items-baseline justify-between gap-4"><h2 className={H2}>Your latest updates</h2><DcLink href="/teacher/updates" className={LINK}>See all</DcLink></div>
          {posts.map(({ c, p }) => (
            <div key={c.name + p.id} className="border-0 border-t border-solid border-[#eef0f3] py-3.5">
              <p className="m-0 text-[13px] text-ink-muted">{c.name} · {shortDay(p.date)}</p>
              <p className="mt-1 mb-0 text-[15px] font-semibold">{p.title}</p>
              <p className="mt-1 mb-0 line-clamp-2 text-[15px] leading-normal text-ink-muted">{p.body}</p>
            </div>
          ))}
          {!posts.length && <p className="m-0 text-[15px] text-ink-muted">Nothing posted yet.</p>}
        </Card>
        <div className="flex flex-col gap-6">
          <Card>
            <h2 className={H2}>Next payout</h2>
            <p className="mt-3 mb-0 text-[28px] font-medium tracking-[-0.02em]">{money(pay.next)}</p>
            <p className="mt-1 mb-0 text-sm text-ink-muted">{pay.connected ? 'Arrives ' + dayText(NEXT_PAYOUT) : 'Waiting until you set up payouts'}</p>
            <ButtonLink href="/teacher/payouts" variant={pay.connected ? 'secondary' : 'primary'} className="mt-5">{pay.connected ? 'See payouts' : 'Set up payouts'}</ButtonLink>
          </Card>
          <Card>
            <h2 className={H2 + ' mb-3.5'}>Your week</h2>
            {classes.map((c) => (
              <div key={c.name} className={ROW}>
                <span className="min-w-0 flex-1"><span className="block text-[15px] font-medium">{c.name}</span><span className="mt-0.5 block text-[13px] text-ink-muted">{c.day} · {timeOf(c)}</span></span>
                {meetsToday(d, c) && <Badge>Today</Badge>}
              </div>
            ))}
          </Card>
        </div>
      </div>
    </TeacherShell>
  );
}
