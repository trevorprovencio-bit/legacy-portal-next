'use client';
// Small pieces the admin sections share. The .card, .btn, .input, .field and .line looks come from boards.css.
import type { ReactNode } from 'react';

export type Flash = (message: string, bad?: boolean) => void;

export function Title({ title, sub, children }: { title: string; sub: string; children?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-[28px] font-medium tracking-[-0.015em]">{title}</h1>
        <p className="muted text-[15px]" style={{ marginTop: 6 }}>{sub}</p>
      </div>
      {children}
    </div>
  );
}

export function Field({ label, wide, children }: { label: string; wide?: boolean; children: ReactNode }) {
  return <label className={'field ' + (wide ? 'basis-full' : 'min-w-0 flex-[1_1_180px]')}>{label}{children}</label>;
}

export function Tiles({ items }: { items: { label: string; value: string; note?: string; tone?: string }[] }) {
  return (
    <div className="two mb-6 grid grid-cols-3 gap-4">
      {items.map((x) => (
        <div key={x.label} className="card" style={{ padding: 20 }}>
          <p className="muted text-[13px]">{x.label}</p>
          <p className="text-2xl font-medium tracking-[-0.02em]" style={{ marginTop: 8 }}>{x.value}</p>
          {x.note && <p className="text-[13px]" style={{ marginTop: 4, color: x.tone ?? '#4d5564' }}>{x.note}</p>}
        </div>
      ))}
    </div>
  );
}

export function Chips<V extends string | number>({ label, options, value, onChange }: { label: string; options: [V, string][]; value: V; onChange: (v: V) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map(([v, text]) => (
        <button key={v} type="button" className="chip" aria-pressed={v === value} onClick={() => onChange(v)} style={v === value ? { background: '#171a33', borderColor: '#171a33', color: '#ffffff' } : undefined}>{text}</button>
      ))}
    </div>
  );
}

export function Toggle({ label, note, on, onChange }: { label: string; note?: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-13 cursor-pointer items-center gap-3 text-[15px]">
      <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 flex-none accent-brand" />
      <span><span className="block font-medium">{label}</span>{note && <span className="muted block text-[13px]">{note}</span>}</span>
    </label>
  );
}
