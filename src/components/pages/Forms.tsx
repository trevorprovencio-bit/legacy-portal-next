'use client';
// Birthday package and scholarship forms (sample). What's sent shows on the family's record in Admin.
import { useState, type FormEvent } from 'react';
import { useShared } from '@/components/Saved';
import withQuery from '@/components/WithQuery';
import { Button, ButtonLink, Card } from '@/components/ui';
import { coop } from '@/lib/data';
import { TODAY, YEAR, dayText } from '@/lib/co-op-dates';
import { keepDraft, type Shared } from '@/lib/shared';
import { share } from '@/lib/store';
import { kidsOf } from '@/lib/timetable';
import Shell, { FIELD } from './Shell';

const LABEL = 'block text-[13px] text-ink-muted';
const { birthdayPackages: PACKAGES, scholarshipHelp: HELP } = coop;

function Forms({ query }: { query: Record<string, string> }) {
  const birthday = query.form !== 'scholarship', d = useShared(), kids = kidsOf(d);
  const [sent, setSent] = useState('');
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget), v = (k: string) => String(f.get(k) ?? '').trim();
    const about = birthday ? [v('kid'), v('package'), dayText(v('date')), v('guests') + ' guests'].join(' · ') : [v('kid'), v('help')].join(' · ');
    share((d: Shared) => ({ forms: [...(d.forms ?? []), { form: birthday ? 'Birthday package' : 'Scholarship application', about, note: v(birthday ? 'note' : 'why') || undefined }] }));
    if (!birthday) share(keepDraft('scholarship', ''));
    setSent(about); window.scrollTo(0, 0);
  };
  return (
    <Shell active="resources" title={birthday ? 'Birthday package' : 'Scholarship application'} sub={birthday ? 'Celebrate on campus. The office confirms the date and adds the cost to your balance.' : 'Help with class fees for the spring semester. Only the office sees your answers.'}>
      {sent ? (
        <Card className="max-w-[560px]">
          <h2 className="m-0 text-[22px] font-medium">{birthday ? 'Your request is in' : 'Your application is in'}</h2>
          <p className="mt-2 mb-0 text-[15px] text-ink-muted">{sent}. The office will reply in Messages.</p>
          <div className="mt-6 flex flex-wrap gap-2"><ButtonLink href="/resources" variant="primary">Back to Resources</ButtonLink><Button onClick={() => setSent('')}>Send another</Button></div>
        </Card>
      ) : (
        <Card className="max-w-[560px]">
          <form onSubmit={submit} className="flex flex-col gap-4">
            <label className={LABEL}>Student<select name="kid" className={FIELD}>{kids.map((k) => <option key={k.name}>{k.name}</option>)}</select></label>
            {birthday ? <>
              <label className={LABEL}>Package<select name="package" className={FIELD}>{PACKAGES.map((p) => <option key={p}>{p}</option>)}</select></label>
              <div className="flex flex-wrap gap-4">
                <label className={LABEL + ' flex-[1_1_180px]'}>Date<input name="date" type="date" required min={TODAY} max={YEAR.last} className={FIELD} /></label>
                <label className={LABEL + ' flex-[1_1_120px]'}>Guests<input name="guests" type="number" required min={1} max={40} defaultValue={12} className={FIELD} /></label>
              </div>
              <label className={LABEL}>Allergies or requests (optional)<input name="note" className={FIELD} /></label>
            </> : <>
              <label className={LABEL}>Help you need<select name="help" className={FIELD}>{HELP.map((h) => <option key={h}>{h}</option>)}</select></label>
              <label className={LABEL}>Tell us about your situation<textarea name="why" required data-need="Tell us a little about why." rows={5} value={d.drafts?.scholarship ?? ''} onChange={(e) => share(keepDraft('scholarship', e.target.value))} className={FIELD + ' py-3'} /></label>
            </>}
            <Button type="submit" variant="primary" size="lg">{birthday ? 'Send request' : 'Send application'}</Button>
          </form>
        </Card>
      )}
    </Shell>
  );
}
export default withQuery(Forms);
