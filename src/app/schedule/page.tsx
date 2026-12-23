import type { Metadata } from 'next';
import Schedule from '@/components/boards/Schedule';

export const metadata: Metadata = { title: "Schedule" };

export default function Page() {
  return <Schedule />;
}
