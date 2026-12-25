'use client';
// The guided demo: the real screens in a frame, with one short instruction at a time underneath.
// The frame keeps its own data (see lib/demo.ts), so the normal sample data stays as it was.
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import DcLink from '@/components/DcLink';
import { Badge, Button, ButtonLink, Icon, ICONS } from '@/components/ui';
import { DEMO_FRAME, DEMO_KEY } from '@/lib/demo';
import type { Shared } from '@/lib/shared';
import { STEPS } from './steps';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';
const TARGET = 'data-demo-target';
const END = STEPS.length + 1; // 0 is the welcome page, 1 to 8 are the steps
const TONE = { Parent: 'brand', Teacher: 'success', 'New family': 'warning' } as const;

// ---- The demo's own data
const ARRIVALS = DEMO_KEY + '-arrivals';
let lastStep: number | null = null;
const load = <T,>(key: string, empty: T): T => { try { return JSON.parse(sessionStorage.getItem(key) ?? '') as T; } catch { return empty; } };
const save = (key: string, value: unknown) => { try { sessionStorage.setItem(key, JSON.stringify(value)); } catch { /* storage is off: each screen starts from the sample data */ } };

/** Going forward keeps what the visitor did. Going back, or opening a step again, puts it as it was on arrival.
 *  A step they never arrived at starts from the sample data, not from what a later step did. */
function prepare(step: number) {
  const arrivals = load<Record<number, Shared>>(ARRIVALS, {}), forward = lastStep !== null && step > lastStep;
  let d = arrivals[step];
  if (forward || !d) {
    d = STEPS.slice(0, step - 1).reduce((x, s) => s.skip?.(x) ?? x, forward ? load<Shared>(DEMO_KEY, {}) : {});
    d = STEPS[step - 1].start?.(d) ?? d;
    save(ARRIVALS, { ...arrivals, [step]: d });
  }
  save(DEMO_KEY, d);
  lastStep = step;
}
function startOver() {
  lastStep = null;
  try { sessionStorage.removeItem(DEMO_KEY); sessionStorage.removeItem(ARRIVALS); } catch { /* nothing saved */ }
}

export default function GuidedDemo() {
  const asked = Number(useSearchParams().get('step')), step = Number.isInteger(asked) && asked > 0 && asked <= END ? asked : 0;
  const go = (n: number) => window.history.replaceState(null, '', n ? '?step=' + n : window.location.pathname);
  if (step === 0 || step === END) return <Cover end={step === END} go={go} />;
  return <Player key={step} step={step} go={go} />;
}

/** The welcome page, and the same page again at the end. */
function Cover({ end, go }: { end: boolean; go: (n: number) => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (end) { lastStep = END; heading.current?.focus(); } }, [end]);
  const start = () => { startOver(); go(1); };
  return (
    <main className="mx-auto box-border flex min-h-dvh max-w-[1040px] flex-wrap content-center items-center gap-x-20 gap-y-10 text-ink" style={{ padding: '48px 24px' }}>
      <div className="min-w-0 flex-[1_1_360px]">
        <p className="m-0 flex items-center gap-2.5 text-sm font-medium"><span aria-hidden="true" className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink text-[11px] font-bold text-white">CG</span>Cedar Grove Co-op</p>
        <h1 ref={heading} tabIndex={-1} className="mt-8 mb-0 text-[36px] leading-[1.15] font-medium tracking-[-0.02em] text-balance outline-none! sm:text-[44px]">{end ? 'That’s the tour' : 'A co-op portal in two minutes'}</h1>
        <p className="mt-4 mb-0 max-w-[440px] text-[17px] leading-relaxed text-ink-muted">
          {end ? 'Look around on your own next, or open any moment again.' : 'Follow one class day as a parent and as a teacher. You tap through the real screens, and we show you where.'}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          {end ? <ButtonLink href="/" variant="primary" size="lg">Explore the portal</ButtonLink> : <Button variant="primary" size="lg" onClick={start}>Start the demo</Button>}
          {end ? <Button size="lg" onClick={start}>Start again</Button> : <ButtonLink href="/" size="lg">Skip to the portal</ButtonLink>}
        </div>
        <p className="mt-8 mb-0 max-w-[440px] text-sm leading-relaxed text-ink-muted">This is a prototype. The co-op, families and amounts are made up, and nothing is sent or charged.</p>
      </div>
      <ol aria-label="What’s in the demo" className="m-0 min-w-0 flex-[1_1_360px] list-none rounded-card border border-line bg-panel p-2 shadow-card">
        {STEPS.map((s, i) => (
          <li key={s.path}>
            <button type="button" onClick={() => go(i + 1)} className="flex min-h-[52px] w-full cursor-pointer items-center gap-3 rounded-control border-0 bg-transparent px-4 text-left font-sans text-[15px] font-medium text-ink hover:bg-hover">
              <span className="flex-1">{s.title}</span>
              <Badge tone={TONE[s.side]} className="h-6 px-2 text-xs">{s.side}</Badge>
            </button>
          </li>
        ))}
      </ol>
    </main>
  );
}

const pathIn = (w: Window) => w.location.pathname.replace(BASE, '').replace(/\/$/, '') || '/';
/** React has taken over the element, so a tap or typed text will count. */
const live = (el: Element) => Object.keys(el).some((k) => k.startsWith('__reactProps'));
async function type(doc: Document, fill: [string, string][]) {
  for (const [selector, text] of fill) {
    const el = doc.querySelector<HTMLInputElement>(selector), view = doc.defaultView;
    if (!el || !view || el.value) continue;
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value')?.set?.call(el, text);
    el.dispatchEvent(new (view as Window & typeof globalThis).Event('input', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 60)); // let the form save one field before the next
  }
}

