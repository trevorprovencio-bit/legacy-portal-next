// What the office sees in Admin: staff, shift coverage, announcements and recent activity.
import type { Office } from '../types';

export const office: Office = {
  owner: 'Amanda R.',
  coordinator: 'Lisa M.',
  registrations: 96,
  newFamilies: 6,
  coverageWeek: '2027-03-22',
  /** Each day's shifts: the role, the time and who has it. The open ones are the same shifts parents see in shifts.ts. */
  coverage: [
    ['Monday', [['Campus Setup', '7:15 – 8:15 AM', null], ['Hallway Monitor', '7:45 AM – 1:00 PM', null], ['Lunch Monitor', '11:45 AM – 1:00 PM', 'Amanda R.'], ['Teardown', '2:30 – 4:00 PM', 'Lisa M.']]],
    ['Tuesday', [['Front Desk', '11:45 AM – 3:45 PM', 'Kara S.'], ['Hallway Monitor', '7:45 AM – 1:00 PM', 'Jon B.'], ['Lunch Monitor', '11:45 AM – 1:00 PM', 'Theo V.'], ['Teardown', '2:30 – 4:00 PM', 'Mia T.']]],
    ['Wednesday', [['Campus Setup', '7:15 – 8:15 AM', 'Rosa G.'], ['Study Hall Monitor', '7:45 AM – 1:00 PM', null], ['Lunch Monitor', '11:45 AM – 1:00 PM', 'Mark H.'], ['Teardown', '2:30 – 4:00 PM', 'Paul D.']]],
    ['Thursday', [['Front Desk', '11:45 AM – 3:45 PM', 'Beth K.'], ['Study Hall Monitor', '11:45 AM – 3:45 PM', 'Nate W.'], ['Lunch Monitor', '11:45 AM – 1:00 PM', 'Gina L.'], ['Teardown', '2:30 – 4:00 PM', 'Ines P.']]],
  ],
  texts: { used: 412, limit: 1500 },
  audiences: [{ label: 'All families', count: 128 }, { label: 'Tuesday families', count: 74 }, { label: 'Teachers', count: 18 }, { label: 'Marine Biology', count: 14 }, { label: 'Families short on hours', count: 31 }],
  team: [
    { name: 'Amanda R.', role: 'Owner', access: ['Everything'], seen: 'Active now' },
    { name: 'Lisa M.', role: 'Volunteer coordinator', access: ['Shift coverage', 'Shift reminders'], seen: 'Active 10 min ago' },
    { name: 'Kara S.', role: 'Treasurer', access: ['Payments', 'Teacher payouts', 'Accounting'], seen: 'Active yesterday' },
    { name: 'Jon B.', role: 'Registrar', access: ['Classes', 'Registration', 'Family records'], seen: 'Active Mon' },
  ],
  roles: [
    { name: 'Owner', body: 'Everything, including billing, payouts and who has access.' },
    { name: 'Volunteer coordinator', body: 'Shift coverage and shift reminders. No payments or family records.' },
    { name: 'Treasurer', body: 'Payments, invoices and teacher payouts.' },
    { name: 'Registrar', body: 'Classes, registration and family records.' },
  ],
  dateLog: [{ what: 'Added "Spring tuition due" on Jan 15', who: 'Kara S. · Dec 10' }, { what: 'Moved "Field day" to May 19', who: 'Amanda R. · Dec 2' }],
  live: [
    { what: 'Jen K. signed up for Monday Campus Setup', tone: 'good', fill: { day: 'Monday', role: 'Campus Setup', who: 'Jen K.' } },
    { what: 'Rivera family registered for spring', tone: 'info', reg: true },
    { what: 'Patel family paid $310.00', tone: 'good' },
    { what: 'Mrs. Nguyen posted a class update', tone: 'teacher' },
    { what: 'Sam O. signed up for Wednesday Study Hall Monitor', tone: 'good', fill: { day: 'Wednesday', role: 'Study Hall Monitor', who: 'Sam O.' } },
    { what: 'Brooks family registered for spring', tone: 'info', reg: true },
    { what: 'Lunch orders: 24 placed for Monday', tone: 'lunch' },
    { what: 'Tran family paid $175.00', tone: 'good' },
    { what: 'Ellie W. signed up for Monday Hallway Monitor', tone: 'good', fill: { day: 'Monday', role: 'Hallway Monitor', who: 'Ellie W.' } },
    { what: 'Garcia family registered for spring', tone: 'info', reg: true },
  ],
  activity: [{ what: 'Nguyen family paid $120.00', when: '2 min' }, { what: '3 shifts picked up from the swap board', when: '1 hr' }, { what: 'Ms. Claire posted a class update', when: '3 hrs' }, { what: '6 spring registrations', when: 'Today' }, { what: 'Weekly update emailed to 128 families', when: 'Mon' }],
  announcements: [{ msg: 'Campus closed today for weather. Stay safe!', meta: 'All families · Text, email, app', when: 'Dec 3' }, { msg: 'Lunch shift still open tomorrow 11:45. Grab it in the portal!', meta: 'Families short on hours · Text', when: 'Nov 18' }, { msg: 'Picture day is Thursday. Dress your best!', meta: 'All families · Email, app', when: 'Nov 2' }],
};
