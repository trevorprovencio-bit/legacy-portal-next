'use client';
// Everything that doesn't have its own tab on a phone.
import DcLink from '@/components/DcLink';
import { OPEN_SCREENS } from '@/components/shell/ScreensMenu';
import { useShared } from '@/components/Saved';
import { Button, ButtonLink, Card, Icon, ICONS } from '@/components/ui';
import { heldBack } from '@/lib/approval';
import { TODAY, coopDates, shortDay } from '@/lib/co-op-dates';
import { unreadCount } from '@/lib/messages';
import { siteOf } from '@/lib/site-settings';
import { regIsOpen, regOf } from '@/lib/spring-catalog';
import { kidsOf } from '@/lib/timetable';
import { familyName, initials, listNames, parentName } from '@/lib/who';
import Shell from './Shell';

type Row = [label: string, note: string, href: string, icon: string];

export default function More() {
  const d = useShared(), kids = kidsOf(d).map((k) => k.name), { links } = siteOf(d);
  const next = coopDates(d).find((x) => x.type === 'event' && x.date > TODAY);
  const reg = regOf(d).done ? 'You’re registered for spring' : heldBack(d) ? 'Waiting for the office' : regIsOpen(d) ? 'Spring 2027 is open' : 'Closed right now';
  const groups: [string, Row[]][] = [
    ['School', [
      ['Messages', unreadCount(d) ? unreadCount(d) + ' new' : 'Teachers and coordinators', '/messages', ICONS.chat],
      ...(d.isNew ? [] : [['Report an absence', 'Tell every teacher at once', '/absence', ICONS.calendarOff] as Row]),
      ['Classes', listNames(kids) + '’s class pages', '/classes', ICONS.book],
      ['Calendar', 'Class days, breaks and deadlines', '/calendar', ICONS.calendar],
      ['Events', next ? next.title + ' · ' + shortDay(next.date) : 'What’s coming up', '/events', ICONS.star],
      ['Order lunch', 'Orders close Friday at noon', '/lunch', ICONS.lunch],
    ]],
    ['Family', [
      ['Registration', reg, '/registration', ICONS.check],
      ['Account', 'Family, students and notifications', '/account', ICONS.user],
      ['Charter packet', 'Everything teachers posted, in one download', '/resources/charter-packet', ICONS.download],
      ['Resources', 'Forms, handbooks and maps', '/resources', ICONS.file],
      ['Help', 'Answers, and who to ask', '/help', ICONS.help],
    ]],
  ];
  return (
    <Shell active="more" title="More">
      <div className="flex max-w-[640px] flex-col gap-5">
        <div className="flex items-center gap-3.5">
          <span aria-hidden="true" className="flex h-12 w-12 flex-none items-center justify-center rounded-full bg-brand-soft font-semibold text-brand-ink">{initials(d)}</span>
          <span><span className="block text-[17px] font-semibold">{parentName(d)}</span><span className="mt-0.5 block text-sm text-ink-muted">{familyName(d)} family · {kids.length} {kids.length === 1 ? 'student' : 'students'}</span></span>
        </div>
        {groups.map(([title, rows]) => (
          <section key={title} aria-label={title}>
            <h2 className="mt-0 mb-2 text-sm font-medium text-ink-muted">{title}</h2>
            <Card className="py-1 max-sm:py-1">
              {rows.map(([label, note, href, icon], i) => (
                <DcLink key={href} href={href} className={'flex min-h-15 items-center gap-3.5 py-2 text-ink no-underline ' + (i ? 'border-0 border-t border-solid border-[#eef0f3]' : '')}>
                  <Icon d={icon} size={20} className="flex-none text-brand-ink" />
                  <span className="min-w-0 flex-1"><span className="block text-base font-medium">{label}</span><span className="mt-0.5 block text-[13px] text-ink-muted">{note}</span></span>
                  <Icon d={ICONS.right} size={16} strokeWidth={2} className="flex-none text-ink-subtle" />
                </DcLink>
              ))}
            </Card>
          </section>
        ))}
        <DcLink href={links.store} className="block rounded-card border border-solid border-line bg-[#f7f7f9] p-5 text-ink no-underline">
          <span className="block text-xs font-medium text-brand-ink">Spirit wear</span>
          <span className="mt-1.5 block text-[15px] font-medium">Cedar Grove shirts and hoodies</span>
          <span className="mt-1.5 block text-sm text-[#4555d9]">Shop the store</span>
        </DcLink>
        <ButtonLink href="/sign-in">Sign out</ButtonLink>
        <Button variant="ghost" className="screens-link" onClick={() => window.dispatchEvent(new Event(OPEN_SCREENS))}>All screens in this prototype</Button>
      </div>
    </Shell>
  );
}
