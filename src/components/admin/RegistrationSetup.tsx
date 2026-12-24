'use client';
// Admin > Registration setup. When spring registration is open, what it costs and how families can pay.
import { useState } from 'react';
import { useShared } from '@/components/Saved';
import { ButtonLink } from '@/components/ui';
import { YEAR, coopDates, dayText } from '@/lib/co-op-dates';
import { decide, waitingOf } from '@/lib/approval';
import { familyCount, storedFamilies } from '@/lib/families';
import { regIsOpen, regSetup } from '@/lib/spring-catalog';
import type { Shared } from '@/lib/shared';
import { share } from '@/lib/store';
import { Field, Tiles, Title, Toggle, type Flash } from './ui';

export default function RegistrationSetup({ flash, registered }: { flash: Flash; registered: number }) {
  const d = useShared(), now = regSetup(d), members = familyCount(d), waiting = waitingOf(d).length;
  const [draft, setDraft] = useState<{ open: boolean; charter: boolean; approval: boolean; closes: string; membership: string; buyout: string } | null>(null);
  const v = draft ?? { ...now, membership: String(now.membership), buyout: String(now.buyout) };
  const edit = (patch: Partial<typeof v>) => setDraft({ ...v, ...patch });
  const save = () => {
    const membership = Number(v.membership), buyout = Number(v.buyout);
    if (!v.closes || v.closes < YEAR.first || v.closes > YEAR.last) return flash('Pick a closing day in this school year', true);
    if (!v.membership.trim() || !v.buyout.trim() || !(membership >= 0) || !(buyout >= 0)) return flash('Enter a number for each fee', true);
    share((s: Shared) => {
      const dates = coopDates(s), old = dates.find((x) => x.id === 'closes');
      const closes = { id: 'closes', title: 'Spring registration closes', type: 'deadline' as const, time: '11:59 PM', about: 'Renew your membership and choose spring classes.', href: '/registration', cta: 'Register now', ...old, date: v.closes };
      // With approval off nobody is left waiting, so the families in line are approved.
      const approved = v.approval ? {} : waitingOf(s).reduce<Partial<Shared>>((done, r) => ({ ...done, ...decide({ ...s, ...done }, r, 'approved', storedFamilies({ ...s, ...done })) }), {});
      return { ...approved, regSetup: { open: v.open, charter: v.charter, approval: v.approval, membership, buyout }, dates: [...dates.filter((x) => x.id !== 'closes'), closes] };
    });
    setDraft(null);
    flash(!v.approval && waiting ? 'Saved · ' + waiting + (waiting === 1 ? ' waiting family was approved' : ' waiting families were approved') : 'Saved · parents see the new settings now');
  };
  return (
    <>
      <Title title="Registration setup" sub="Settings for spring 2027 registration.">
        <ButtonLink href="/registration">See what parents see</ButtonLink>
      </Title>
      <Tiles items={[
        { label: 'Status', value: regIsOpen(d) ? 'Open' : 'Closed', note: now.open ? 'Closes ' + dayText(now.closes) : 'Turned off', tone: regIsOpen(d) ? '#1d6b3a' : '#b3261e' },
        { label: 'Families registered', value: String(registered), note: 'of ' + members },
        { label: 'Still to register', value: String(members - registered) },
      ]} />
      <section className="card">
        <h2 className="text-lg">Settings</h2>
        <div className="mt-3"><Toggle label="Registration is open" note="When this is off, parents can see their picks but can't register." on={v.open} onChange={(open) => edit({ open })} /></div>
        <div className="mt-2"><Toggle label="The office approves new families first" note={!v.approval && waiting ? 'When this is off, new families can register right away. Saving also approves the ' + (waiting === 1 ? 'family' : waiting + ' families') + ' waiting now.' : 'A family that joins online can register once you approve them in Family records. When this is off, they can register right away.'} on={v.approval} onChange={(approval) => edit({ approval })} /></div>
        <div className="mt-2 flex flex-wrap gap-3">
          <Field label="Last day to register"><input className="input" type="date" min={YEAR.first} max={YEAR.last} value={v.closes} onChange={(e) => edit({ closes: e.target.value })} /></Field>
          <Field label="Family membership ($)"><input className="input" inputMode="decimal" value={v.membership} onChange={(e) => edit({ membership: e.target.value })} /></Field>
          <Field label="Volunteer shift buy-out ($)"><input className="input" inputMode="decimal" value={v.buyout} onChange={(e) => edit({ buyout: e.target.value })} /></Field>
        </div>
        <div className="mt-3"><Toggle label="Families can bill classes to a charter school" on={v.charter} onChange={(charter) => edit({ charter })} /></div>
        <p className="muted text-[13px]" style={{ marginTop: 8 }}>The last day is also the “Spring registration closes” date on the calendar.</p>
        <div className="mt-5 flex gap-2">
          <button type="button" className="btn btn-primary" onClick={save} disabled={!draft}>Save settings</button>
          {draft && <button type="button" className="btn" onClick={() => setDraft(null)}>Cancel</button>}
        </div>
      </section>
    </>
  );
}
