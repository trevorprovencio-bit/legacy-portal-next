'use client';
// Class files. A file goes to the whole class or to one student's family, and into the charter packet.
import { useRef, useState, type DragEvent, type FormEvent } from 'react';
import DcLink from '@/components/DcLink';
import { useShared } from '@/components/Saved';
import { Button, ButtonLink, Card, Icon, ICONS } from '@/components/ui';
import { TERMS, TODAY, dayText, shortDay } from '@/lib/co-op-dates';
import { docHref } from '@/lib/documents';
import { FILE_TYPES, MAX_MB, accept, getFile, problemWith, putFile, removeFile, sizeText } from '@/lib/file-store';
import { saveBlob } from '@/lib/files';
import { classPath } from '@/lib/routes';
import { newId, notice, type Shared } from '@/lib/shared';
import { share } from '@/lib/store';
import { FILE_KINDS, classNow, filesOf, fullName, rosterOf, teach, teacherNow, type ClassFile, type FileKind } from '@/lib/teaching';
import TeacherShell, { FIELD, H2, LABEL, ROW, useFlash } from './TeacherShell';

export default function Files() {
  const cls = classNow(useShared());
  return <TeacherShell active="files" title="Class files" sub="Handouts, assignments and student work. Families can add them to a charter packet." pickClass><Board key={cls.name} /></TeacherShell>;
}

type Draft = { file: File; name: string; kind: FileKind; student: string; due: string };

