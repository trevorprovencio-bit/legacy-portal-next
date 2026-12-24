'use client';
// The tab bar at the bottom of the phone screens. The Sidebar adds it to every parent page on a phone, pinned to the screen.
// Its tabs stay in the set of pages the visitor is in: the portal's own pages, or the phone screens under /m.
import { useEffect } from 'react';
import DcLink from '@/components/DcLink';

/** The same tabs on the portal's own pages. More is one page for both. */
const PAGES: Record<string, string> = { home: '/', schedule: '/schedule', shift: '/volunteering', pay: '/payments' };
let onPages = false;

const TABS = [
  ['home', 'Home', '/m', 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z'],
  ['schedule', 'Schedule', '/m/schedule', 'M3 7a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM3 9h18M8 2v4M16 2v4'],
  ['shift', 'Volunteer', '/m/shift', 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z'],
  ['pay', 'Pay', '/m/pay', 'M2 8a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3zM2 10h20'],
  ['more', 'More', '/m/more', 'M4 7h16M4 12h16M4 17h16'],
];

export default function PhoneTabs({ active, pinned = false }: { active: string; pinned?: boolean }) {
  const pages = pinned || (active === 'more' && onPages);
  useEffect(() => { onPages = pages; }, [pages]);
  return (
    <nav aria-label="Main" className={(pinned ? 'app-tabs fixed inset-x-0 z-40' : 'sticky z-10 mt-auto') + ' bottom-0 grid grid-cols-5 border-0 border-t border-solid border-line bg-panel px-2 pb-6 pt-2'}>
      {TABS.map(([key, label, href, icon]) => (
        <DcLink key={key} href={(pages && PAGES[key]) || href} aria-current={key === active ? 'page' : undefined} className={`flex min-h-12 flex-col items-center justify-center gap-1 text-xs no-underline ${key === active ? 'font-semibold text-brand-ink' : 'font-medium text-ink-muted'}`}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={key === active ? 2 : 1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={icon} />
          </svg>
          {label}
        </DcLink>
      ))}
    </nav>
  );
}
