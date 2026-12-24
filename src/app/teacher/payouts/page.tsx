import type { Metadata } from 'next';
import Payouts from '@/components/teacher/Payouts';

export const metadata: Metadata = { title: 'Payouts' };

export default function Page() {
  return <Payouts />;
}
