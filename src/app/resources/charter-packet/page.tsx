import type { Metadata } from 'next';
import CharterPacket from '@/components/boards/CharterPacket';

export const metadata: Metadata = { title: "Charter packet" };

export default function Page() {
  return <CharterPacket />;
}
