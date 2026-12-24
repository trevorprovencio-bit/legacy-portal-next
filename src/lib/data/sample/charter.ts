// Charter packets: the time periods a parent can pick, and the packets already sent this fall.
import type { CharterPeriod, PastPacket } from '../types';
import { today } from './dates';

/** `weeks` sets how many sample files each class has. */
export const charterPeriods: Record<string, CharterPeriod> = {
  new: { label: 'New since last packet', range: 'Nov 14 – Dec 15', weeks: 4, from: '2026-11-14', to: today, file: 'Nov14-Dec15' },
  month: { label: 'December so far', range: 'Dec 1 – Dec 15', weeks: 2, from: '2026-12-01', to: today, file: 'December-2026' },
  sem: { label: 'Whole fall semester', range: 'Sep 8 – Dec 15', weeks: 14, from: '2026-09-08', to: today, file: 'Fall-2026' },
  nov: { label: 'Fall so far', range: 'Sep 8 – Nov 13', weeks: 10, from: '2026-09-08', to: '2026-11-13', file: 'Sep8-Nov13' },
  oct: { label: 'Fall so far', range: 'Sep 8 – Oct 9', weeks: 5, from: '2026-09-08', to: '2026-10-09', file: 'Sep8-Oct9' },
};
/** Newest first. Each student has the same two. */
export const pastPackets: PastPacket[] = [{ period: 'nov', sent: 'Nov 14' }, { period: 'oct', sent: 'Oct 10' }];
