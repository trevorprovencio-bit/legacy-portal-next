import type { Metadata } from 'next';
import MobileShift from '@/components/boards/MobileShift';

export const metadata: Metadata = { title: "Volunteer shift" };

export default function Page() {
  return <MobileShift />;
}
