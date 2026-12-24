'use client';
// Donate (sample). The payment is simulated, like Checkout. Opens until a real address is set in Admin.
import { useState } from 'react';
import { useShared } from '@/components/Saved';
import { familyName, parentNames } from '@/lib/who';
import { Button, Card } from '@/components/ui';
import { TODAY, longDay } from '@/lib/co-op-dates';
import { coop } from '@/lib/data';
import { money } from '@/lib/family-bill';
import { pdf, saveBlob } from '@/lib/files';
import type { Shared } from '@/lib/shared';
import { share } from '@/lib/store';
import Shell, { FIELD } from './Shell';

const { funds: FUNDS, giftAmounts: AMOUNTS } = coop;

export default function Donate() {
  const d = useShared(), given = d.donations ?? [];
  const [amount, setAmount] = useState<number | null>(50);
  const [other, setOther] = useState('');
  const [fund, setFund] = useState(FUNDS[0]);
  const [done, setDone] = useState<{ amt: number; fund: string; receipt: string } | null>(null);
  const amt = amount ?? Math.round((/^\d+(\.\d{1,2})?$/.test(other.trim()) ? Number(other) : 0) * 100) / 100;
  const give = () => {
    setDone({ amt, fund, receipt: 'CG-D' + (101 + given.length) });
    share((d: Shared) => ({ donations: [...(d.donations ?? []), { amt, fund }] }));
    window.scrollTo(0, 0);
  };
  const receipt = () => done && saveBlob(new Blob([pdf([[[22, 'Donation receipt', 1], [11, 'Cedar Grove Co-op - sample document for the prototype'], [11, ' '], [13, 'Receipt ' + done.receipt, 1], [11, familyName(d) + ' family - ' + longDay(TODAY).split(', ')[1] + ', ' + TODAY.slice(0, 4)], [11, 'Amount: ' + money(done.amt)], [11, 'For: ' + done.fund]]])], { type: 'application/pdf' }), 'Donation-receipt-' + done.receipt + '.pdf');
  return (
    <Shell active="none" title="Donate" sub="Gifts pay for scholarships, supplies and books. Every family can use them.">
      {done ? (
        <Card className="max-w-[560px]">
          <h2 className="m-0 text-[22px] font-medium">Thank you, {parentNames(d)[0]}</h2>
          <p className="mt-2 mb-0 text-[15px] text-ink-muted">{money(done.amt)} was given with {d.isNew ? 'the sample card' : coop.family.card.label}. It goes to: {done.fund.toLowerCase()}. Your receipt is {done.receipt}.</p>
          <div className="mt-6 flex flex-wrap gap-2"><Button variant="primary" onClick={receipt}>Download receipt</Button><Button onClick={() => setDone(null)}>Give again</Button></div>
        </Card>
      ) : (
        <Card className="max-w-[560px]">
          <h2 className="m-0 text-lg font-medium">Choose an amount</h2>
          <div role="group" aria-label="Amount" className="mt-4 flex flex-wrap gap-2">
            {AMOUNTS.map((n) => <Button key={n} variant={amount === n ? 'primary' : 'secondary'} aria-pressed={amount === n} onClick={() => setAmount(n)}>${n}</Button>)}
            <Button variant={amount === null ? 'primary' : 'secondary'} aria-pressed={amount === null} onClick={() => setAmount(null)}>Other</Button>
          </div>
          {amount === null && <label className="mt-4 block text-[13px] text-ink-muted">Amount ($)<input autoFocus inputMode="decimal" value={other} onChange={(e) => setOther(e.target.value)} className={FIELD} /></label>}
          <label className="mt-4 block text-[13px] text-ink-muted">What it pays for<select value={fund} onChange={(e) => setFund(e.target.value)} className={FIELD}>{FUNDS.map((f) => <option key={f}>{f}</option>)}</select></label>
          <Button variant="primary" size="lg" className="mt-6 w-full" disabled={amt < 1} onClick={give}>{amt >= 1 ? 'Give ' + money(amt) : 'Enter $1 or more'}</Button>
          <p className="mt-3 mb-0 text-center text-sm text-ink-muted">Paid with {d.isNew ? 'the sample card' : coop.family.card.label}</p>
        </Card>
      )}
    </Shell>
  );
}
