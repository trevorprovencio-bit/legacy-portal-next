import type { Metadata } from 'next';
import ByFamily from '@/components/ByFamily';
import FirstHome from '@/components/pages/FirstHome';
import Main from '@/components/boards/Main';

export const metadata: Metadata = { title: "Home" };

export default function Page() {
  return <ByFamily fresh={<FirstHome />}><Main /></ByFamily>;
}
