'use client';
// Floating "All screens" menu so reviewers can jump to any screen.
import { useEffect, useState, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import DcLink from '@/components/DcLink';
import { Icon, ICONS } from '@/components/ui';
import { SCREENS, CLASSES } from '@/lib/routes';
import { coop } from '@/lib/data';
import { inDemo } from '@/lib/demo';
import { clearFiles } from '@/lib/file-store';
import { useShared } from '@/components/Saved';
import { newcomer, resetStore, signInAs } from '@/lib/store';
import { familyName } from '@/lib/who';

/** Opens the menu from somewhere else, such as the More page on a phone. */
export const OPEN_SCREENS = 'portal:screens';
const never = () => () => undefined;
const GROUPS = ['Demo', 'Parent', 'Teacher', 'Admin', 'Design'] as const;

export default function ScreensMenu() {
  const [open, setOpen] = useState(false);
  const path = usePathname(), d = useShared(), joined = newcomer();
  // The guided demo has its own buttons for getting around.
  const guided = useSyncExternalStore(never, () => inDemo, () => false);
  useEffect(() => {
    const show = () => { setOpen(true); requestAnimationFrame(() => document.querySelector<HTMLElement>('.screens-button')?.focus()); };
    window.addEventListener(OPEN_SCREENS, show);
    return () => window.removeEventListener(OPEN_SCREENS, show);
  }, []);
  // Check-in is locked to one screen, and a coordinator leaves it with the PIN.
  if (guided || /^\/(demo|check-in)\/?$/.test(path)) return null;
  return (
    <aside aria-label="Screens in this prototype" className="screens-menu">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="screens-panel"
        onClick={() => setOpen(!open)}
        className="screens-button fixed bottom-4 left-4 z-[1000] inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border-0 bg-ink px-[18px] text-sm font-semibold text-white ring-1 ring-white/25 shadow-[0_8px_24px_rgba(23,26,51,0.25)]"
      >
        <Icon d={open ? ICONS.close : ICONS.menu} size={16} strokeWidth={2.2} /><span className="screens-label">{open ? 'Close' : 'All screens'}</span>
      </button>
      {open && (
        <nav id="screens-panel" aria-label="All screens" className="screens-panel fixed bottom-[72px] left-4 z-[1000] max-h-[70vh] w-72 overflow-y-auto rounded-2xl border border-line bg-panel p-3 shadow-[0_16px_40px_rgba(23,26,51,0.18)]">
          {joined && !/^\/(admin|teacher)/.test(path) && (
            <div className="mb-1 rounded-lg bg-surface px-3 py-2.5 text-sm">
              <p className="m-0 font-semibold">Signed in as the {familyName(d)} family</p>
              <DcLink href="/" onClick={() => { signInAs(d.isNew ? 'carter' : 'new'); setOpen(false); }} className="inline-flex min-h-9 items-center font-medium text-brand-ink no-underline">
                Switch to the {d.isNew ? coop.family.name : familyName({ ...joined, isNew: true })} family
              </DcLink>
            </div>
          )}
          {GROUPS.map((g) => (
            <div key={g} className="mb-2">
              <p className="m-0 px-2 pt-2 pb-1 text-xs font-semibold text-ink-subtle">{g}</p>
              {SCREENS.filter((s) => s.group === g).map((s) => (
                <DcLink key={s.path} href={s.path} onClick={() => setOpen(false)} aria-current={path === s.path || path === s.path + '/' ? 'page' : undefined} className="block rounded-lg px-2 py-2 text-sm text-ink no-underline hover:bg-hover aria-[current=page]:bg-brand-soft aria-[current=page]:font-semibold">
                  {s.title}
                </DcLink>
              ))}
              {g === 'Parent' && (
                <details className="px-2 py-1 text-sm">
                  <summary className="cursor-pointer py-1 text-ink-muted">Class pages ({CLASSES.length + 1})</summary>
                  {[{ slug: '', cls: 'Marine Biology' }, ...CLASSES].map((c) => (
                    <DcLink key={c.slug} href={c.slug ? `/classes/${c.slug}` : '/classes'} onClick={() => setOpen(false)} className="block rounded-lg px-2 py-1.5 text-[13px] text-ink no-underline hover:bg-hover">
                      {c.cls}
                    </DcLink>
                  ))}
                </details>
              )}
            </div>
          ))}
          <button type="button" onClick={async () => { resetStore(); await clearFiles(); window.location.reload(); }} className="block w-full cursor-pointer rounded-lg border-0 border-t border-line bg-transparent px-2 py-2 text-left font-sans text-sm text-ink-muted hover:bg-hover">
            Start over with the sample data
          </button>
        </nav>
      )}
    </aside>
  );
}
