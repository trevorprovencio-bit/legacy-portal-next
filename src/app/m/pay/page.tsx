import type { Metadata } from 'next';
import MobilePay from '@/components/boards/MobilePay';

export const metadata: Metadata = { title: "Pay" };

export default function Page() {
  return <MobilePay />;
}
