import type { Metadata } from 'next';
import Attendance from '@/components/teacher/Attendance';

export const metadata: Metadata = { title: 'Attendance' };

export default function Page() {
  return <Attendance />;
}
