import type { Metadata } from 'next';
import CheckIn from '@/components/pages/CheckIn';

// Opened from an iPad's Home Screen, it fills the screen with no browser bars.
export const metadata: Metadata = { title: 'Volunteer check-in', appleWebApp: { title: 'Check-in' } };

export default function Page() {
  return <CheckIn />;
}
