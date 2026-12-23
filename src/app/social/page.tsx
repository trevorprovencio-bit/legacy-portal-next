import type { Metadata } from 'next';
import Social from '@/components/pages/Social';

export const metadata: Metadata = { title: 'Social and videos' };

export default function Page() {
  return <Social />;
}
