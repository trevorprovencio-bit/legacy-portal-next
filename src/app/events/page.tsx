import type { Metadata } from 'next';
import Events from '@/components/boards/Events';

export const metadata: Metadata = { title: "Events" };

export default function Page() {
  return <Events />;
}
