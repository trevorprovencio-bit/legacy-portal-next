'use client';
// Settings and fields that remember what the visitor chose while they move between screens.
import { useState, useSyncExternalStore, type CSSProperties } from 'react';
import type { Shared } from '@/lib/shared';
import { getStore, share, subscribe } from '@/lib/store';

const EMPTY: Shared = {};
export function useShared(): Shared {
  return useSyncExternalStore(subscribe, getStore as () => Shared, () => EMPTY);
}
function useSaved<T>(id: string, start: T): [T, (v: T) => void] {
  const v = useShared().saved?.[id];
  return [v === undefined ? start : (v as T), (next) => share((d: Shared) => ({ saved: { ...d.saved, [id]: next } }))];
}

export function SavedCheck({ id, defaultChecked = false, style }: { id: string; defaultChecked?: boolean; style?: CSSProperties }) {
  const [on, set] = useSaved(id, defaultChecked);
  return <input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} style={style} />;
}

export function SavedSelect({ id, options, style, label }: { id: string; options: string[]; style?: CSSProperties; label?: string }) {
  const [v, set] = useSaved(id, options[0]);
  return (
    <select aria-label={label} value={v} onChange={(e) => set(e.target.value)} style={style}>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  );
}

const NOTHING = /^(None|None yet|None on file)?$/;
/** One line of account details with its own Edit button. Clearing it saves it as nothing on file, unless it's `required`. */
export function EditRow({ id, label, value, cta: start = 'Edit', options, required }: { id: string; label: string; value: string; cta?: string; options?: string[]; required?: boolean }) {
  const [v, set] = useSaved(id, value), none = NOTHING.test(v), cta = options ? start : none ? 'Add' : 'Edit';
  const [draft, setDraft] = useState<string | null>(null);
  const field: CSSProperties = { width: '100%', boxSizing: 'border-box', minHeight: 44, padding: '0 12px', borderRadius: 10, border: '1px solid #d5d9e0', background: '#ffffff', font: '15px Inter, sans-serif', color: '#171a33' };
  const link: CSSProperties = { border: 'none', background: 'none', minHeight: 44, padding: '0 4px', font: '600 14px Inter, sans-serif', color: '#4555d9', cursor: 'pointer' };
  const blocked = !!required && !draft?.trim();
  const save = () => { if (draft === null || blocked) return; if (draft.trim() || !none) set(draft.trim()); setDraft(null); };
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '8px 16px', minHeight: 60, borderTop: '1px solid #eef0f3', fontSize: 15 }}>
      <span style={{ flex: '1 1 220px', minWidth: 0, padding: '8px 0' }}>
        <span style={{ display: 'block', fontWeight: 500 }}>{label}</span>
        {draft === null ? (
          <span className="muted" style={{ display: 'block', marginTop: 2, fontSize: 13 }}>{v || 'None on file'}</span>
        ) : (
          <span style={{ display: 'block', marginTop: 6 }}>
            {options ? (
              <select aria-label={label} value={draft} onChange={(e) => setDraft(e.target.value)} style={field}>{options.map((o) => <option key={o}>{o}</option>)}</select>
            ) : (
              <input aria-label={label} autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') save(); if (e.key === 'Escape') setDraft(null); }} style={field} />
            )}
          </span>
        )}
      </span>
      {draft === null ? (
        <button type="button" aria-label={`${cta} ${label.toLowerCase()}`} onClick={() => setDraft(none ? '' : v)} style={link}>{cta}</button>
      ) : (
        <span style={{ display: 'flex', gap: 8 }}>
          <button type="button" onClick={save} disabled={blocked} style={{ ...link, opacity: blocked ? 0.5 : 1 }}>Save</button>
          <button type="button" onClick={() => setDraft(null)} style={{ ...link, color: '#4d5564' }}>Cancel</button>
        </span>
      )}
    </div>
  );
}
