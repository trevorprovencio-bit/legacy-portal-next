import type { Metadata } from 'next';
import SignUps from '@/components/pages/SignUps';

export const metadata: Metadata = { title: 'Sign-up sheets and jobs' };

export default function Page() {
  return <SignUps />;
}
