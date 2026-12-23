import type { Metadata } from 'next';
import Resources from '@/components/boards/Resources';

export const metadata: Metadata = { title: "Resources" };

export default function Page() {
  return <Resources />;
}
