import type { Metadata } from 'next';
import Registration from '@/components/boards/Registration';

export const metadata: Metadata = { title: "Registration" };

export default function Page() {
  return <Registration />;
}
