'use client';
// Joining as a new family: the parents, the kids, then home and emergency details. Three short steps.
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import type { Shared } from '@/lib/shared';
import { StepTrail } from '@/lib/step-trail';
import { useRouter } from 'next/navigation';
import DcLink from '@/components/DcLink';
import { useShared } from '@/components/Saved';
import { Button, Card, Icon, ICONS } from '@/components/ui';
import { BLANK_JOIN, BLANK_KID, BLANK_PERSON, SAMPLE_JOIN, toFamily, unfinishedStep, type JoinForm, type Person } from '@/lib/new-family';
import { money } from '@/lib/family-bill';
import { regSetup } from '@/lib/spring-catalog';
import { join, loadStore, share } from '@/lib/store';
import { GRADES } from '@/lib/timetable';
import { FIELD } from './Shell';

const LABEL = 'block text-sm font-medium text-ink';
const TEXT_BUTTON = 'min-h-11 cursor-pointer border-0 bg-transparent p-0 font-sans text-sm font-semibold text-brand-ink';
const STEPS = [
  ['Tell us about you', 'We’ll use this to sign you in and keep in touch.'],
  ['Add your kids', 'One membership covers the whole family.'],
  ['Home and emergency contact', 'Teachers see this only if they need it.'],
];

function Field({ label, note, className = '', children }: { label: string; note?: string; className?: string; children: ReactNode }) {
  return <label className={LABEL + ' ' + className}>{label}{note && <span className="font-normal text-ink-muted"> {note}</span>}{children}</label>;
}

const PHONE = '(\\D*\\d){10,}\\D*';
const NEED = { first: 'Enter a first name.', last: 'Enter a last name.', email: 'Enter an email address.', phone: 'Enter a phone number with 10 digits.' };
function PersonFields({ value, set, who }: { value: Person; set: (p: Person) => void; who: '' | 'off' }) {
  const on = (k: keyof Person) => ({ value: value[k], onChange: (e: { target: { value: string } }) => set({ ...value, [k]: e.target.value }), required: true, 'data-need': NEED[k], className: FIELD });
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-x-4 gap-y-5">
        <Field label="First name" className="flex-[1_1_180px]"><input {...on('first')} pattern=".*\S.*" autoComplete={who || 'given-name'} /></Field>
        <Field label="Last name" className="flex-[1_1_180px]"><input {...on('last')} pattern=".*\S.*" autoComplete={who || 'family-name'} /></Field>
      </div>
      <Field label="Email"><input {...on('email')} type="email" autoComplete={who || 'email'} /></Field>
      <Field label="Mobile phone" note="for shift reminders and pickup"><input {...on('phone')} type="tel" pattern={PHONE} autoComplete={who || 'tel'} /></Field>
    </div>
  );
}

