import type { Metadata } from 'next';
import Home from '@/components/teacher/Home';

export const metadata: Metadata = { title: 'Teacher home' };

export default function Page() {
  return <Home />;
}
