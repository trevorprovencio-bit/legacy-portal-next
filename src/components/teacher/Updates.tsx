'use client';
// Class updates: what the class did, with photos. Each one shows on the class page, on Home and in the charter packet.
import { useRef, useState, type FormEvent } from 'react';
import { useShared } from '@/components/Saved';
import { Button, ButtonLink, Card, Icon, ICONS } from '@/components/ui';
import { TODAY, shortDay } from '@/lib/co-op-dates';
import { PHOTO_TYPES, accept, problemWith, putFile, removeFile } from '@/lib/file-store';
import { classPath } from '@/lib/routes';
import { keepDraft, newId, notice, type Shared } from '@/lib/shared';
import { share } from '@/lib/store';
import { classNow, postsOf, savePosts, teacherNow, type Photo, type Post } from '@/lib/teaching';
import StoredPhoto, { PostPhotos } from './StoredPhoto';
import TeacherShell, { FIELD, H2, LABEL, useFlash } from './TeacherShell';

const MAX_PHOTOS = 6;

export default function Updates() {
  const cls = classNow(useShared());
  return <TeacherShell active="updates" title="Class updates" sub="Tell families what the class did. A few sentences is plenty." pickClass><Board key={cls.name} /></TeacherShell>;
}

const Problem = ({ text }: { text: string }) => <p id="update-problem" role="alert" className="m-0 -mt-2 text-sm text-[#a8322a]">{text}</p>;

type Draft = { id?: string; title: string; body: string; photos: Photo[] };
const BLANK: Draft = { title: '', body: '', photos: [] };

