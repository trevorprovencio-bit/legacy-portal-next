// The tab bar at the bottom of a phone. The Sidebar adds it to every parent page.
import DcLink from '@/components/DcLink';
import { ICONS } from '@/components/ui';

const TABS = [
  ['home', 'Home', '/', ICONS.home],
  ['schedule', 'Schedule', '/schedule', ICONS.clock],
  ['shift', 'Volunteer', '/volunteering', ICONS.heart],
  ['pay', 'Pay', '/payments', ICONS.card],
  ['more', 'More', '/more', ICONS.menu],
];

export default function PhoneTabs({ active }: { active: string }) {
  return (
    <nav aria-label="Tabs" className="app-tabs fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-0 border-t border-solid border-line bg-panel px-2 pb-6 pt-2">
      {TABS.map(([key, label, href, icon]) => (
        <DcLink key={key} href={href} aria-current={key === active ? 'page' : undefined} className={`flex min-h-12 flex-col items-center justify-center gap-1 text-xs no-underline ${key === active ? 'font-semibold text-brand-ink' : 'font-medium text-ink-muted'}`}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={key === active ? 2 : 1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={icon} />
          </svg>
          {label}
        </DcLink>
      ))}
    </nav>
  );
}
