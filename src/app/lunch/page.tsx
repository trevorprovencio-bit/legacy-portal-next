import type { Metadata } from 'next';
import LunchOrder from '@/components/boards/LunchOrder';

export const metadata: Metadata = { title: "Lunch order" };

export default function Page() {
  return <LunchOrder />;
}
