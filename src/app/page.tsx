import type { Metadata } from 'next';
import Main from '@/components/boards/Main';

export const metadata: Metadata = { title: "Home" };

export default function Page() {
  return <Main />;
}
