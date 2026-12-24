import type { Metadata } from 'next';
import ByFamily from '@/components/ByFamily';
import FirstClasses from '@/components/pages/FirstClasses';
import ClassPage from '@/components/boards/ClassPage';

export const metadata: Metadata = { title: "Classes" };

export default function Page() {
  return <ByFamily fresh={<FirstClasses />}><ClassPage /></ByFamily>;
}
