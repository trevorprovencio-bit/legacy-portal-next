'use client';
// A confirmation that slides over the bottom of a phone screen. Focus stays inside it, and goes back where it was when it closes.
import { useEffect, useRef, type ReactNode } from 'react';

export default function Sheet({ label, close, children }: { label: string; close: () => void; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), shut = useRef(close);
  useEffect(() => { shut.current = close; });
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null, el = box.current!;
    el.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return shut.current();
      if (e.key !== 'Tab') return;
      const all = [...el.querySelectorAll<HTMLElement>('button:not(:disabled), a[href]')], first = all[0], last = all[all.length - 1], now = document.activeElement;
      if (e.shiftKey ? now === first || now === el : now === last) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); if (before?.isConnected) before.focus({ preventScroll: true }); };
  }, []);
  return (
    <div className="fixed inset-0 z-[60] flex flex-col items-center justify-end bg-ink/40" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div ref={box} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} className="box-border max-h-dvh w-full max-w-[390px] overflow-y-auto rounded-t-3xl bg-panel px-6 pt-3 pb-9 outline-none">
        <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-line-strong" />
        {children}
      </div>
    </div>
  );
}
