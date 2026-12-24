import { Suspense } from 'react';
import type { Metadata } from 'next';
import GuidedDemo from '@/components/demo/GuidedDemo';

export const metadata: Metadata = { title: 'Guided demo', description: 'A two-minute look at a parent portal for homeschool co-ops. Made-up families and data.' };

export default function Page() {
  return <Suspense><GuidedDemo /></Suspense>;
}
