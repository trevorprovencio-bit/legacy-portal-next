import type { Metadata } from 'next';
import MobileMore from '@/components/boards/MobileMore';

export const metadata: Metadata = { title: "More" };

export default function Page() {
  return <MobileMore />;
}