function Board() {
  const d = useShared(), flash = useFlash(), cls = classNow(d), posts = postsOf(d, cls.name);
  // A new update is kept as it's typed. Photos and edits to a posted update last until the page closes.
  const kept = 'update-' + cls.name, [own, setOwn] = useState<Draft>(BLANK);
  // The new update's photos wait here while a posted one is being edited.
  const [aside, setAside] = useState<Photo[]>([]);
  const draft: Draft = own.id ? own : { ...own, title: d.drafts?.[kept + '-title'] ?? '', body: d.drafts?.[kept + '-body'] ?? '' };
  const setDraft = (next: Draft) => {
    setOwn(next);
    if (!next.id) share((s: Shared) => keepDraft(kept + '-body', next.body)({ ...s, ...keepDraft(kept + '-title', next.title)(s) }));
  };
  const [removing, setRemoving] = useState(''), [missing, setMissing] = useState('');
  const form = useRef<HTMLFormElement>(null), files = useRef<HTMLInputElement>(null);
  const old = posts.find((p) => p.id === draft.id);
  const isOld = (p: Photo) => !!old?.photos?.some((x) => x.id === p.id);

  const addPhotos = async (list: File[]) => {
    const room = MAX_PHOTOS - draft.photos.length, added: Photo[] = [];
    let problem = list.length > room ? 'An update can have up to ' + MAX_PHOTOS + ' photos.' : '';
    for (const [i, file] of list.slice(0, room).entries()) {
      const bad = problemWith(file, PHOTO_TYPES);
      if (bad) { problem = bad; continue; }
      const id = newId('photo') + '-' + i;
      try { await putFile(id, file); added.push({ id, name: file.name }); } catch { problem = file.name + ' couldn’t be saved in this browser.'; }
    }
    setOwn((x) => ({ ...x, photos: [...x.photos, ...added] }));
    if (problem) flash(problem, true);
  };
  const dropPhoto = (p: Photo) => { if (!isOld(p)) removeFile(p.id); setDraft({ ...draft, photos: draft.photos.filter((x) => x.id !== p.id) }); };
  const dropAdded = () => draft.photos.filter((p) => !isOld(p)).forEach((p) => removeFile(p.id));
  /** Leaves an edit and goes back to the new update, as it was. */
  const backToNew = () => { setOwn({ ...BLANK, photos: aside }); setAside([]); setMissing(''); };
  const cancel = () => { dropAdded(); backToNew(); };

  const post = (e: FormEvent) => {
    e.preventDefault();
    const title = draft.title.trim(), body = draft.body.trim();
    if (!title || !body) { setMissing(title ? 'body' : 'title'); form.current?.querySelector<HTMLElement>(title ? 'textarea' : 'input')?.focus(); return; }
    setMissing('');
    old?.photos?.filter((p) => !draft.photos.some((x) => x.id === p.id)).forEach((p) => removeFile(p.id));
    share((s: Shared) => {
      const list = postsOf(s, cls.name), photos = draft.photos.length ? draft.photos : undefined;
      if (draft.id) return savePosts(s, cls.name, list.map((p) => (p.id === draft.id ? { ...p, title, body, photos } : p)));
      const fresh: Post = { id: newId('post'), date: TODAY, at: Date.now(), title, body, photos };
      return { ...savePosts(s, cls.name, [fresh, ...list]), ...notice(s, { title: teacherNow(s) + ' posted an update', sub: cls.name + ' · ' + title, href: classPath(cls.name) }) };
    });
    if (draft.id) backToNew(); else setDraft(BLANK);
    flash(draft.id ? 'Update saved' : 'Posted. Families can see it now');
  };
  const edit = (p: Post) => { if (draft.id) dropAdded(); else setAside(draft.photos); setMissing(''); setDraft({ id: p.id, title: p.title, body: p.body, photos: p.photos ?? [] }); form.current?.scrollIntoView({ block: 'center' }); form.current?.querySelector('input')?.focus({ preventScroll: true }); };
  const remove = (p: Post) => {
    p.photos?.forEach((x) => removeFile(x.id));
    share((s: Shared) => savePosts(s, cls.name, postsOf(s, cls.name).filter((x) => x.id !== p.id)));
    if (draft.id === p.id) cancel();
    setRemoving(''); flash('Update deleted');
  };

  return (
    <>
      <Card>
        <form ref={form} onSubmit={post} className="flex flex-col gap-4" aria-label={draft.id ? 'Edit update' : 'New update'}>
          <h2 className={H2}>{draft.id ? 'Edit update' : 'New update'}</h2>
          <label className={LABEL}>Title<input className={FIELD} aria-invalid={missing === 'title' || undefined} aria-describedby={missing === 'title' ? 'update-problem' : undefined} value={draft.title} maxLength={80} onChange={(e) => { setMissing(''); setDraft({ ...draft, title: e.target.value }); }} placeholder="e.g. We built paper boats" /></label>
          {missing === 'title' && <Problem text="Add a title first." />}
          <label className={LABEL}>Message<textarea className={FIELD + ' py-3 leading-normal'} rows={4} aria-invalid={missing === 'body' || undefined} aria-describedby={missing === 'body' ? 'update-problem' : undefined} value={draft.body} onChange={(e) => { setMissing(''); setDraft({ ...draft, body: e.target.value }); }} placeholder="What the class did, and anything to bring next time" /></label>
          {missing === 'body' && <Problem text="Write a message first." />}
          {draft.photos.length > 0 && (
            <div className="grid max-w-[600px] grid-cols-3 gap-3">
              {draft.photos.map((p) => (
                <span key={p.id} className="relative block"><StoredPhoto photo={p} />
                  <button type="button" aria-label={'Remove ' + p.name} onClick={() => dropPhoto(p)} className="absolute top-1.5 right-1.5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-0 bg-ink/80 text-white"><Icon d={ICONS.close} size={16} strokeWidth={2.2} /></button></span>
              ))}
            </div>
          )}
          <input ref={files} type="file" multiple accept={accept(PHOTO_TYPES)} aria-label="Photos" hidden onChange={(e) => { const list = [...(e.target.files ?? [])]; e.target.value = ''; void addPhotos(list); }} />
          <div className="flex flex-wrap items-center gap-2">
            <Button type="submit" variant="primary">{draft.id ? 'Save changes' : 'Post update'}</Button>
            <Button onClick={() => files.current?.click()} disabled={draft.photos.length >= MAX_PHOTOS}><Icon d={ICONS.plus} size={16} strokeWidth={2} />Add photos</Button>
            {draft.id && <Button variant="ghost" onClick={cancel}>Cancel</Button>}
            {!draft.id && (draft.title || draft.body) && <span className="text-sm text-ink-muted">Not posted yet. Your draft is saved.</span>}
          </div>
        </form>
      </Card>
      <Card>
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3"><h2 className={H2}>Posted</h2><ButtonLink href={classPath(cls.name)} size="sm">See the parent page</ButtonLink></div>
        {posts.map((p) => (
          <article key={p.id} className="border-0 border-t border-solid border-[#eef0f3] py-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className={'min-w-0 ' + (removing === p.id ? 'flex-[1_1_320px]' : 'flex-1')}>
                <p className="m-0 text-[13px] text-ink-muted">{shortDay(p.date)}</p>
                <h3 className="mt-1 mb-0 text-base font-semibold [overflow-wrap:anywhere]">{p.title}</h3>
              </div>
              {removing === p.id
                ? <span className="flex items-center gap-2"><span className="text-sm">Delete this?</span><Button size="sm" onClick={() => remove(p)}>Delete</Button><Button size="sm" variant="ghost" onClick={() => setRemoving('')}>Keep</Button></span>
                : <span className="-mr-3.5 flex"><Button size="sm" variant="ghost" aria-label={'Edit ' + p.title} onClick={() => edit(p)}>Edit</Button><Button size="sm" variant="ghost" aria-label={'Delete ' + p.title} onClick={() => setRemoving(p.id)}>Delete</Button></span>}
            </div>
            <p className="mt-2 mb-0 max-w-[640px] text-[15px] leading-relaxed whitespace-pre-line text-ink-muted [overflow-wrap:anywhere]">{p.body}</p>
            <PostPhotos photos={p.photos} />
          </article>
        ))}
        {!posts.length && <p className="m-0 text-[15px] text-ink-muted">Nothing posted yet. Your first update will show here.</p>}
      </Card>
    </>
  );
}
