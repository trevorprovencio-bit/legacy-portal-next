// Shared UI kit. New screens and refactors should build from these instead of inline styles.
import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react';
import DcLink from '@/components/DcLink';

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

type Variant = 'primary' | 'secondary' | 'ghost';
type Size = 'sm' | 'md' | 'lg';
const VARIANT: Record<Variant, string> = {
  primary: 'bg-brand text-white border-brand hover:bg-brand-strong hover:border-brand-strong',
  secondary: 'bg-panel text-ink border-line-strong hover:bg-hover',
  ghost: 'bg-transparent text-brand-ink border-transparent hover:bg-brand-soft',
};
const SIZE: Record<Size, string> = { sm: 'min-h-9 px-3.5 text-[13px]', md: 'min-h-11 px-5 text-sm', lg: 'min-h-12 px-7 text-[15px]' };
const buttonClass = (variant: Variant, size: Size, className?: string) =>
  cx('inline-flex items-center justify-center gap-2 rounded-full border font-sans font-medium no-underline cursor-pointer transition-colors box-border', VARIANT[variant], SIZE[size], className);

export function Button({ variant = 'secondary', size = 'md', className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
  return <button type="button" className={buttonClass(variant, size, className)} {...rest} />;
}

export function ButtonLink({ href, variant = 'secondary', size = 'md', className, children }: { href: string; variant?: Variant; size?: Size; className?: string; children: ReactNode }) {
  return (
    <DcLink href={href} className={buttonClass(variant, size, className)}>
      {children}
    </DcLink>
  );
}

export function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx('rounded-card border border-line bg-panel p-7 shadow-card max-sm:p-5', className)} {...rest} />;
}

type Tone = 'brand' | 'success' | 'warning' | 'danger' | 'neutral';
const TONE: Record<Tone, string> = {
  brand: 'bg-brand-soft text-brand-ink',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-[#7a5310]',
  danger: 'bg-danger-soft text-[#a8322a]',
  neutral: 'bg-surface text-ink-muted',
};
export function Badge({ tone = 'brand', className, children }: { tone?: Tone; className?: string; children: ReactNode }) {
  return <span className={cx('inline-flex h-5 min-w-5 items-center justify-center rounded-md px-1.5 text-xs font-semibold', TONE[tone], className)}>{children}</span>;
}

export function Eyebrow({ className, children }: { className?: string; children: ReactNode }) {
  return <p className={cx('m-0 text-[13px] font-medium text-ink-subtle', className)}>{children}</p>;
}

/** A pill-shaped segmented switch, e.g. choosing a student. */
export function SegmentedToggle<T extends string>({ label, options, value, onChange }: { label: string; options: { value: T; label: ReactNode }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-full bg-[#e6e8ee] p-[3px]">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={cx('inline-flex min-h-9 max-sm:min-h-11 cursor-pointer items-center gap-2 rounded-full border-0 px-3.5 font-sans text-[13px] text-ink', o.value === value ? 'bg-panel font-semibold shadow-sm' : 'bg-transparent font-medium')}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** A single-path line icon (24px grid). */
export function Icon({ d, size = 18, className, strokeWidth = 1.6 }: { d: string; size?: number; className?: string; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d={d} />
    </svg>
  );
}

export const ICONS = {
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  calendar: 'M3 7a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM3 9h18M8 2v4M16 2v4',
  book: 'M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2zM4 21a2 2 0 0 1 2-2h12v2H6',
  heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
  card: 'M2 8a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3zM2 10h20',
  chat: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z',
  file: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5',
  check: 'M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  download: 'M12 4v11m-5-5 5 5 5-5M5 20h14',
  left: 'M15 6l-6 6 6 6',
  right: 'M9 6l6 6-6 6',
  down: 'M6 9l6 6 6-6',
  close: 'M6 6l12 12M18 6 6 18',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  tick: 'M5 12l5 5 9-10',
  menu: 'M4 7h16M4 12h16M4 17h16',
  calendarOff: 'M3 7a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM3 9h18M8 2v4M16 2v4M9.8 12.8l4.4 4.4M14.2 12.8l-4.4 4.4',
  help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.8M12 16.6v.1',
  star: 'M12 4l2.5 5 5.5.8-4 3.9.9 5.5L12 16.6l-4.9 2.6.9-5.5-4-3.9 5.5-.8z',
  lunch: 'M7 3v8a3 3 0 0 0 3 3v7M7 3v5m3-5v5m7-5c-2 0-3 2-3 5s1 4 3 4v9',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-3.5-3.5',
} as const;
