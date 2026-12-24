import type { Metadata } from 'next';
import Help from '@/components/pages/Help';

export const metadata: Metadata = { title: 'Help' };

export default function Page() {
  return <Help />;
}
