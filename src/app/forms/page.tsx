import type { Metadata } from 'next';
import Forms from '@/components/pages/Forms';

export const metadata: Metadata = { title: 'Forms' };

export default function Page() {
  return <Forms />;
}
