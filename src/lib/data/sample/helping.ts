// Today's volunteers for the check-in screen, and the sign-up sheets and year-long jobs (made-up names).
import type { HelperShift, Job, Sheet } from '../types';

/** What a coordinator types to leave the check-in screen, until the office picks another. */
export const checkInPin = '2468';

/** `family` is an id from families.ts. `in` and `out` are for people who checked in before the demo's 11:00 AM. */
export const todayShifts: HelperShift[] = [
  { id: 't1', role: 'Campus Setup', time: '7:15 – 8:15 AM', hrs: 1, who: 'Troy Owens', family: 'owens', in: '07:10', out: '08:17' },
  { id: 't2', role: 'Hallway Monitor', time: '7:45 AM – 1:00 PM', hrs: 5.25, who: 'Tessa Brooks', family: 'brooks', in: '07:41' },
  { id: 't3', role: 'Study Hall Monitor', time: '7:45 AM – 1:00 PM', hrs: 5.25, who: 'Kurt Jensen', family: 'jensen', in: '08:06' },
  { id: 't4', role: 'Library Helper', time: '10:30 AM – 12:00 PM', hrs: 1.5, who: 'Petra Novak', family: 'novak' },
  { id: 't5', role: 'Front Desk', time: '11:45 AM – 3:45 PM', hrs: 4, who: 'Iris Garcia', family: 'garcia' },
  { id: 't6', role: 'Lunch Monitor', time: '11:45 AM – 1:00 PM', hrs: 1.25, who: 'Kim Tran', family: 'tran' },
  { id: 't7', role: 'Lunch Monitor', time: '11:45 AM – 1:00 PM', hrs: 1.25 },
  { id: 't8', role: 'Campus Teardown', time: '2:30 – 4:00 PM', hrs: 1.5, who: 'Luis Rivera', family: 'rivera' },
  { id: 't9', role: 'Campus Teardown', time: '2:30 – 4:00 PM', hrs: 1.5, who: 'Ana Lopez', family: 'lopez' },
];

export const sheets: Sheet[] = [
  { id: 'showcase', title: 'Winter showcase reception', date: '2026-12-17', about: 'Drop food off at the front desk by noon.', items: [
    { id: 'cookies', name: 'Cookies or bars, 2 dozen', need: 6, filled: ['Tessa B.', 'Kim T.', 'Iris G.', 'Joan K.'] },
    { id: 'drinks', name: 'Juice or water, 1 case', need: 3, filled: ['Wes C.'] },
    { id: 'plates', name: 'Paper plates and napkins', need: 2, filled: ['Mira P.', 'Dean H.'] },
    { id: 'tables', name: 'Set up tables at 12:15 PM', need: 4, filled: ['Troy O.'] },
  ] },
  { id: 'science-fair', title: 'Science fair helpers', date: '2027-03-11', about: 'Judges get a score sheet and a short talk at 12:45 PM.', items: [
    { id: 'judge', name: 'Judge a grade level', need: 5, filled: ['Paul E.', 'Marta D.'] },
    { id: 'boards', name: 'Hang project boards', need: 2, filled: [] },
  ] },
];

export const jobs: Job[] = [
  { id: 'newsletter', name: 'Newsletter editor', about: 'Collect news from teachers and send it out on the first Monday.', time: 'About 3 hours a month' },
  { id: 'library', name: 'Library organizer', about: 'Shelve returns and check in new books.', time: 'About 1 hour a week' },
  { id: 'yearbook', name: 'Yearbook photographer', about: 'Take photos at events and share them with the yearbook class.', time: 'About 2 hours a month', who: 'Gwen F.' },
  { id: 'supplies', name: 'Supply closet manager', about: 'Keep a list of what is low and tell the office.', time: 'About 1 hour a month' },
  { id: 'spirit', name: 'Spirit wear table', about: 'Run the shirt table at the picnic, festival and showcases.', time: '4 events a year', who: 'Sara Q.' },
];
