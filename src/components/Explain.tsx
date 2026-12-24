// A short answer next to something parents ask about. Closed until it's tapped, with a link to the full answer in Help.
import type { ReactNode } from 'react';
import DcLink from '@/components/DcLink';
import { Icon, ICONS } from '@/components/ui';

export default function Explain({ ask, topic, className = '', children }: { ask: string; /** The question's id in help.ts. */ topic?: string; className?: string; children: ReactNode }) {
  return (
    <details className={'explain ' + className}>
      <summary className="inline-flex min-h-9 max-sm:min-h-11 cursor-pointer items-center gap-1.5 text-sm font-medium text-brand-ink"><Icon d={ICONS.help} size={16} strokeWidth={1.8} />{ask}</summary>
      <div className="mt-1 rounded-xl bg-surface px-4 py-3 text-sm leading-relaxed text-ink">
        {children}
        {topic && <DcLink href={'/help?q=' + topic} className="mt-1 flex min-h-8 items-center font-semibold text-brand-ink no-underline">More in Help</DcLink>}
      </div>
    </details>
  );
}
