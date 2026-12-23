'use client';
// Admin > Website and pages. The home page notice and banner, the documents, and where outside links go.
import { useState } from 'react';
import { useShared } from '@/components/Saved';
import DcLink from '@/components/DcLink';
import { Badge } from '@/components/ui';
import { P } from '@/lib/dc';
import { TODAY, coopDates, dayText } from '@/lib/co-op-dates';
import { docHref, editableDocs } from '@/lib/documents';
import { LINK_NAMES, LINKS, PHOTOS, isAddress, siteOf, type Banner, type Bar, type DocEdit, type LinkKey, type SiteEdits } from '@/lib/site-settings';
import type { Shared } from '@/lib/shared';
import { share } from '@/lib/store';
import { Chips, Field, Title, Toggle, type Flash } from './ui';

const TABS: [string, string][] = [['home', 'Home page'], ['docs', 'Pages and documents'], ['links', 'Outside links']];
const saveSite = (patch: SiteEdits) => share((d: Shared) => ({ site: { ...d.site, ...patch } }));

export default function WebsitePages({ flash }: { flash: Flash }) {
  const [tab, setTab] = useState('home');
  return (
    <>
      <Title title="Website and pages" sub="What parents see on the home page, in the documents and behind each link." />
      <div className="mb-6"><Chips label="Section" options={TABS} value={tab} onChange={setTab} /></div>
      {tab === 'home' ? <HomePage flash={flash} /> : tab === 'docs' ? <Docs flash={flash} /> : <Links flash={flash} />}
    </>
  );
}

function HomePage({ flash }: { flash: Flash }) {
  const d = useShared(), site = siteOf(d);
  const [bar, setBar] = useState<Bar | null>(null);
  const [banner, setBanner] = useState<Banner | null>(null);
  const b = bar ?? site.bar, n = banner ?? site.banner;
  const dates = coopDates(d).filter((x) => x.type !== 'off' && x.date > TODAY);
  const saveBar = () => {
    if (b.on && (!b.text.trim() || !b.button.trim())) return flash('Write the notice and its button first', true);
    if (!isAddress(b.href)) return flash('Start the address with / or https://', true);
    saveSite({ bar: b }); setBar(null); flash('Saved · the notice is updated on Home');
  };
  const saveBanner = () => {
    if (n.on && !n.title.trim()) return flash('Give the banner a title first', true);
    saveSite({ banner: n }); setBanner(null); flash('Saved · the banner is updated on Home');
  };
  return (
    <div className="flex flex-col gap-6">
      <section className="card" aria-label="Notice bar">
        <h2 className="text-lg">Notice bar</h2>
        <div className="mt-2"><Toggle label="Show the notice at the top of Home" on={b.on} onChange={(on) => setBar({ ...b, on })} /></div>
        <div className="mt-2 flex flex-wrap gap-3">
          <Field label="Notice" wide><input className="input" value={b.text} onChange={(e) => setBar({ ...b, text: e.target.value })} /></Field>
          <Field label="Button"><input className="input" value={b.button} onChange={(e) => setBar({ ...b, button: e.target.value })} /></Field>
          <Field label="Opens"><input className="input" value={b.href} onChange={(e) => setBar({ ...b, href: e.target.value.trim() })} /></Field>
        </div>
        <button type="button" className="btn btn-primary mt-5" onClick={saveBar} disabled={!bar}>Save notice</button>
      </section>
      <section className="card" aria-label="Featured banner">
        <h2 className="text-lg">Featured banner</h2>
        <div className="mt-2"><Toggle label="Show the banner on Home" on={n.on} onChange={(on) => setBanner({ ...n, on })} /></div>
        <div className="mt-2 flex flex-wrap gap-3">
          <Field label="Banner title"><input className="input" value={n.title} onChange={(e) => setBanner({ ...n, title: e.target.value })} /></Field>
          <Field label="Date from the calendar"><select className="input" value={dates.some((x) => x.id === n.date) ? n.date : ''} onChange={(e) => setBanner({ ...n, date: e.target.value })}><option value="">No date</option>{dates.map((x) => <option key={x.id} value={x.id}>{dayText(x.date) + ' · ' + x.title}</option>)}</select></Field>
          <Field label="Text" wide><input className="input" value={n.text} onChange={(e) => setBanner({ ...n, text: e.target.value })} /></Field>
        </div>
        <p className="field" style={{ marginTop: 12 }}>Photo</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {PHOTOS.map(([src, alt]) => (
            <button key={src} type="button" aria-label={alt} aria-pressed={n.photo === src} onClick={() => setBanner({ ...n, photo: src })} className="h-16 w-24 cursor-pointer overflow-hidden rounded-xl border-0 p-0" style={{ boxShadow: n.photo === src ? '0 0 0 3px #5266eb' : '0 0 0 1px #d5d9e0' }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- static export, no image optimizer */}
              <img src={P(src)} alt="" className="block h-full w-full object-cover" />
            </button>
          ))}
        </div>
        <button type="button" className="btn btn-primary mt-5" onClick={saveBanner} disabled={!banner}>Save banner</button>
      </section>
    </div>
  );
}

