import type { Metadata } from 'next';
import Store from '@/components/pages/Store';

export const metadata: Metadata = { title: 'Spirit wear store' };

export default function Page() {
  return <Store />;
}
