import type { Metadata } from 'next';
import Donate from '@/components/pages/Donate';

export const metadata: Metadata = { title: 'Donate' };

export default function Page() {
  return <Donate />;
}