export default function Join() {
  const router = useRouter(), setup = regSetup(useShared()), fee = setup.membership;
  const { joinDraft } = useShared(), step = joinDraft?.step ?? 0, form = joinDraft?.form ?? BLANK_JOIN, [error, setError] = useState('');
  // Kept as it's typed, so a closed tab or a reload loses nothing.
  const setForm = (next: JoinForm) => share({ joinDraft: { step, form: next } });
  const setStep = (n: number) => share((d: Shared) => ({ joinDraft: { step: n, form: d.joinDraft?.form ?? BLANK_JOIN } }));
  const joined = useRef(false);
  useEffect(() => () => { if (joined.current) share({ joinDraft: undefined }); }, []);
  const heading = useRef<HTMLHeadingElement>(null), moved = useRef(false);
  useEffect(loadStore, []); // the fee and the approval setting are Admin's
  // On each new step, start at the top and let screen readers hear its title.
  useEffect(() => { if (moved.current) { heading.current?.focus(); window.scrollTo(0, 0); } }, [step]);
  const show = (n: number) => { moved.current = true; setError(''); setStep(n); };
  // The browser's Back button goes back one step, not off the form.
  const trail = useRef<StepTrail>(null);
  useEffect(() => { const t = new StepTrail((s) => { moved.current = true; setError(''); share((d: Shared) => ({ joinDraft: { step: Math.min(2, Math.max(0, +s || 0)), form: d.joinDraft?.form ?? BLANK_JOIN } })); }); trail.current = t; return () => t.stop(); }, []);
  const go = (n: number) => { trail.current?.push(String(step), String(n)); show(n); };
  const back = () => { if (!trail.current?.back()) go(step - 1); };
  const kid = (i: number, patch: Partial<JoinForm['kids'][number]>) => { setError(''); setForm({ ...form, kids: form.kids.map((k, j) => (j === i ? { ...k, ...patch } : k)) }); };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const names = form.kids.map((k) => k.name.trim().toLowerCase());
    if (step === 1 && new Set(names).size < names.length) return setError('Two kids have the same first name. Add a middle initial so teachers can tell them apart.');
    if (step < 2) return go(step + 1);
    // The browser's Forward button can skip a step, so every step is checked before the family joins.
    const missed = unfinishedStep(form);
    if (missed >= 0) {
      if (missed !== step) go(missed);
      return setError('Something is missing on this page. Fill it in, then continue.');
    }
    joined.current = true;
    join(toFamily(form, setup.approval ? 'waiting' : undefined));
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-surface text-ink">
      <header className="flex min-h-16 items-center justify-between gap-4 border-0 border-b border-solid border-line bg-panel px-5 sm:px-10">
        <span className="flex items-center gap-2.5 text-sm font-medium"><span aria-hidden="true" className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink text-[11px] font-bold text-white">CG</span>Cedar Grove Co-op</span>
        <DcLink href="/sign-in" className="inline-flex min-h-11 items-center text-sm font-semibold text-brand-ink no-underline">Sign in</DcLink>
      </header>
      <main className="mx-auto max-w-[560px]" style={{ padding: '48px 20px 96px' }}>
        <p className="m-0 text-sm text-ink-muted">Step {step + 1} of 3</p>
        <div aria-hidden="true" className="mt-3 flex gap-1.5">{STEPS.map((_, i) => <span key={i} className={'h-1.5 flex-1 rounded-full ' + (i <= step ? 'bg-brand' : 'bg-line')} />)}</div>
        <h1 ref={heading} tabIndex={-1} className="mt-8 mb-0 text-[28px] font-medium tracking-[-0.015em] outline-none">{STEPS[step][0]}</h1>
        <p className="mt-2 mb-0 text-base text-ink-muted">{STEPS[step][1]}</p>
        <form onSubmit={submit} className="mt-7">
          {step === 0 && <>
            <Card className="max-sm:p-5"><PersonFields value={form.you} set={(you) => setForm({ ...form, you })} who="" /></Card>
            {form.other ? (
              <Card className="mt-4 max-sm:p-5">
                <div className="mb-3 flex items-center justify-between"><h2 className="m-0 text-[18px] font-medium">Second parent</h2><button type="button" className={TEXT_BUTTON} onClick={() => setForm({ ...form, other: null })}>Remove</button></div>
                <PersonFields value={form.other} set={(other) => setForm({ ...form, other })} who="off" />
              </Card>
            ) : <Button className="mt-4 w-full" onClick={() => setForm({ ...form, other: { ...BLANK_PERSON, last: form.you.last } })}><Icon d={ICONS.plus} size={16} strokeWidth={2} />Add a second parent</Button>}
          </>}
          {step === 1 && <>
            {form.kids.map((k, i) => (
              <Card key={i} className={'max-sm:p-5 ' + (i ? 'mt-4' : '')}>
                {form.kids.length > 1 && <div className="mb-3 flex items-center justify-between"><h2 className="m-0 text-[18px] font-medium">{k.name.trim() || 'Child ' + (i + 1)}</h2><button type="button" aria-label={'Remove ' + (k.name.trim() || 'child ' + (i + 1))} className={TEXT_BUTTON} onClick={() => { setError(''); setForm({ ...form, kids: form.kids.filter((_, j) => j !== i) }); }}>Remove</button></div>}
                <div className="flex flex-wrap gap-x-4 gap-y-5">
                  <Field label="First name" className="flex-[1_1_180px]"><input value={k.name} onChange={(e) => kid(i, { name: e.target.value })} required data-need="Enter a first name." pattern=".*\S.*" autoComplete="off" className={FIELD} /></Field>
                  <Field label="Grade" className="flex-[1_1_180px]"><select value={k.grade} onChange={(e) => kid(i, { grade: e.target.value })} required data-need="Choose a grade." className={FIELD}><option value="" disabled>Choose a grade</option>{GRADES.map((g) => <option key={g}>{g}</option>)}</select></Field>
                  <Field label="Allergies or medical notes" note="(optional)" className="flex-[1_1_100%]"><input value={k.notes} onChange={(e) => kid(i, { notes: e.target.value })} autoComplete="off" className={FIELD} /></Field>
                </div>
              </Card>
            ))}
            <Button className="mt-4 w-full" onClick={() => setForm({ ...form, kids: [...form.kids, BLANK_KID] })}><Icon d={ICONS.plus} size={16} strokeWidth={2} />Add another child</Button>
          </>}
          {step === 2 && (
            <Card className="flex flex-col gap-5 max-sm:p-5">
              <Field label="Home address"><input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required data-need="Enter your home address." pattern=".*\S.*" autoComplete="street-address" className={FIELD} /></Field>
              <Field label="Emergency contact" note="someone besides a parent"><input value={form.contact.name} onChange={(e) => setForm({ ...form, contact: { ...form.contact, name: e.target.value } })} required data-need="Enter a name." pattern=".*\S.*" autoComplete="off" placeholder="Name" className={FIELD} /></Field>
              <Field label="Their phone"><input value={form.contact.phone} onChange={(e) => setForm({ ...form, contact: { ...form.contact, phone: e.target.value } })} required data-need={NEED.phone} pattern={PHONE} type="tel" autoComplete="off" className={FIELD} /></Field>
            </Card>
          )}
          {error && <p role="alert" className="mt-4 mb-0 text-sm text-[#a8322a]">{error}</p>}
          <div className="mt-6 flex gap-3">
            {step > 0 && <Button size="lg" onClick={back}>Back</Button>}
            <Button type="submit" variant="primary" size="lg" className="flex-1">{step < 2 ? 'Continue' : 'Join Cedar Grove'}</Button>
          </div>
          {step === 2 && <p className="mt-4 mb-0 text-center text-sm text-ink-muted">{setup.approval && 'The office approves new families before they register for classes. '}Nothing to pay now. The {money(fee).replace('.00', '')} membership is paid when you register.</p>}
        </form>
        <p className="mt-10 mb-0 text-center text-sm text-ink-muted">
          This is a demo, so please use made-up details. They stay in this browser{joinDraft && ', and what you type is kept if you leave'}.
          {step === 0 && <><br /><button type="button" className={TEXT_BUTTON} onClick={() => setForm(SAMPLE_JOIN)}>Fill in a sample family</button></>}
          {joinDraft && <><br /><button type="button" className={TEXT_BUTTON} onClick={() => { moved.current = true; setError(''); share({ joinDraft: undefined }); }}>Clear the form</button></>}
        </p>
      </main>
    </div>
  );
}
