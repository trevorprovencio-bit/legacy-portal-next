import type { Metadata } from 'next';
import ByFamily from '@/components/ByFamily';
import { FirstCharterPacket } from '@/components/pages/FirstClasses';
import CharterPacket from '@/components/boards/CharterPacket';

export const metadata: Metadata = { title: "Charter packet" };

export default function Page() {
  return <ByFamily fresh={<FirstCharterPacket />}><CharterPacket /></ByFamily>;
}
