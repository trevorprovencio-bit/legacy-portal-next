'use client';
// Stand-ins for the co-op's YouTube, Instagram and how-to videos, until real addresses are set in Admin.
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import withQuery from '@/components/WithQuery';
import { ButtonLink, Card, Icon, ICONS, SegmentedToggle } from '@/components/ui';
import { coop } from '@/lib/data';
import { P } from '@/lib/dc';
import Shell from './Shell';

const PAGES = { youtube: ['YouTube', 'Showcases, class clips and tours.'], instagram: ['Instagram', 'Photos from campus this month.'], videos: ['How-to videos', 'Short walkthroughs of the portal.'] } as const;
type Key = keyof typeof PAGES;
const { clips: CLIPS, socialPhotos: PHOTOS, howTos: HOW } = coop;

function Social({ query }: { query: Record<string, string> }) {
  const router = useRouter(), on: Key = query.on && query.on in PAGES ? (query.on as Key) : 'youtube';
  const [open, setOpen] = useState<number | null>(null);
  const list = on === 'youtube' ? CLIPS : PHOTOS;
  return (
    <Shell active={on === 'videos' ? 'resources' : 'none'} title={'Cedar Grove ' + (on === 'videos' ? 'how-to videos' : 'on ' + PAGES[on][0])} sub={PAGES[on][1] + ' This is a sample page.'}>
      <SegmentedToggle<Key> label="Channel" options={(Object.keys(PAGES) as Key[]).map((k) => ({ value: k, label: PAGES[k][0] }))} value={on} onChange={(k) => router.push('/social?on=' + k)} />
      {on === 'videos' ? (
        <div className="mt-6 flex flex-col gap-4">
          {HOW.map((h, i) => (
            <Card key={h.title} style={{ padding: 0 }}>
              <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)} className="flex min-h-16 w-full cursor-pointer items-center justify-between gap-4 border-0 bg-transparent px-6 text-left font-sans text-base font-semibold text-ink">{h.title}<Icon d={open === i ? ICONS.minus : ICONS.plus} className="flex-none text-ink-muted" /></button>
              {open === i && <div className="px-6 pb-6"><ol className="m-0 pl-5 text-[15px] leading-7 text-ink-muted">{h.steps.map((s) => <li key={s}>{s}</li>)}</ol><ButtonLink href={h.href} variant="primary" className="mt-4">{h.cta}</ButtonLink></div>}
            </Card>
          ))}
        </div>
      ) : (
        <div className={'mt-6 grid gap-4 ' + (on === 'youtube' ? 'grid-cols-[repeat(auto-fill,minmax(280px,1fr))]' : 'grid-cols-[repeat(auto-fill,minmax(220px,1fr))]')}>
          {list.map(([src, name, meta, text], i) => (
            <Card key={name} className="overflow-hidden" style={{ padding: 0 }}>
              <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)} className="block w-full cursor-pointer border-0 bg-transparent p-0 text-left font-sans text-ink">
                {/* eslint-disable-next-line @next/next/no-img-element -- static export, no image optimizer */}
                <img src={P(src)} alt={on === 'youtube' ? '' : name} className={'block w-full object-cover ' + (on === 'youtube' ? 'aspect-video' : 'aspect-square')} />
                <span className="block px-4 py-3.5"><span className="block text-[15px] font-semibold">{on === 'youtube' ? name : text}</span><span className="mt-1 block text-[13px] text-ink-muted">{meta}{on === 'youtube' && (open === i ? '' : ' · See what it’s about')}</span>{on === 'youtube' && open === i && <span className="mt-2 block text-sm leading-normal text-ink-muted">{text}</span>}</span>
              </button>
            </Card>
          ))}
        </div>
      )}
    </Shell>
  );
}
export default withQuery(Social);
