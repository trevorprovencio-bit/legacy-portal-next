'use client';
// The frame for pages built with the UI kit: menu, top bar and a heading.
import type { ReactNode } from 'react';
import Sidebar from '@/components/shell/Sidebar';
import TopBar from '@/components/boards/TopBar';

export default function Shell({ active, title, sub, children }: { active: string; title: string; sub?: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-wrap items-stretch bg-surface">
      <Sidebar active={active} />
      <div className="min-w-0 flex-[999_1_640px]">
        <TopBar />
        <main className="mx-auto max-w-[1040px] text-ink" style={{ padding: '40px 40px 64px' }}>
          <h1 className="m-0 text-[28px] font-medium tracking-[-0.015em]">{title}</h1>
          {sub && <p className="mt-2 mb-0 text-base text-ink-muted">{sub}</p>}
          <div className="mt-7">{children}</div>
        </main>
      </div>
    </div>
  );
}
export const FIELD = 'mt-1.5 block w-full box-border min-h-12 rounded-xl border border-line-strong bg-panel px-3.5 font-sans text-[15px] text-ink';
