import type { Metadata } from 'next';
import ClassPage from '@/components/boards/ClassPage';

export const metadata: Metadata = { title: "Classes" };

export default function Page() {
  return <ClassPage />;
}
