import type { Metadata } from 'next';
import Volunteering from '@/components/boards/Volunteering';

export const metadata: Metadata = { title: "Volunteering" };

export default function Page() {
  return <Volunteering />;
}
