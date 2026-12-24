import type { Metadata } from 'next';
import Updates from '@/components/teacher/Updates';

export const metadata: Metadata = { title: 'Class updates' };

export default function Page() {
  return <Updates />;
}
