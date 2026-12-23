import type { Metadata } from 'next';
import Promos from '@/components/boards/Promos';

export const metadata: Metadata = { title: "Promo banners" };

export default function Page() {
  return <Promos />;
}
