import type { Metadata } from 'next';
import DocViewer from '@/components/boards/DocViewer';

export const metadata: Metadata = { title: "Family handbook" };

export default function Page() {
  return <DocViewer />;
}
