'use client';
// The parent portal's left menu. Built with Tailwind and the UI kit. It folds behind a Menu button on tablets, and phones get the tab bar instead.
import { useState, useSyncExternalStore } from 'react';
import DcLink from '@/components/DcLink';
import { useShared } from '@/components/Saved';
import { Badge, Icon, ICONS } from '@/components/ui';
import PhoneTabs from './PhoneTabs';
import { inDemo } from '@/lib/demo';
import { bill } from '@/lib/family-bill';
import { siteOf } from '@/lib/site-settings';

type Key = 'home' | 'schedule' | 'calendar' | 'classes' | 'volunteering' | 'payments' | 'messages' | 'resources' | 'registration' | 'account' | 'help';
/** The phone tab each page sits under. The rest are under More. */
const TAB: Record<string, string> = { home: 'home', schedule: 'schedule', volunteering: 'shift', payments: 'pay' };
const never = () => () => undefined;
type Item = { key: Key; label: string; href: string; icon: string };

const MAIN: Item[] = [
  { key: 'home', label: 'Home', href: '/', icon: ICONS.home },
  { key: 'schedule', label: 'Schedule', href: '/schedule', icon: ICONS.clock },
  { key: 'calendar', label: 'Calendar', href: '/calendar', icon: ICONS.calendar },
  { key: 'classes', label: 'Classes', href: '/classes', icon: ICONS.book },
  { key: 'volunteering', label: 'Volunteering', href: '/volunteering', icon: ICONS.heart },
  { key: 'payments', label: 'Payments', href: '/payments', icon: ICONS.card },
  { key: 'messages', label: 'Messages', href: '/messages', icon: ICONS.chat },
  { key: 'resources', label: 'Resources', href: '/resources', icon: ICONS.file },
];
const FAMILY: Item[] = [
  { key: 'registration', label: 'Registration', href: '/registration', icon: ICONS.check },
  { key: 'account', label: 'Account', href: '/account', icon: ICONS.user },
  { key: 'help', label: 'Help', href: '/help', icon: ICONS.help },
];

function NavItem({ item, active }: { item: Item; active: boolean }) {
  const due = bill(useShared()).due > 0;
  const badge = item.key === 'payments' && due ? 'Due' : undefined;
  return (
    <DcLink
      href={item.href}
      aria-current={active ? 'page' : undefined}
      className={`flex min-h-10 items-center gap-3 rounded-control px-2.5 text-sm text-ink no-underline hover:bg-hover ${active ? 'bg-hover font-semibold' : 'font-medium'}`}
    >
      <Icon d={item.icon} className="text-[#5b6072]" />
      <span className="flex-1">{item.label}</span>
      {badge && <Badge tone="warning">{badge}</Badge>}
    </DcLink>
  );
}

export default function Sidebar({ active = 'home' }: { active?: string }) {
  const [open, setOpen] = useState(false);
  const { links } = siteOf(useShared());
  // The guided demo has its own buttons at the bottom, so it keeps the Menu button.
  const guided = useSyncExternalStore(never, () => inDemo, () => false);
  return (<>
    <aside aria-label="Main menu" className="app-sidebar box-border shrink-0 min-h-full w-[248px] border-r border-line bg-panel px-3 py-4 font-sans text-ink">
      <div className="flex items-center">
      <DcLink href="/" className="flex min-h-12 flex-1 items-center gap-2.5 rounded-control px-2.5 text-sm font-medium text-ink no-underline">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink text-[11px] font-bold text-white">CG</span>
        <span className="flex-1">Cedar Grove Co-op</span>
      </DcLink>
      <button type="button" aria-expanded={open} aria-controls="app-menu" onClick={() => setOpen(!open)} className="menu-button min-h-11 cursor-pointer rounded-full border border-line-strong bg-panel px-4 font-sans text-sm font-medium text-ink">
        {open ? 'Close' : 'Menu'}
      </button>
      </div>
      <div id="app-menu" className="app-menu" data-open={open}>
      <nav aria-label="Main" className="mt-4 flex flex-col gap-0.5">
        {MAIN.map((i) => (
          <NavItem key={i.key} item={i} active={i.key === active} />
        ))}
      </nav>
      <p className="mx-2.5 mt-6 mb-2 text-xs text-ink-subtle">Family</p>
      <nav aria-label="Family" className="flex flex-col gap-0.5">
        {FAMILY.map((i) => (
          <NavItem key={i.key} item={i} active={i.key === active} />
        ))}
      </nav>
      <DcLink href={links.store} className="mx-1 mt-7 block rounded-xl border border-line bg-[#f7f7f9] p-4 text-ink no-underline">
        <span className="block text-xs font-medium text-brand-ink">Spirit wear</span>
        <span className="mt-1.5 block text-sm leading-snug font-medium">Cedar Grove shirts and hoodies</span>
        <span className="mt-2 block text-[13px] text-[#4555d9]">Shop the store</span>
      </DcLink>
      <div className="mx-2 mt-4 flex gap-2">
        <DcLink href={links.youtube} aria-label="Cedar Grove Co-op on YouTube" className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-[#5b6072]">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="4" /><path d="m10 9 5 3-5 3z" /></svg>
        </DcLink>
        <DcLink href={links.instagram} aria-label="Cedar Grove Co-op on Instagram" className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-[#5b6072]">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /></svg>
        </DcLink>
        <DcLink href={links.donate} className="flex h-9 flex-1 items-center justify-center rounded-full border border-line text-[13px] font-medium text-ink no-underline">Donate</DcLink>
      </div>
      </div>
    </aside>
    {!guided && <PhoneTabs active={TAB[active] ?? 'more'} />}
  </>);
}