function Docs({ flash }: { flash: Flash }) {
  const { docs } = siteOf(useShared());
  const [open, setOpen] = useState<{ id: string; title: string; parts: [string, string][] } | null>(null);
  const put = (id: string, patch: DocEdit) => saveSite({ docs: { ...docs, [id]: { ...docs[id], ...patch } } });
  if (open) {
    const set = (i: number, j: 0 | 1, v: string) => setOpen({ ...open, parts: open.parts.map((p, k) => (k === i ? (j ? [p[0], v] : [v, p[1]]) : p)) });
    const save = () => {
      const parts = open.parts.map(([h, t]): [string, string] => [h.trim(), t.trim()]).filter(([h, t]) => h || t);
      if (!parts.length) return flash('A page needs at least one section', true);
      put(open.id, { parts }); setOpen(null); flash('Saved “' + open.title + '” · parents see the new version');
    };
    return (
      <section className="card" aria-label="Edit page">
        <h2 className="text-lg">{open.title}</h2>
        {open.parts.map((p, i) => (
          <div key={i} className="mt-4 border-0 border-t border-solid border-[#eef0f3] pt-4">
            <div className="flex items-end gap-2">
              <Field label={'Heading ' + (i + 1)}><input className="input" value={p[0]} onChange={(e) => set(i, 0, e.target.value)} /></Field>
              <button type="button" className="btn" aria-label={'Remove section ' + (i + 1)} onClick={() => setOpen({ ...open, parts: open.parts.filter((_, k) => k !== i) })}>Remove</button>
            </div>
            <label className="field" style={{ marginTop: 10 }}>Text<textarea className="input" rows={3} value={p[1]} onChange={(e) => set(i, 1, e.target.value)} style={{ padding: '12px 14px', resize: 'vertical' }} /></label>
          </div>
        ))}
        <div className="mt-5 flex flex-wrap gap-2">
          <button type="button" className="btn btn-primary" onClick={save}>Save page</button>
          <button type="button" className="btn" onClick={() => setOpen({ ...open, parts: [...open.parts, ['', '']] })}>Add a section</button>
          <button type="button" className="btn" onClick={() => setOpen(null)}>Cancel</button>
        </div>
      </section>
    );
  }
  return (
    <section className="card" style={{ paddingTop: 12, paddingBottom: 12 }} aria-label="Pages">
      {editableDocs().map(({ id, title, parts }) => {
        const mine = docs[id] ?? {};
        return (
          <div key={id} className="line flex-wrap items-center">
            <span className="min-w-0 flex-[1_1_240px]">
              <span className="block font-medium">{title} {mine.hidden && <Badge tone="neutral">Hidden</Badge>}</span>
              <span className="muted block text-[13px]">{(mine.parts ?? parts).length} sections{mine.parts ? ' · edited' : ''}</span>
            </span>
            <span className="flex flex-wrap gap-2">
              <DcLink href={docHref(id)} className="btn">View</DcLink>
              <button type="button" className="btn" aria-label={'Edit ' + title} onClick={() => setOpen({ id, title, parts: (mine.parts ?? parts) as [string, string][] })}>Edit</button>
              <button type="button" className="btn" aria-label={(mine.hidden ? 'Show ' : 'Hide ') + title} onClick={() => { put(id, { hidden: !mine.hidden }); flash(mine.hidden ? '“' + title + '” is back in Resources' : '“' + title + '” is hidden from Resources'); }}>{mine.hidden ? 'Show' : 'Hide'}</button>
            </span>
          </div>
        );
      })}
    </section>
  );
}

function Links({ flash }: { flash: Flash }) {
  const { links } = siteOf(useShared());
  const [draft, setDraft] = useState<Record<LinkKey, string> | null>(null);
  const v = draft ?? links, keys = Object.keys(LINKS) as LinkKey[], bad = keys.filter((k) => !isAddress(v[k].trim()));
  const save = () => { saveSite({ links: Object.fromEntries(keys.map((k) => [k, v[k].trim()])) }); setDraft(null); flash('Saved · every link in the portal is updated'); };
  return (
    <section className="card" aria-label="Outside links">
      <h2 className="text-lg">Outside links</h2>
      <p className="muted text-[15px]" style={{ marginTop: 6 }}>Each one opens a sample page until you paste its real address here, starting with https://.</p>
      <div className="mt-4 flex flex-col gap-3">
        {keys.map((k) => (
          <div key={k}>
            <label className="field">{LINK_NAMES[k]}<input className="input" value={v[k]} aria-invalid={bad.includes(k)} onChange={(e) => setDraft({ ...v, [k]: e.target.value })} style={bad.includes(k) ? { borderColor: '#b3261e' } : undefined} /></label>
            {bad.includes(k) && <p className="text-[13px]" style={{ marginTop: 4, color: '#b3261e' }}>Start the address with https://, or / for a page in the portal.</p>}
          </div>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary" onClick={save} disabled={!draft || bad.length > 0}>Save links</button>
        <button type="button" className="btn" onClick={() => setDraft({ ...LINKS })}>Use the sample pages</button>
      </div>
    </section>
  );
}
