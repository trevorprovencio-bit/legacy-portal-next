import type { Metadata } from 'next';
import Absence from '@/components/pages/Absence';

export const metadata: Metadata = { title: "Report an absence" };

export default function Page() {
  return <Absence />;
}
