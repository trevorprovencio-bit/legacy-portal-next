'use client';
// Payouts: what's coming, what's been paid, and how class fees add up. Admin > Teacher payouts shows the same amounts.
import { useShared } from '@/components/Saved';
import { Badge, Button, Card } from '@/components/ui';
import { TODAY, dayText, longDay } from '@/lib/co-op-dates';
import { coop } from '@/lib/data';
import { money } from '@/lib/family-bill';
import { pdf, saveBlob } from '@/lib/files';
import type { Shared } from '@/lib/shared';
import { share } from '@/lib/store';
import { NEXT_PAYOUT, payoutsOf, teach, teacherNow } from '@/lib/teaching';
import TeacherShell, { H2, ROW, useFlash } from './TeacherShell';

export default function Payouts() {
  return <TeacherShell active="payouts" title="Payouts" sub="Families pay the co-op once. Your class fees go to your bank account once a month."><Money /></TeacherShell>;
}

function Money() {
  const d = useShared(), flash = useFlash(), teacher = teacherNow(d), p = payoutsOf(d, teacher);
  const connect = () => { share((s: Shared) => teach(s, { connected: [...(s.teaching?.connected ?? []), teacher] })); flash('Payouts are set up'); };
  const statement = () => {
    const page: [number, string, number?][] = [[22, 'Payout statement', 1], [12, teacher + ' - Cedar Grove Co-op'], [12, 'Fall 2026, as of ' + longDay(TODAY).split(', ')[1] + ', ' + TODAY.slice(0, 4)], [12, ' '], [14, 'Class fees', 1],
      ...p.classes.map((c): [number, string] => [11, c.name + ': ' + c.students + ' students x ' + money(c.price) + ' = ' + money(c.total)]), [12, ' '], [14, 'Paid to you', 1],
      ...(p.history.length ? p.history.map((x): [number, string] => [11, dayText(x.date) + ': ' + money(x.amt)]) : [[11, 'Nothing yet'] as [number, string]]), [12, ' '],
      [12, 'Paid so far: ' + money(p.paid), 1], [12, (p.connected ? 'Next payout, ' + dayText(NEXT_PAYOUT) : 'Waiting for payout setup') + ': ' + money(p.next), 1], [12, 'Not paid by families yet: ' + money(p.unpaid)], [10, ' '], [10, 'Sample document for the prototype']];
    saveBlob(new Blob([pdf([page])], { type: 'application/pdf' }), 'payout-statement-fall-2026.pdf');
  };
  const tiles = [
    { label: p.connected ? 'Next payout · ' + dayText(NEXT_PAYOUT) : 'Waiting for you', value: money(p.next), note: '' },
    { label: 'Paid this semester', value: money(p.paid), note: '' },
    { label: 'Not paid by families yet', value: money(p.unpaid), note: p.unpaid ? 'Added to a payout once it’s paid' : 'Everyone has paid' },
  ];
  return (
    <>
      {!p.connected && (
        <Card className="flex flex-wrap items-center gap-5">
          <div className="min-w-0 flex-[1_1_340px]">
            <h2 className={H2}>Set up payouts to get {money(p.next)}</h2>
            <p className="mt-2 mb-0 text-[15px] leading-normal text-ink-muted">{p.invited ? coop.office.owner.split(' ')[0] + ' sent you an invite. ' : ''}You’ll add your bank details with the payments provider. The co-op never sees them. This prototype skips that step, so there is nothing to type in.</p>
          </div>
          <Button variant="primary" onClick={connect}>Set up payouts</Button>
        </Card>
      )}
      <div className="grid grid-cols-3 gap-4 max-sm:grid-cols-1">
        {tiles.map((t) => (
          <Card key={t.label} style={{ padding: 20 }}>
            <p className="m-0 text-[13px] text-ink-muted">{t.label}</p>
            <p className="mt-2 mb-0 text-[26px] font-medium tracking-[-0.02em]">{t.value}</p>
            {t.note && <p className="mt-1 mb-0 text-[13px] text-ink-muted">{t.note}</p>}
          </Card>
        ))}
      </div>
      <Card>
        <h2 className={H2 + ' mb-3.5'}>Class fees this semester</h2>
        {p.classes.map((c) => (
          <div key={c.name} className={ROW}>
            <span className="min-w-0 flex-1"><span className="block text-[15px] font-medium">{c.name}</span><span className="mt-0.5 block text-[13px] text-ink-muted">{c.students} students at {money(c.price)}</span></span>
            <span className="text-[15px] font-medium tabular-nums">{money(c.total)}</span>
          </div>
        ))}
        {p.classes.length > 1 && <div className={ROW + ' font-semibold'}><span className="flex-1 text-[15px]">Total</span><span className="text-[15px] tabular-nums">{money(p.total)}</span></div>}
      </Card>
      <Card>
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3"><h2 className={H2}>Paid to you</h2><Button size="sm" onClick={statement}>Download statement</Button></div>
        {p.history.map((x) => (
          <div key={x.date} className={ROW}>
            <span className="flex-1 text-[15px]">{dayText(x.date)}</span><Badge tone="success">Paid</Badge><span className="w-24 text-right text-[15px] font-medium tabular-nums">{money(x.amt)}</span>
          </div>
        ))}
        {!p.history.length && <p className="m-0 text-[15px] text-ink-muted">{p.connected ? 'Your first payout arrives ' + dayText(NEXT_PAYOUT) + '.' : 'Nothing yet. Payouts start once you set them up.'}</p>}
      </Card>
    </>
  );
}
