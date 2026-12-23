import Link from 'next/link';
import type { AnchorHTMLAttributes } from 'react';

/** Internal links go through Next's router (so the base path is added); everything else is a plain link. */
export default function DcLink({ href, children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  if (href && href.startsWith('/')) {
    return (
      <Link href={href} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} {...rest}>
      {children}
    </a>
  );
}
