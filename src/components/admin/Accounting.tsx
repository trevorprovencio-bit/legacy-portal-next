'use client';
// Admin > Accounting and invoices. The Carters' lines are the balance and payments they see in the portal.
import { useState, type FormEvent } from 'react';
import { useShared } from '@/components/Saved';
import { Badge } from '@/components/ui';
import { YEAR, TODAY, shortDay } from '@/lib/co-op-dates';
import { accounts, changeFamily, familiesOf, inPortal, nextInvoiceNo, storedInvoices, type InvoiceRow } from '@/lib/families';
import { money } from '@/lib/family-bill';
import { saveBlob } from '@/lib/files';
import { newId, notice, type Shared } from '@/lib/shared';
import { share } from '@/lib/store';
import { Chips, Field, Tiles, Title, type Flash } from './ui';

const TONE = { Paid: 'success', Due: 'warning', 'Past due': 'danger' } as const;
type Filter = 'All' | InvoiceRow['status'];

export default function Accounting({ flash, find: start = '' }: { flash: Flash; find?: string }) {
  const d = useShared(), books = accounts(d), families = familiesOf(d);
  const [filter, setFilter] = useState<Filter>('All');
  const [q, setQ] = useState(start);
  const [undo, setUndo] = useState<{ text: string; run: () => void } | null>(null);
  const [asking, setAsking] = useState(false);
  const [draft, setDraft] = useState<{ family: string; what: string; amt: string; due: string } | null>(null);
  const nameOf = (id: string) => (families.find((f) => f.id === id)?.name ?? id) + ' family';
  const find = q.trim().toLowerCase();
  const rows = books.rows.filter((x) => (filter === 'All' || x.status === filter) && (!find || (nameOf(x.family) + ' ' + x.what + ' ' + x.id).toLowerCase().includes(find)));

  const markPaid = (x: InvoiceRow) => {
    const payment = { id: newId('payment'), amt: x.amt, label: 'Payment recorded by the office', covers: x.covers };
    share((s: Shared) => x.covers
      ? changeFamily(s, x.family, (f) => ({ payments: [...(f.payments ?? []), payment] }))
      : { invoices: storedInvoices(s).map((o) => (o.id === x.id ? { ...o, paid: TODAY } : o)) });
    setUndo({
      text: nameOf(x.family) + ', ' + money(x.amt) + ', is marked as paid.',
      run: () => {
        share((s: Shared) => x.covers
          ? changeFamily(s, x.family, (f) => ({ payments: (f.payments ?? []).filter((p) => p.id !== payment.id) }))
          : { invoices: storedInvoices(s).map((o) => (o.id === x.id ? { ...o, paid: undefined } : o)) });
        setUndo(null);
      },
    });
  };
  // `covers` means the line is on a family's own balance, so they get the reminder in their portal.
  const reminded = (s: Shared, x: InvoiceRow): Partial<Shared> => (x.covers
    ? changeFamily(s, x.family, (f) => ({
      ...(x.order ? { orders: (f.orders ?? []).map((o) => (o.id === x.order ? { ...o, reminded: true } : o)) } : { saved: { ...f.saved, officeReminded: true } }),
      ...notice(f, { title: 'Reminder: ' + money(x.amt) + (x.status === 'Past due' ? ' is past due' : ' is due ' + shortDay(x.due)), sub: 'From the co-op office', href: '/payments' }),
    }))
    : { invoices: storedInvoices(s).map((o) => (o.id === x.id ? { ...o, reminded: true } : o)) });
  const remind = (x: InvoiceRow) => {
    share((s: Shared) => reminded(s, x));
    flash('Reminder sent to the ' + nameOf(x.family));
  };
  const late = books.rows.filter((x) => x.status === 'Past due' && !x.reminded);
  const remindAll = () => {
    share((s: Shared) => late.reduce<Shared>((now, x) => ({ ...now, ...reminded(now, x) }), s));
    setAsking(false);
    flash('Reminders sent for ' + late.length + (late.length === 1 ? ' invoice' : ' invoices'));
  };
  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    const amt = Math.round(Number(draft.amt) * 100) / 100, what = draft.what.trim();
    if (!(amt > 0)) return flash('Enter an amount above zero', true);
    share((s: Shared) => inPortal(draft.family)
      ? changeFamily(s, draft.family, (f) => ({ orders: [...(f.orders ?? []), { id: newId('invoice'), label: what, amt, dueOn: draft.due, no: nextInvoiceNo(s) }], ...notice(f, { title: 'New charge: ' + what, sub: money(amt) + ' · due ' + shortDay(draft.due), href: '/payments' }) }))
      : { invoices: [{ id: nextInvoiceNo(s), family: draft.family, what, amt, due: draft.due }, ...storedInvoices(s)] });
    setDraft(null); setFilter('All'); setQ('');
    flash('Invoice sent to the ' + nameOf(draft.family) + ' · ' + money(amt));
  };
  const exportCsv = () => {
    // A cell that starts with =, +, - or @ would run as a formula in a spreadsheet, so it gets a leading quote.
    const cell = (v: string | number) => '"' + String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""') + '"';
    const lines = [['Invoice', 'Family', 'For', 'Amount', 'Due', 'Status'], ...rows.map((x) => [x.id, nameOf(x.family), x.what, x.amt.toFixed(2), x.due, x.status])];
    saveBlob(new Blob([lines.map((l) => l.map(cell).join(',')).join('\r\n')], { type: 'text/csv' }), 'invoices-dec-2026.csv');
  };

  return (
    <>
      <Title title="Accounting and invoices" sub="What families owe, what they've paid, and new invoices.">
        <span className="flex flex-wrap gap-2 max-sm:grid max-sm:w-full max-sm:grid-cols-2">
          <button type="button" className="btn" onClick={exportCsv} disabled={!rows.length}>Export spreadsheet</button>
          <button type="button" className="btn btn-primary" onClick={() => setDraft({ family: 'carter', what: '', amt: '', due: '2027-01-15' })}>New invoice</button>
        </span>
      </Title>
      <Tiles items={[
        { label: 'Past due', value: money(books.pastDue), note: books.lateFamilies + (books.lateFamilies === 1 ? ' family' : ' families'), tone: books.pastDue ? '#b3261e' : '#1d6b3a' },
        { label: 'Not due yet', value: money(books.upcoming) },
        { label: 'Collected in December', value: money(books.collected), tone: '#1d6b3a' },
      ]} />
      {draft && (
        <form onSubmit={add} className="card mb-6" aria-label="New invoice">
          <h2 className="text-lg">New invoice</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            <Field label="Family"><select className="input" value={draft.family} onChange={(e) => setDraft({ ...draft, family: e.target.value })}>{families.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select></Field>
            <Field label="What it's for"><input className="input" required autoFocus value={draft.what} onChange={(e) => setDraft({ ...draft, what: e.target.value })} placeholder="e.g. Aquarium field trip" /></Field>
            <Field label="Amount ($)"><input className="input" required inputMode="decimal" value={draft.amt} onChange={(e) => setDraft({ ...draft, amt: e.target.value })} /></Field>
            <Field label="Due"><input className="input" required type="date" min={TODAY} max={YEAR.last} value={draft.due} onChange={(e) => setDraft({ ...draft, due: e.target.value })} /></Field>
          </div>
          <div className="mt-5 flex gap-2"><button type="submit" className="btn btn-primary">Send invoice</button><button type="button" className="btn" onClick={() => setDraft(null)}>Cancel</button></div>
        </form>
      )}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Chips label="Status" options={(['All', 'Past due', 'Due', 'Paid'] as Filter[]).map((x) => [x, x])} value={filter} onChange={(v) => { setFilter(v); setAsking(false); }} />
        <input className="input search" aria-label="Search invoices" placeholder="Search invoices" value={q} onChange={(e) => setQ(e.target.value)} style={{ marginTop: 0 }} />
      </div>
      {filter === 'Past due' && late.length > 1 && (
        <div className="mb-4 flex flex-wrap items-center gap-3 text-[15px]">
          {asking
            ? <><span id="remind-what">Send a reminder for all {late.length} past-due invoices?</span><button type="button" autoFocus aria-describedby="remind-what" className="btn btn-primary" onClick={remindAll}>Send reminders</button><button type="button" className="btn" onClick={() => setAsking(false)}>Cancel</button></>
            : <button type="button" className="btn" onClick={() => setAsking(true)}>Remind all {late.length}</button>}
        </div>
      )}
      <div role="status">
        {undo && <p className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl bg-success-soft px-4 py-2.5 text-[15px] text-[#0b5d45]"><span className="flex-[1_1_220px]">{undo.text}</span><button key={undo.text} type="button" autoFocus className="btn" onClick={undo.run}>Undo</button></p>}
      </div>
      <section className="card" style={{ paddingTop: 12, paddingBottom: 12 }} aria-label="Invoices">
        {rows.length > 0 && <div className="list-head"><span className="flex-[1_1_240px]">Family</span><span className="w-32">Status</span><span className="w-24 text-right">Amount</span><span className="w-64" /></div>}
        {rows.map((x) => (
          <div key={x.id + x.family} className="line flex-wrap items-center">
            <span className="min-w-0 flex-[1_1_240px]">
              <span className="block font-medium">{nameOf(x.family)}</span>
              <span className="muted block text-[13px]">{x.what} · {x.id}</span>
            </span>
            <span className="w-32 text-sm"><Badge tone={TONE[x.status]}>{x.status}</Badge><span className="muted block text-[13px]">{x.paid ? 'Paid ' + shortDay(x.paid) : 'Due ' + shortDay(x.due)}</span></span>
            <span className="w-24 text-right font-medium">{money(x.amt)}</span>
            <span className="row-actions flex w-64 justify-end gap-2">
              {x.status !== 'Paid' && <>
                <button type="button" className="btn" aria-label={(x.reminded ? 'Reminded, ' : 'Remind, ') + nameOf(x.family)} onClick={() => remind(x)} disabled={x.reminded}>{x.reminded ? 'Reminded' : 'Remind'}</button>
                <button type="button" className="btn" aria-label={'Mark paid, ' + nameOf(x.family)} onClick={() => markPaid(x)}>Mark paid</button>
              </>}
            </span>
          </div>
        ))}
        {!rows.length && <p className="muted py-4 text-[15px]">No invoices match.</p>}
      </section>
    </>
  );
}