function Board() {
  const d = useShared(), flash = useFlash(), cls = classNow(d), files = filesOf(d, cls.name), roster = rosterOf(d, cls);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const first = (name?: string) => roster.find((s) => s.name === name)?.first ?? name;

  const take = (file?: File) => {
    if (!file) return;
    const bad = problemWith(file, FILE_TYPES);
    if (bad) return flash(bad, true);
    setDraft((x) => ({ kind: 'Handout', student: '', due: '', ...x, file, name: file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim() || file.name }));
  };
  const drop = (e: DragEvent) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files[0]); };
  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft || busy) return;
    const name = draft.name.trim();
    if (!name) return flash('Give the file a name', true);
    if (draft.kind === 'Work sample' && !draft.student) return flash('Choose whose work this is', true);
    const f: ClassFile = { id: newId('file'), cls: cls.name, name, file: draft.file.name, kind: draft.kind, size: draft.file.size, date: TODAY, student: draft.student || undefined, due: draft.kind === 'Assignment' && draft.due ? draft.due : undefined };
    setBusy(true);
    try { await putFile(f.id, draft.file); } catch { setBusy(false); return flash('This browser couldn’t save the file. Try a smaller one.', true); }
    setBusy(false);
    share((s: Shared) => ({
      ...teach(s, { files: [f, ...(s.teaching?.files ?? [])] }),
      ...(!f.student || f.student === fullName(cls.kid) ? notice(s, { title: teacherNow(s) + ' added a file', sub: cls.name + ' · ' + name, href: classPath(cls.name) + (f.kind === 'Assignment' ? '#assignments' : '#resources') }) : {}),
    }));
    setDraft(null);
    flash('Added for ' + (f.student ? first(f.student) + '’s family' : 'the whole class'));
  };
  const download = async (f: ClassFile) => { const blob = await getFile(f.id); if (blob) saveBlob(blob, f.file); else flash('This file isn’t on this device. Add it again to share it here.', true); };
  const remove = (f: ClassFile) => { removeFile(f.id); share((s: Shared) => teach(s, { files: (s.teaching?.files ?? []).filter((x) => x.id !== f.id) })); setRemoving(''); flash('File removed'); };

  return (
    <>
      <Card>
        <h2 className={H2}>Add a file</h2>
        <input ref={input} type="file" accept={accept(FILE_TYPES)} aria-label="File" hidden onChange={(e) => { take(e.target.files?.[0]); e.target.value = ''; }} />
        {!draft ? (
          <button type="button" onClick={() => input.current?.click()} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={drop}
            className={`mt-4 flex min-h-36 w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed font-sans text-ink ${over ? 'border-brand bg-brand-soft' : 'border-line-strong bg-[#fafafc] hover:bg-hover'}`}>
            <span className="text-[15px] font-semibold text-[#3f51d6]">Choose a file</span>
            <span className="text-[13px] text-ink-muted">or drop it here · PDF, Office or photo, up to {MAX_MB}&nbsp;MB</span>
          </button>
        ) : (
          <form onSubmit={add} className="mt-4 flex flex-col gap-5">
            <div className="flex flex-wrap items-center gap-3 rounded-xl bg-surface px-4 py-3 text-sm">
              <Icon d={ICONS.file} /><span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{draft.file.name} <span className="text-ink-muted">· {sizeText(draft.file.size)}</span></span>
              <Button size="sm" onClick={() => input.current?.click()}>Change</Button>
            </div>
            <label className={LABEL}>Name families see<input className={FIELD} value={draft.name} maxLength={80} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></label>
            <fieldset className="m-0 border-0 p-0">
              <legend className="p-0 text-[13px] text-ink-muted">What is it?</legend>
              <div className="mt-1.5 grid grid-cols-2 gap-2 max-sm:grid-cols-1">
                {FILE_KINDS.map((k) => (
                  <label key={k.kind} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 ${draft.kind === k.kind ? 'border-brand bg-[#f5f6fe]' : 'border-line bg-panel'}`}>
                    <input type="radio" name="kind" checked={draft.kind === k.kind} onChange={() => setDraft({ ...draft, kind: k.kind })} className="m-0 h-5 w-5 flex-none accent-brand" />
                    <span><span className="block text-[15px] font-semibold">{k.kind}</span><span className="mt-0.5 block text-[13px] text-ink-muted">{k.about}</span></span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="flex flex-wrap gap-4">
              <label className={LABEL + ' flex-[1_1_220px]'}>Who can see it
                <select className={FIELD} value={draft.student} onChange={(e) => setDraft({ ...draft, student: e.target.value })}>
                  <option value="">{draft.kind === 'Work sample' ? 'Choose a student' : 'Everyone in the class'}</option>
                  {roster.map((s) => <option key={s.name} value={s.name}>Only {s.name}’s family</option>)}
                </select>
              </label>
              {draft.kind === 'Assignment' && <label className={LABEL + ' flex-[1_1_180px]'}>Due (optional)<input type="date" className={FIELD} min={TODAY} max={TERMS.spring[1]} value={draft.due} onChange={(e) => setDraft({ ...draft, due: e.target.value })} /></label>}
            </div>
            <div className="flex flex-wrap gap-2"><Button type="submit" variant="primary" disabled={busy}>{busy ? 'Adding' : 'Add file'}</Button><Button variant="ghost" onClick={() => setDraft(null)}>Cancel</Button></div>
          </form>
        )}
        <p className="mt-4 mb-0 text-[13px] text-ink-muted">In this prototype, files stay in this browser and aren’t sent anywhere.</p>
      </Card>
      <Card>
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3"><h2 className={H2}>Shared files</h2><ButtonLink href={classPath(cls.name) + '#resources'} size="sm">See the parent page</ButtonLink></div>
        {files.map((f) => (
          <div key={f.id} className={ROW}>
            <span className={'min-w-0 ' + (removing === f.id ? 'flex-[1_1_280px]' : 'flex-1')}>
              <span className="block text-[15px] font-medium [overflow-wrap:anywhere]">{f.name}</span>
              <span className="mt-0.5 block text-[13px] text-ink-muted">{[f.kind, f.student ? 'Only ' + first(f.student) + '’s family' : 'Whole class', f.due ? 'Due ' + dayText(f.due) : '', sizeText(f.size), shortDay(f.date)].filter(Boolean).join(' · ')}</span>
            </span>
            {removing === f.id
              ? <span className="flex items-center gap-2"><span className="text-sm">Remove this?</span><Button size="sm" onClick={() => remove(f)}>Remove</Button><Button size="sm" variant="ghost" onClick={() => setRemoving('')}>Keep</Button></span>
              : <span className="-mr-3.5 flex"><Button size="sm" variant="ghost" aria-label={'Download ' + f.name} onClick={() => download(f)}>Download</Button><Button size="sm" variant="ghost" aria-label={'Remove ' + f.name} onClick={() => setRemoving(f.id)}>Remove</Button></span>}
          </div>
        ))}
        {[['syllabus', 'Syllabus, fall 2026', 'Syllabus'], ['recap', 'Weekly recap', 'Made from your updates'], ['supplies', 'Supply list', 'Handout']].map(([id, name, about]) => (
          <div key={id} className={ROW}>
            <span className="min-w-0 flex-1"><span className="block text-[15px] font-medium">{name}</span><span className="mt-0.5 block text-[13px] text-ink-muted">{about} · Whole class</span></span>
            <DcLink href={docHref(id, cls.name)} className="-mr-3.5 inline-flex min-h-9 items-center px-3.5 max-sm:min-h-11 text-[13px] font-medium text-brand-ink no-underline">Open</DcLink>
          </div>
        ))}
      </Card>
    </>
  );
}
