'use client';
// On small screens the class page's list becomes one dropdown, so the class itself starts near the top.
import { useRouter } from 'next/navigation';

type Day = { day: string; classes: { name: string; href: string; cur: string }[] };

export default function ClassPicker({ days }: { days: Day[] }) {
  const router = useRouter(), now = days.flatMap((d) => d.classes).find((c) => c.cur === 'page');
  return (
    <label className="class-pick mt-3 text-[13px] text-ink-muted">Class
      <select value={now?.href} onChange={(e) => router.push(e.target.value)} className="mt-1.5 box-border block min-h-12 w-full rounded-xl border border-line-strong bg-panel px-3.5 font-sans text-[15px] text-ink">
        {days.filter((d) => d.classes.length).map((d) => <optgroup key={d.day} label={d.day}>{d.classes.map((c) => <option key={c.href} value={c.href}>{c.name}</option>)}</optgroup>)}
      </select>
    </label>
  );
}