function Player({ step, go }: { step: number; go: (n: number) => void }) {
  const s = STEPS[step - 1];
  const frame = useRef<HTMLIFrameElement>(null), heading = useRef<HTMLHeadingElement>(null), at = useRef(0);
  const [task, setTask] = useState(0), [shown, setShown] = useState(false), [lost, setLost] = useState(false);
  const move = (n: number) => { at.current = n; setTask(n); };
  const open = () => { if (frame.current) frame.current.contentWindow?.location.replace(BASE + s.path + (s.path === '/' ? '' : '/')); };

  useEffect(() => {
    prepare(step);
    frame.current!.src = BASE + s.path + (s.path === '/' ? '' : '/');
    heading.current?.focus();
    let ringed: Element | null = null, title: string | null | undefined, typed = false;
    const began = Date.now();
    const timer = setInterval(() => {
      const w = frame.current?.contentWindow, doc = frame.current?.contentDocument;
      if (!w || !doc || w.location.href === 'about:blank' || doc.readyState === 'loading') return;
      const d = load<Shared>(DEMO_KEY, {});
      while (s.tasks[at.current]?.done?.(d, doc)) move(at.current + 1);
      const now = s.tasks[at.current];
      setLost(!!now && pathIn(w) !== s.path);
      const el = (now ? now.target(doc) : s.shows?.(doc)) ?? null;
      if (Date.now() - began > 6000) setShown(true); // never leave the visitor looking at a blank frame
      if (el && now && !live(el)) return;
      if (now?.fill && el && !typed) { typed = true; void type(doc, now.fill); }
      if (el) setShown(true);
      // A form can move to its next page and keep the same button, so a new heading counts as a change too.
      const h1 = doc.querySelector('h1')?.textContent;
      if (el === ringed && h1 === title && (!el || el.hasAttribute(TARGET))) return;
      title = h1;
      doc.querySelectorAll('[' + TARGET + ']').forEach((x) => x.removeAttribute(TARGET));
      ringed = el;
      if (!el) return;
      el.setAttribute(TARGET, '');
      const box = el.getBoundingClientRect();
      // Clear of the bar at the top of the parent screens and the save bar at the bottom of the teacher ones.
      if (box.top < 80 || box.bottom > w.innerHeight - 100) w.scrollBy({ top: box.top - Math.max(88, (w.innerHeight - box.height) * 0.35), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }, 150);
    return () => clearInterval(timer);
  }, [s, step]);

  const now = s.tasks[task], finished = !now, look = now && !now.done;
  const next = () => (look ? move(task + 1) : go(step + 1));
  return (
    <div className="flex h-dvh flex-col bg-surface text-ink">
      <div className="relative min-h-0 flex-1">
        <iframe ref={frame} name={DEMO_FRAME} title={'Portal: ' + s.title} className={'block h-full w-full border-0 transition-opacity duration-300 ' + (shown ? 'opacity-100' : 'opacity-0')} />
        {!shown && <p className="absolute inset-0 m-0 flex items-center justify-center text-[15px] text-ink-muted">Opening the next screen…</p>}
      </div>
      <section aria-label="Guided demo" className="relative z-10 flex-none border-0 border-t border-solid border-line bg-panel shadow-[0_-8px_32px_rgba(23,26,51,0.08)]">
        <div role="progressbar" aria-label="Demo progress" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={step} className="flex gap-1 px-5 pt-3 sm:px-8">
          {STEPS.map((x, i) => <span key={x.path} className={'h-1 flex-1 rounded-full ' + (i < step ? 'bg-brand' : 'bg-line')} />)}
        </div>
        <div className="flex flex-wrap items-center gap-x-10 gap-y-3 px-5 pt-3 pb-4 sm:px-8">
          <div className="min-w-0 flex-[1_1_300px]">
            <p className="m-0 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-ink-muted"><Badge tone={TONE[s.side]} className="h-6 px-2 text-xs">{s.side}</Badge>You’re {s.who}<span>Sample data, nothing is sent or charged</span></p>
            <h2 ref={heading} tabIndex={-1} className="mt-2 mb-0 text-lg font-semibold outline-none!">{s.title}</h2>
            {/* Short phones need the room for the screen itself. */}
            <p className="mt-1 mb-0 text-sm leading-normal text-ink-muted max-sm:[@media(max-height:700px)]:hidden">{s.about}</p>
          </div>
          <p role="status" className={'m-0 flex min-h-12 min-w-0 flex-[1_1_300px] items-center gap-2.5 rounded-xl px-4 py-2.5 text-[15px] leading-snug font-medium ' + (finished ? 'bg-success-soft text-success' : 'bg-brand-soft text-brand-ink')}>
            {finished && <Icon d={ICONS.tick} size={18} strokeWidth={2.4} className="flex-none" />}
            <span>{finished ? s.result : lost ? 'You’ve moved to another page.' : now.say}</span>
            {lost && <button type="button" onClick={open} className="min-h-9 cursor-pointer border-0 bg-transparent p-0 font-sans text-[15px] font-semibold text-brand-ink underline">Take me back</button>}
          </p>
          <div className="flex items-center gap-2 max-sm:w-full">
            <DcLink href="/" className="inline-flex min-h-11 items-center pr-3 text-sm font-medium text-ink-muted no-underline hover:text-ink max-sm:flex-1">Leave demo</DcLink>
            <Button onClick={() => go(step - 1)}>Back</Button>
            <Button variant={finished || look ? 'primary' : 'secondary'} onClick={next} className="min-w-[88px]">{finished && step === STEPS.length ? 'Finish' : finished || look ? 'Next' : 'Skip'}</Button>
          </div>
        </div>
      </section>
    </div>
  );
}
