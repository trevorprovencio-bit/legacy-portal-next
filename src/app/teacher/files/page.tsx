import type { Metadata } from 'next';
import Files from '@/components/teacher/Files';

export const metadata: Metadata = { title: 'Class files' };

export default function Page() {
  return <Files />;
}
