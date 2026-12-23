import type { Metadata } from 'next';
import MobileSchedule from '@/components/boards/MobileSchedule';

export const metadata: Metadata = { title: "Schedule" };

export default function Page() {
  return <MobileSchedule />;
}
