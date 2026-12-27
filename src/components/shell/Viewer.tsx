'use client';
// Admin, teacher and check-in screens show the whole co-op, even while a new family is signed in on the parent side.
import { useLayoutEffect } from 'react';
import { usePathname } from 'next/navigation';
import { officeView } from '@/lib/store';

const OFFICE = ['/admin', '/teacher', '/check-in'];
export default function Viewer() {
  const path = usePathname();
  useLayoutEffect(() => { officeView(OFFICE.some((p) => path === p || path.startsWith(p + '/'))); }, [path]);
  return null;
}
