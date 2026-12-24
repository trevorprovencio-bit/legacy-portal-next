// The family signed in to the demo: who they are, what they owe, their shifts and their past payments.
import type { FamilyAccount } from '../types';

export const family: FamilyAccount = {
  name: 'Carter',
  parents: [
    { role: 'Primary', name: 'Daniel Carter', email: 'daniel.c@example.com', phone: '(760) 555-0142' },
    { role: 'Secondary', name: 'Rachel Carter', email: 'rachel.c@example.com', phone: '(760) 555-0187' },
  ],
  address: '1234 Sample Lane, Anytown, CA 90000',
  contacts: ['Grandma Rose · (760) 555-0110', 'Uncle Dave · (760) 555-0133'],
  alsoPicksUp: ['Grandma Rose'],
  passwordChanged: '2026-08-03',
  /** `usualLunch` is a day (0 is Monday) and a place in the lunch menu. */
  students: [
    { name: 'Lucy', grade: '2nd grade', firstClass: 'Marine Biology', lunchPref: 'No pork', usualLunch: { 1: 0 }, charterTeacher: { name: 'Ms. Hart', ini: 'H', role: 'Charter teacher, Anytown Charter', email: 'hart@example.com' }, charterSchool: 'Anytown Charter' },
    { name: 'Owen', grade: '6th grade', firstClass: 'Pre-Algebra', lunchPref: 'None', usualLunch: {}, charterTeacher: { name: 'Mr. Lopez', ini: 'L', role: 'Charter teacher, Anytown Charter', email: 'lopez@example.com' }, charterSchool: 'Anytown Charter' },
  ],
  /** Registration offers this fall's Tuesday classes to start from, by id in spring-catalog.ts. */
  springPicks: { Lucy: ['t1', 't4', 't7', 't10', 't13'], Owen: ['t3', 't6', 't9', 't12', 't15'] },
  /** What they owe. Payments clear these from the top. */
  charges: [
    { id: 'f1', group: 'fees', label: 'Setup shift, Sep 21 · late', long: 'Setup shift, Mon Sep 21 · 30 min late', how: 'One more shift: 1 hour × $22.50', due: 'Oct 5', amt: 22.5 },
    { id: 'f2', group: 'fees', label: 'Lunch shift, Oct 27 · missed', long: 'Lunch shift, Tue Oct 27 · missed', how: 'That shift and one more: 2 × 1.25 hours × $22.50', due: 'Nov 11', amt: 56.25 },
    { id: 'f3', group: 'fees', label: 'Setup shift, Nov 9 · missed', long: 'Setup shift, Mon Nov 9 · missed', how: 'That shift and one more: 2 × 1 hour × $22.50', due: 'Nov 28', amt: 45 },
    { id: 'c1', group: 'classes', ini: 'C', who: 'Ms. Claire', label: 'Marine Biology, class balance', amt: 45 },
    { id: 'c2', group: 'classes', ini: 'D', who: 'Coach Dana', label: 'Kidokinetics Sports Play, class balance', amt: 40 },
    { id: 'c3', group: 'classes', ini: 'O', who: 'Mrs. Ortiz', label: 'Harmony Grove Ceramics, class balance', amt: 40 },
  ],
  pastPayments: [
    { date: '2026-11-02', label: 'Class fees', amt: 350 },
    { date: '2026-08-15', label: 'Fall registration', amt: 700 },
  ],
  card: { label: 'Visa ending 4242', short: 'Visa 4242', note: 'Expires 08/28' },
  bank: { label: 'the bank account ending 0917', note: 'Checking ending 0917 · no fee' },
  fallShifts: [
    { id: 'f1', mon: 'SEP', day: '14', role: 'Campus Setup', when: 'Mon · 7:15 – 8:15 AM', who: 'Daniel', hrs: 1 },
    { id: 'f2', mon: 'OCT', day: '8', role: 'Front Desk', when: 'Thu · 11:45 AM – 3:45 PM', who: 'Rachel', hrs: 4 },
    { id: 'f3', mon: 'NOV', day: '4', role: 'Study Hall Monitor', when: 'Wed · 7:45 AM – 1:00 PM', who: 'Rachel', hrs: 5.25 },
    { id: 'f4', mon: 'DEC', day: '2', role: 'Hallway Monitor', when: 'Wed · 7:45 AM – 1:00 PM', who: 'Daniel', hrs: 5.25 },
    { id: 'f5', mon: 'DEC', day: '10', role: 'Lunch Monitor', when: 'Thu · 11:45 AM – 1:00 PM', who: 'Daniel', hrs: 1.25 },
    { id: 'f6', mon: 'DEC', day: '10', role: 'Campus Teardown', when: 'Thu · 2:30 – 4:00 PM', who: 'Daniel', hrs: 1.5 },
  ],
  springShifts: [
    { id: 's1', mon: 'JAN', day: '6', role: 'Lunch Monitor', when: 'Wed · 11:45 AM – 1:00 PM', who: 'Daniel', hrs: 1.25 },
    { id: 's2', mon: 'FEB', day: '4', role: 'Study Hall Monitor', when: 'Thu · 11:45 AM – 3:00 PM', who: 'Rachel', hrs: 3.25 },
    { id: 's3', mon: 'APR', day: '22', role: 'Campus Teardown', when: 'Thu · 2:30 – 4:00 PM', who: 'Daniel', hrs: 1.5 },
    { id: 's4', mon: 'APR', day: '29', role: 'Campus Teardown', when: 'Thu · 2:30 – 4:00 PM', who: 'Daniel', hrs: 1.5 },
  ],
  /** In the notification bell, under anything new. The next shift and the balance are added to it. */
  notices: [{ title: 'Ms. Claire sent a message', sub: 'Marine Biology · Monday', href: '/messages?to=Ms.%20Claire' }],
};
