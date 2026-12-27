'use client';
// Keyboard help shared by every screen, so each screen doesn't need its own:
// - The first Tab offers a link past the menus to the page itself.
// - Escape, a click elsewhere or tabbing away closes a pop-up opened by a button marked data-pop. Escape goes back to that button.
// - Arrow keys, Home and End move through tabs and radio choices.
import { useEffect, type MouseEvent } from 'react';
import { usePathname } from 'next/navigation';

const opened = () => document.querySelector<HTMLElement>('[data-pop][aria-expanded="true"]');
const STEP: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    const button = opened();
    if (button) { button.click(); button.focus(); }
    return;
  }
  const at = (e.target as Element).closest?.('[role="tab"], [role="radio"]'), set = at?.closest('[role="tablist"], [role="radiogroup"]');
  if (!at || !set || !(e.key in STEP || e.key === 'Home' || e.key === 'End')) return;
  const all = [...set.querySelectorAll<HTMLElement>('[role="tab"], [role="radio"]')], i = all.indexOf(at as HTMLElement);
  const next = e.key === 'Home' ? all[0] : e.key === 'End' ? all[all.length - 1] : all[(i + STEP[e.key] + all.length) % all.length];
  e.preventDefault();
  next.focus();
  next.click();
}
function onLeave(e: Event) {
  const button = opened();
  if (button && !button.parentElement?.contains(e.target as Node)) button.click();
}

function toMain(e: MouseEvent) {
  e.preventDefault();
  const main = document.querySelector('main');
  if (!main) return;
  main.tabIndex = -1;
  main.focus();
}

export default function Keys() {
  const path = usePathname();
  useEffect(() => {
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onLeave);
    document.addEventListener('focusin', onLeave);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onLeave);
      document.removeEventListener('focusin', onLeave);
    };
  }, []);
  // The guided demo and the pages without a menu have nothing to skip.
  if (/^\/(demo|join|sign-in|check-in)\/?$/.test(path)) return null;
  return <nav aria-label="Skip the menu"><a href="#main" className="skip-link" onClick={toMain}>Skip to the page</a></nav>;
}
