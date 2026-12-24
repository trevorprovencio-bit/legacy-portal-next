import type { Metadata } from 'next';
import ByFamily from '@/components/ByFamily';
import FirstHome from '@/components/pages/FirstHome';
import MobileHome from '@/components/boards/MobileHome';

export const metadata: Metadata = { title: "Home" };

export default function Page() {
  return <ByFamily fresh={<FirstHome phone />}><MobileHome /></ByFamily>;
}
