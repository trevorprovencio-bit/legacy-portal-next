import type { Metadata } from 'next';
import Lunch from '@/components/pages/Lunch';

export const metadata: Metadata = { title: "Lunch order" };

export default function Page() {
  return <Lunch />;
}
