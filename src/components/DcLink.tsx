'use client';
import Link from 'next/link';
import type { AnchorHTMLAttributes } from 'react';

/** Links to sites the prototype has no address for (store, social, forms) say so instead of doing nothing. */
export const NOT_CONNECTED = 'portal:not-connected';

/** Internal links go through Next's router (so the base path is added); everything else is a plain link. */
export default function DcLink({ href, children, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  if (href && href.startsWith('/')) {
    return (
      <Link href={href} onClick={onClick} {...rest}>
        {children}
      </Link>
    );
  }
  const placeholder = !href || href === '#';
  // Other sites open in their own tab.
  const outside = href?.startsWith('https://') ? { target: '_blank', rel: 'noopener' } : {};
  return (
    <a
      href={href}
      {...outside}
      onClick={(e) => {
        if (placeholder) {
          e.preventDefault();
          window.dispatchEvent(new Event(NOT_CONNECTED));
        }
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
