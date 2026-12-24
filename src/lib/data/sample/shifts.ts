// Volunteer shifts still open this spring, and the one another parent has offered to swap.
import type { OpenShift, SwapOffer } from '../types';

/** Hours a family owes each semester with students in both tracks. */
export const volunteerGoal = 18;
/** And with students in one track only. */
export const oneTrackGoal = 12;

// Nothing falls in spring break (Mar 29 – Apr 2), when campus is closed.
export const openShifts: OpenShift[] = [
  { id: 'o1', role: 'Front Desk', date: 'Tue, Mar 16', mon: 'MAR', day: '16', dow: 'Tue', time: '11:45 AM – 3:45 PM', hrs: 4, am: false },
  { id: 'o2', role: 'Study Hall Monitor', date: 'Thu, Mar 18', mon: 'MAR', day: '18', dow: 'Thu', time: '11:45 AM – 3:45 PM', hrs: 4, am: false },
  { id: 'o3', role: 'Campus Setup', date: 'Mon, Mar 22', mon: 'MAR', day: '22', dow: 'Mon', time: '7:15 – 8:15 AM', hrs: 1, am: true },
  { id: 'o4', role: 'Hallway Monitor', date: 'Mon, Mar 22', mon: 'MAR', day: '22', dow: 'Mon', time: '7:45 AM – 1:00 PM', hrs: 5.25, am: true },
  { id: 'o5', role: 'Study Hall Monitor', date: 'Wed, Mar 24', mon: 'MAR', day: '24', dow: 'Wed', time: '7:45 AM – 1:00 PM', hrs: 5.25, am: true },
  { id: 'o9', role: 'Front Desk', date: 'Mon, Apr 5', mon: 'APR', day: '5', dow: 'Mon', time: '7:45 – 11:45 AM', hrs: 4, am: true },
  { id: 'o6', role: 'Lunch Monitor', date: 'Tue, Apr 6', mon: 'APR', day: '6', dow: 'Tue', time: '11:45 AM – 1:00 PM', hrs: 1.25, am: false },
  { id: 'o7', role: 'Campus Teardown', date: 'Wed, Apr 7', mon: 'APR', day: '7', dow: 'Wed', time: '2:30 – 4:00 PM', hrs: 1.5, am: false },
  { id: 'o10', role: 'Lunch Monitor', date: 'Thu, Apr 8', mon: 'APR', day: '8', dow: 'Thu', time: '11:45 AM – 1:00 PM', hrs: 1.25, am: false },
  { id: 'o8', role: 'Library Helper', date: 'Thu, Apr 15', mon: 'APR', day: '15', dow: 'Thu', time: '8:30 – 10:00 AM', hrs: 1.5, am: true },
];

export const swapOffer: SwapOffer = { mon: 'FEB', day: '10', role: 'Hallway Monitor', when: 'Wed · 7:45 AM – 1:00 PM', hrs: 5.25, by: 'Amanda R.' };
