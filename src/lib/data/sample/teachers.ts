// The teacher side: payouts, and attendance for the days before today.
import type { AttendanceSample, Payouts } from '../types';

/** Who the teacher screens open as. */
export const teacherSignedIn = 'Ms. Claire';
export const classSize = 14;

export const payouts: Payouts = {
  next: '2026-12-18',
  /** Each past payout, as a share of the teacher's class fees. */
  past: [['2026-09-18', 0.4], ['2026-10-16', 0.3], ['2026-11-20', 0.2]],
  notConnected: ['Mrs. Kim', 'Mrs. Avery'],
};

export const absenceReasons = ['Sick', 'Family trip', 'Appointment', 'No reason given'];
const hash = (s: string) => [...s].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 7);
/** A past day's mark, always the same for the same student and day. `day` counts the class days so far, from 0. */
export const attendance: AttendanceSample = ({ cls, date, student, ours, day }) => {
  if (ours) return day === 6 ? { mark: 'absent', why: 'Sick' } : { mark: 'here' };
  const n = hash(student + date + cls) % 40;
  return n < 2 ? { mark: 'absent', why: absenceReasons[n] } : n < 4 ? { mark: 'late' } : { mark: 'here' };
};
