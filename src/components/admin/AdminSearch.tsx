'use client';
// One search for the whole office: sections, families, classes, teachers and invoices.
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useShared } from '@/components/Saved';
import { Icon, ICONS } from '@/components/ui';
import { familiesOf, invoicesOf } from '@/lib/families';
import { money } from '@/lib/family-bill';
import { catalogOf } from '@/lib/spring-catalog';
import { TEACHERS } from '@/lib/teaching';
import { DAYS } from '@/lib/timetable';

type Hit = { label: string; kind: string; view: string; find?: string; day?: number };

export default function AdminSearch({ sections, go }: { /** Name and ?view= of each section. */ sections: [string, string][]; go: (view: string, find?: string, day?: number) => void }) {
  const d = useShared(), [q, setQ] = useState(''), [at, setAt] = useState(0), box = useRef<HTMLDivElement>(null), input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const key = (e: globalThis.KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); input.current?.focus(); } };
    const away = (e: Event) => { if (!box.current?.contains(e.target as Node)) setQ(''); };
    document.addEventListener('keydown', key); document.addEventListener('mousedown', away); document.addEventListener('focusin', away);
    return () => { document.removeEventListener('keydown', key); document.removeEventListener('mousedown', away); document.removeEventListener('focusin', away); };
  }, []);
  const find = q.trim().toLowerCase(), has = (...x: string[]) => x.join(' ').toLowerCase().includes(find);
  const hits: Hit[] = !find ? [] : [
    ...sections.filter(([label]) => has(label)).map(([label, view]) => ({ label, kind: 'Section', view })),
    ...familiesOf(d).filter((f) => has(f.name + ' family', ...f.parents.map((p) => p.name + ' ' + p.email), ...f.students.map((s) => s.name))).map((f) => ({ label: f.name + ' family', kind: f.students.map((s) => s.name).join(', '), view: 'families', find: f.name })),
    ...TEACHERS.filter((t) => has(t)).map((t) => ({ label: t, kind: 'Teacher', view: 'payouts' })),
    ...catalogOf(d).filter((c) => has(c.name)).map((c) => ({ label: c.name, kind: 'Class · ' + DAYS[c.day].slice(0, 3), view: 'classes', find: c.name, day: c.day })),
    ...invoicesOf(d).filter((x) => has(x.id)).map((x) => ({ label: x.id, kind: 'Invoice · ' + money(x.amt), view: 'accounting', find: x.id })),
  ].filter((h) => sections.some(([, view]) => view === h.view)).slice(0, 8); // only what this person can open
  const open = (h: Hit) => { setQ(''); go(h.view, h.find, h.day); };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') return setQ('');
    if (!hits.length) return;
    const by = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (by) { e.preventDefault(); setAt((at + by + hits.length) % hits.length); }
    if (e.key === 'Enter') { e.preventDefault(); open(hits[at] ?? hits[0]); }
  };
  return (
    <div ref={box} className="relative mb-8 max-w-[520px]">
      <label className="flex h-11 items-center gap-2.5 rounded-xl border border-solid border-line-strong bg-panel px-3.5 text-ink-muted">
        <Icon d={ICONS.search} size={17} strokeWidth={2} />
        <input ref={input} role="combobox" aria-label="Search the office" aria-expanded={hits.length > 0} aria-controls="office-hits" aria-autocomplete="list" aria-activedescendant={hits.length ? 'office-' + at : undefined} placeholder="Search the office" value={q} onChange={(e) => { setQ(e.target.value); setAt(0); }} onKeyDown={onKey} className="min-w-0 flex-1 border-0 bg-transparent font-sans text-[15px] text-ink" style={{ outline: 'none' }} />
      </label>
      {find && (
        <div id="office-hits" role={hits.length ? 'listbox' : 'status'} aria-label={hits.length ? 'Results' : undefined} className="absolute top-[50px] right-0 left-0 z-30 flex flex-col rounded-2xl border border-solid border-line bg-panel p-1.5 shadow-[0_12px_32px_rgba(23,26,51,0.14)]">
          {hits.map((h, i) => (
            <div key={h.kind + h.label + i} id={'office-' + i} role="option" aria-selected={i === at} onClick={() => open(h)} className={'flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg px-3 text-sm hover:bg-hover ' + (i === at ? 'bg-hover' : '')}>
              <span className="min-w-0 truncate">{h.label}</span><span className="flex-none text-xs text-ink-muted">{h.kind}</span>
            </div>
          ))}
          {!hits.length && <p className="p-3 text-sm text-ink-muted" style={{ margin: 0 }}>Nothing matches. Try a last name, a class or an invoice number.</p>}
        </div>
      )}
    </div>
  );
}
