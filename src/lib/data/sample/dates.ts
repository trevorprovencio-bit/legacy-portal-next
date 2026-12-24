// The school year: today in the demo, the semesters, the class periods and the co-op's calendar.
import type { CoopDate, SchoolYear } from '../types';

/** The demo is always on this day, so its story stays the same whenever it is opened. */
export const today = '2026-12-15';
/** And at this time, between Period 2 and Period 3. */
export const now = '11:00';
export const year: SchoolYear = {
  first: '2026-08-01',
  last: '2027-06-30',
  terms: { fall: ['2026-09-08', '2026-12-17'], spring: ['2027-01-06', '2027-05-20'] },
  days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'],
  periods: [[1, '8:45', '9:45'], [2, '9:55', '10:55'], [3, '11:05', '12:05'], [4, '12:50', '1:50'], [5, '2:00', '3:00']],
  lunch: ['12:05', '12:50'],
};

const event = (id: string, date: string, title: string, time: string, about: string, href?: string, cta?: string): CoopDate => ({ id, date, title, type: 'event', time, about, href, cta });
const deadline = (id: string, date: string, title: string, time: string, about: string, href?: string, cta?: string): CoopDate => ({ id, date, title, type: 'deadline', time, about, href, cta });
const off = (id: string, date: string, title: string, end?: string): CoopDate => ({ id, date, end, title, type: 'off', time: 'No classes' });

export const dates: CoopDate[] = [
  event('picnic', '2026-09-04', 'Back-to-school picnic', '5:00 – 7:00 PM', 'Park lawn. Bring a blanket and a dish to share.'),
  off('labor', '2026-09-07', 'Labor Day'),
  event('fall', '2026-09-08', 'First day of fall classes', 'All day', 'Drop-off opens at 8:30 AM. Pick up lanyards at the front desk.', '/schedule', 'See the schedule'),
  event('festival', '2026-10-29', 'Fall festival', '12:00 – 3:00 PM', 'Games, a costume parade and a bake sale on the patio.'),
  off('veterans', '2026-11-11', 'Veterans Day'),
  off('thanksgiving', '2026-11-23', 'Thanksgiving break', '2026-11-27'),
  event('showcase', '2026-12-17', 'Winter showcase', '1:00 – 2:30 PM', 'Classes share songs, art and projects in the main hall. Last day before winter break.'),
  deadline('lunch', '2026-12-18', 'Lunch orders close for January', '12:00 PM', 'Order January lunches by noon.', '/lunch', 'Order lunch'),
  off('winter', '2026-12-18', 'Winter break', '2027-01-05'),
  event('spring', '2027-01-06', 'Spring classes begin', 'All day', 'First day of the spring semester. Drop-off opens at 8:30 AM. Check your schedule for room changes.', '/schedule?term=spring', 'See the schedule'),
  event('pno', '2027-01-09', "Parent's Night Out", '4:00 – 7:00 PM', 'Drop the kids off for dinner, snacks and a movie. $25 per student.', '/events?event=pno', 'Register'),
  event('tour', '2027-01-12', 'Campus tour for new families', '10:00 – 11:00 AM', 'Invite a family to tour classrooms and meet teachers.', '/events?event=tour', 'RSVP'),
  deadline('closes', '2027-01-15', 'Spring registration closes', '11:59 PM', 'Renew your membership and choose spring classes.', '/registration', 'Register now'),
  deadline('tuition', '2027-01-15', 'Spring tuition due', '11:59 PM', 'Pay spring class fees, or set up a payment plan.', '/payments', 'Pay now'),
  off('mlk', '2027-01-18', 'MLK Day'),
  event('belt', '2027-01-25', 'Martial arts belt check', '2:00 – 3:00 PM', 'Families are welcome to watch in the gym.', '/events?event=belt', 'See the event'),
  event('valentine', '2027-02-11', 'Valentine craft day', '12:05 – 12:50 PM', 'Kids make cards during lunch. All supplies provided.', '/events?event=valentine', 'See the event'),
  off('presidents', '2027-02-15', "Presidents' Day"),
  deadline('hours', '2027-02-19', 'Volunteer hours check-in', 'All day', 'Each family needs at least 6 spring hours signed up.', '/volunteering', 'Sign up for a shift'),
  deadline('yearbook', '2027-03-05', 'Yearbook orders due', '11:59 PM', 'Order a printed yearbook for $30.', '/resources/handbook?d=yearbook', 'Open the order form'),
  event('science', '2027-03-11', 'Science fair', '1:00 – 3:00 PM', 'Projects from every science class, judged by parent volunteers.'),
  off('springbreak', '2027-03-29', 'Spring break', '2027-04-02'),
  event('field', '2027-05-19', 'Field day', '9:00 AM – 12:00 PM', 'Relay races and water games on the field. Wear sneakers.'),
  event('last', '2027-05-20', 'Spring showcase and last day', '1:00 – 2:30 PM', 'End-of-year performances and a farewell for graduating students.'),
  off('memorial', '2027-05-31', 'Memorial Day'),
];
