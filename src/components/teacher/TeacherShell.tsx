'use client';
// The frame for the teacher screens: menu, heading, the class picker and short confirmations.
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import DcLink from '@/components/DcLink';
import { useShared } from '@/components/Saved';
import { Badge, Icon, ICONS, SegmentedToggle } from '@/components/ui';
import { loadStore, share } from '@/lib/store';
import type { Shared } from '@/lib/shared';
import { TEACHERS, classNow, classesOf, marksOf, meetsToday, payoutsOf, teach, teacherNow } from '@/lib/teaching';
import { TODAY } from '@/lib/co-op-dates';

export type TeacherPage = 'home' | 'attendance' | 'updates' | 'files' | 'payouts';
const NAV: { key: TeacherPage; label: string; href: string; icon: string }[] = [
  { key: 'home', label: 'Home', href: '/teacher', icon: ICONS.home },
  { key: 'attendance', label: 'Attendance', href: '/teacher/attendance', icon: ICONS.check },
  { key: 'updates', label: 'Updates', href: '/teacher/updates', icon: ICONS.chat },
  { key: 'files', label: 'Files', href: '/teacher/files', icon: ICONS.file },
  { key: 'payouts', label: 'Payouts', href: '/teacher/payouts', icon: ICONS.card },
];

type Flash = (message: string, bad?: boolean) => void;
const FlashContext = createContext<Flash>(() => undefined);
/** Shows a short message at the bottom of the screen. */
export const useFlash = () => useContext(FlashContext);

export default function TeacherShell({ active, title, sub, pickClass, children }: { active: TeacherPage; title: string; sub?: string; pickClass?: boolean; children: ReactNode }) {
  const d = useShared(), teacher = teacherNow(d), classes = classesOf(teacher), cls = classNow(d);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<{ text: string; bad: boolean } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => { loadStore(); return () => clearTimeout(timer.current); }, []);
  const flash = useCallback<Flash>((text, bad = false) => {
    clearTimeout(timer.current);
    setToast({ text, bad });
    timer.current = setTimeout(() => setToast(null), bad ? 6000 : 3500);
  }, []);
  const toTake = classes.filter((c) => meetsToday(d, c) && !marksOf(d, c, TODAY)).length;
  const badge = (key: TeacherPage) => (key === 'attendance' && toTake ? String(toTake) : key === 'payouts' && !payoutsOf(d, teacher).connected ? 'Set up' : '');

  return (
    <FlashContext.Provider value={flash}>
      <div className="flex min-h-screen flex-wrap items-stretch bg-surface">
        <aside aria-label="Teacher menu" className="app-sidebar box-border shrink-0 min-h-full w-[248px] border-r border-line bg-panel px-3 py-4 font-sans text-ink">
          <div className="flex items-center">
            <DcLink href="/teacher" className="flex min-h-12 flex-1 items-center gap-2.5 rounded-control px-2.5 text-sm font-medium text-ink no-underline">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink text-[11px] font-bold text-white">CG</span>
              <span className="flex-1">Cedar Grove Co-op<span className="block text-xs font-normal text-ink-subtle">Teachers</span></span>
            </DcLink>
            <button type="button" aria-expanded={open} aria-controls="teacher-menu" onClick={() => setOpen(!open)} className="menu-button min-h-11 cursor-pointer rounded-full border border-line-strong bg-panel px-4 font-sans text-sm font-medium text-ink">{open ? 'Close' : 'Menu'}</button>
          </div>
          <div id="teacher-menu" className="app-menu" data-open={open}>
            <nav aria-label="Teacher" className="mt-4 flex flex-col gap-0.5">
              {NAV.map((i) => (
                <DcLink key={i.key} href={i.href} aria-current={i.key === active ? 'page' : undefined} className={`flex min-h-10 items-center gap-3 rounded-control px-2.5 text-sm text-ink no-underline hover:bg-hover ${i.key === active ? 'bg-hover font-semibold' : 'font-medium'}`}>
                  <Icon d={i.icon} className="text-[#5b6072]" />
                  <span className="flex-1">{i.label}</span>
                  {badge(i.key) && <Badge>{badge(i.key)}</Badge>}
                </DcLink>
              ))}
            </nav>
            <label className="mx-2.5 mt-7 block text-xs text-ink-subtle">Viewing as
              <select value={teacher} onChange={(e) => share((s: Shared) => teach(s, { as: e.target.value, cls: undefined }))} className="mt-1.5 box-border block min-h-11 w-full cursor-pointer rounded-control border border-line-strong bg-panel px-3 font-sans text-sm text-ink">
                {TEACHERS.map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
            <DcLink href="/" className="mx-2.5 mt-5 inline-flex min-h-10 items-center text-[13px] text-ink-muted no-underline hover:text-ink"><Icon d={ICONS.left} size={16} className="ic-back" />Parent view</DcLink>
          </div>
        </aside>
        <div className="min-w-0 flex-[999_1_640px]">
          <main className="mx-auto box-border max-w-[960px] text-ink" style={{ padding: '40px 40px 96px' }}>
            <h1 className="m-0 text-[28px] font-medium tracking-[-0.015em]">{title}</h1>
            {sub && <p className="mt-2 mb-0 text-base text-ink-muted">{sub}</p>}
            {pickClass && (classes.length > 1 && classes.length < 4 ? (
              <div className="mt-6 max-w-full overflow-x-auto"><SegmentedToggle label="Class" value={cls.name} onChange={(v) => share((s: Shared) => teach(s, { cls: v }))} options={classes.map((c) => ({ value: c.name, label: <span className="whitespace-nowrap">{c.name}</span> }))} /></div>
            ) : classes.length > 1 ? (
              <label className="mt-6 block max-w-[360px] text-[13px] text-ink-muted">Class
                <select value={cls.name} onChange={(e) => share((s: Shared) => teach(s, { cls: e.target.value }))} className={FIELD}>{classes.map((c) => <option key={c.name} value={c.name}>{c.name} · {c.day}</option>)}</select>
              </label>
            ) : <p className="mt-5 mb-0 text-[15px] font-semibold">{cls.name}<span className="font-normal text-ink-muted"> · {cls.day}, {cls.room}</span></p>)}
            <div className="mt-7 flex flex-col gap-6">{children}</div>
          </main>
        </div>
      </div>
      <div role="status" className="pointer-events-none fixed inset-x-6 bottom-6 z-[1001] flex justify-end max-sm:bottom-20 max-sm:justify-center">
        {toast && <span className={`rounded-xl px-[18px] py-3.5 text-sm font-medium shadow-[0_8px_24px_rgba(23,26,51,0.16)] ${toast.bad ? 'bg-danger-soft text-[#a8322a]' : 'bg-success-soft text-[#0b5d45]'}`}>{!toast.bad && <Icon d={ICONS.tick} size={16} strokeWidth={2.4} className="ic-back" />}{toast.text}</span>}
      </div>
    </FlashContext.Provider>
  );
}

// `input` keeps the focus ring on the field alone (see globals.css).
export const FIELD = 'input mt-1.5 block w-full box-border min-h-12 rounded-xl border border-line-strong bg-panel px-3.5 font-sans text-[15px] text-ink';
export const LABEL = 'block text-[13px] text-ink-muted';
export const H2 = 'm-0 text-lg font-medium';
export const ROW = 'flex flex-wrap items-center gap-x-4 gap-y-2 border-0 border-t border-solid border-[#eef0f3] py-3.5';
