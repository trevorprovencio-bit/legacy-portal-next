'use client';
// Spirit wear store (sample). Opens from the menu until a real store address is set in Admin.
import { useState } from 'react';
import { useShared } from '@/components/Saved';
import { Button, ButtonLink, Card, Icon, ICONS } from '@/components/ui';
import { money } from '@/lib/family-bill';
import { newId, type Shared } from '@/lib/shared';
import { share } from '@/lib/store';
import Shell from './Shell';

const TEE = 'M36 22 18 32l7 17 9-4v41h52V45l9 4 7-17-18-10c-3 7-9 10-24 10s-21-3-24-10z';
const HOOD = 'M42 24c2-12 34-12 36 0l18 10 6 46-13 2-3-28v36H34V54l-3 28-13-2 6-46zM42 24c4 14 32 14 36 0M48 62h24l5 14H43z';
const ITEMS = [
  { id: 'tee', name: 'Cedar Grove T-shirt', price: 18, sizes: ['Youth S', 'Youth M', 'Youth L', 'Adult S', 'Adult M', 'Adult L', 'Adult XL'], color: '#5266eb', shape: TEE },
  { id: 'field', name: 'Field day T-shirt', price: 16, sizes: ['Youth S', 'Youth M', 'Youth L', 'Adult M', 'Adult L'], color: '#0f8a6a', shape: TEE },
  { id: 'hoodie', name: 'Cedar Grove hoodie', price: 36, sizes: ['Youth M', 'Youth L', 'Adult S', 'Adult M', 'Adult L', 'Adult XL'], color: '#2e2466', shape: HOOD },
  { id: 'cap', name: 'Baseball cap', price: 20, sizes: ['One size'], color: '#171a33', shape: 'M24 66c0-22 14-36 34-36s32 14 32 34l16 8c-6 6-20 6-30 2-16-6-34-6-52-2zM58 30v-4' },
  { id: 'tote', name: 'Canvas tote', price: 14, sizes: ['One size'], color: '#c28a1f', shape: 'M30 46h60l6 44H24zM44 46c0-26 32-26 32 0' },
  { id: 'bottle', name: 'Water bottle', price: 15, sizes: ['One size'], color: '#7c4dcc', shape: 'M52 18h16v10H52zM48 30h24c6 4 6 8 6 14v42c0 4-3 6-6 6H48c-3 0-6-2-6-6V44c0-6 0-10 6-14z' },
];
type Line = { id: string; size: string; qty: number };

export default function Store() {
  const orders = (useShared().orders ?? []).filter((o) => o.id.startsWith('store-'));
  const [size, setSize] = useState<Record<string, string>>({});
  const [cart, setCart] = useState<Line[]>([]);
  const [placed, setPlaced] = useState('');
  const item = (id: string) => ITEMS.find((x) => x.id === id)!;
  const count = cart.reduce((n, l) => n + l.qty, 0), total = cart.reduce((n, l) => n + l.qty * item(l.id).price, 0);
  const add = (id: string, sz: string, by: number) => { setPlaced(''); setCart((c) => {
    const has = c.some((l) => l.id === id && l.size === sz);
    return (has ? c.map((l) => (l.id === id && l.size === sz ? { ...l, qty: l.qty + by } : l)) : [...c, { id, size: sz, qty: by }]).filter((l) => l.qty > 0);
  }); };
  const order = () => {
    share((d: Shared) => ({ orders: [...(d.orders ?? []), { id: newId('store'), label: 'Spirit wear, ' + count + (count === 1 ? ' item' : ' items'), amt: total }] }));
    setPlaced(money(total)); setCart([]);
  };
  return (
    <Shell active="none" title="Cedar Grove spirit wear" sub="Shirts, hoodies and more. Orders are added to your balance and handed out at the front desk.">
      <div className="flex flex-wrap items-start gap-6">
        <div className="grid min-w-0 flex-[2_1_520px] grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
          {ITEMS.map((x) => { const sz = size[x.id] ?? x.sizes[Math.min(1, x.sizes.length - 1)]; return (
            <Card key={x.id} className="flex flex-col" style={{ padding: 16 }}>
              <div className="flex justify-center rounded-xl bg-surface py-4"><svg width="120" height="104" viewBox="0 0 120 104" fill={x.color} stroke="#fff" strokeWidth="2" strokeLinejoin="round" role="img" aria-label={x.name}><path d={x.shape} fill={x.id === 'tote' ? 'none' : x.color} stroke={x.id === 'tote' ? x.color : '#fff'} strokeWidth={x.id === 'tote' ? 4 : 2} />{x.id === 'tote' && <path d="M30 46h60l6 44H24z" />}</svg></div>
              <h2 className="mt-3.5 mb-0 text-base font-semibold">{x.name}</h2>
              <p className="m-0 mt-1 text-sm text-ink-muted">{money(x.price)}</p>
              <select aria-label={'Size, ' + x.name} value={sz} onChange={(e) => setSize({ ...size, [x.id]: e.target.value })} disabled={x.sizes.length === 1} className="mt-3 min-h-11 rounded-xl border border-line-strong bg-panel px-3 font-sans text-sm text-ink">{x.sizes.map((s) => <option key={s}>{s}</option>)}</select>
              <Button className="mt-2.5 w-full" aria-label={'Add ' + x.name} onClick={() => add(x.id, sz, 1)}>Add to cart</Button>
            </Card>
          ); })}
        </div>
        <Card className="min-w-0 flex-[1_1_280px]" aria-label="Your cart">
          <h2 className="m-0 text-lg font-medium">Your cart</h2>
          {placed && <p role="status" className="mt-3 mb-0 rounded-xl bg-success-soft p-4 text-sm text-[#0b6b52]">Order placed. {placed} was added to your balance.</p>}
          {!cart.length && <p className="mt-3 mb-0 text-sm text-ink-muted">Your cart is empty.</p>}
          {cart.map((l) => (
            <div key={l.id + l.size} className="flex items-center gap-3 border-0 border-b border-solid border-line py-3 text-sm">
              <span className="min-w-0 flex-1"><span className="block font-medium">{item(l.id).name}</span><span className="block text-ink-muted">{l.size} · {money(item(l.id).price * l.qty)}</span></span>
              <Button size="sm" aria-label={'One less ' + item(l.id).name} onClick={() => add(l.id, l.size, -1)}><Icon d={ICONS.minus} size={16} /></Button>
              <span aria-label="Quantity">{l.qty}</span>
              <Button size="sm" aria-label={'One more ' + item(l.id).name} onClick={() => add(l.id, l.size, 1)}><Icon d={ICONS.plus} size={16} /></Button>
            </div>
          ))}
          {cart.length > 0 && <>
            <p className="mt-4 mb-0 flex justify-between text-base font-semibold"><span>Total</span><span>{money(total)}</span></p>
            <Button variant="primary" size="lg" className="mt-4 w-full" onClick={order}>Place order</Button>
          </>}
          {!cart.length && orders.length > 0 && <ButtonLink href="/payments" className="mt-4 w-full">View balance</ButtonLink>}
        </Card>
      </div>
    </Shell>
  );
}
