'use client';
// An old address that now lives somewhere else. Sends the visitor there, and leaves a link in case that is slow.
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DcLink from '@/components/DcLink';

export default function Moved({ to }: { to: string }) {
  const router = useRouter();
  useEffect(() => router.replace(to), [router, to]);
  return <main className="p-8 text-ink"><h1 className="m-0 text-[22px] font-medium">This page has moved</h1><p><DcLink href={to}>Go to the new page</DcLink></p></main>;
}
