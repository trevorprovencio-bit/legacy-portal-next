import type { Metadata } from 'next';
import MobileHome from '@/components/boards/MobileHome';

export const metadata: Metadata = { title: "Home" };

export default function Page() {
  return <MobileHome />;
}
