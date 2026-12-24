import type { Metadata } from 'next';
import Join from '@/components/pages/Join';

export const metadata: Metadata = { title: "Join as a new family" };

export default function Page() {
  return <Join />;
}
