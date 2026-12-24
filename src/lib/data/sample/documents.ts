// The documents the portal can open. Each is a title, a file name and [heading, text] parts.
import type { Doc } from '../types';

export const documents: Record<string, Doc> = {
  handbook: { title: 'Membership Handbook 2026–27', file: 'Membership-Handbook-2026-27', parts: [
    ['1. Welcome', 'The Cedar Grove Co-op is a parent-led homeschool co-op. Families share the work of running classes, so every family helps on campus during the year. This handbook explains how membership, classes, volunteering and payments work.'],
    ['2. Membership', 'Membership is renewed each year before class registration opens. One membership covers every student in the family. Membership fees are not refundable after the first week of classes.'],
    ['3. Parent Participation Commitment', 'A track is the pair of days your students come: Monday and Wednesday, or Tuesday and Thursday. Each family signs up for 12 hours for one track each semester, or 18 hours for both. Sign in at the coordinator desk to get credit. Arriving 15 or more minutes late means owing one more shift of the same length. Missing a shift means owing that shift and one more. Hours owed this way are charged at $22.50 each.'],
    ['4. Campus days and drop-off', 'Classes meet Monday through Thursday. Drop-off opens at 8:30 AM and the first period starts at 8:45 AM. Students in TK–3rd grade wear lanyards with their schedule.'],
    ['5. Lunch', 'Students may bring lunch or order from the lunch café. Orders for the next week close Friday at noon and are added to the family balance.'],
    ['6. Payments', 'Class fees are due by the dates on your invoice. Charter-funded classes are billed to your charter school. Balances more than 30 days past due may place a hold on registration.'],
  ] },
  'campus-map': { title: 'Campus Map', file: 'Campus-Map', parts: [
    ['Front of campus', 'Front desk and coordinator desk, Library, Rooms 1 to 4.'],
    ['Main building', 'Rooms 5 to 9, Lab, Art studio, Main hall and Stage.'],
    ['Outside', 'Gym, Patio (lunch), Garden and the field.'],
    ['Drop-off and pick-up', 'Use the front loop. Sign in at the front desk if you stay on campus.'],
  ] },
  lanyard: { title: 'TK–3rd Lanyard Schedule', file: 'Lanyard-Schedule-TK-3rd', parts: [
    ['Period 1', '8:45 – 9:45'], ['Period 2', '9:55 – 10:55'], ['Period 3', '11:05 – 12:05'], ['Lunch on the patio', '12:05 – 12:50'], ['Period 4', '12:50 – 1:50'], ['Period 5', '2:00 – 3:00'],
    ['Lanyards', 'Students in TK–3rd grade wear a lanyard with their rooms on it. Pick it up at the front desk on the first day.'],
  ] },
  yearbook: { title: 'Yearbook Orders', file: 'Yearbook-Orders', parts: [['Price', '$30 for a printed yearbook.'], ['Order by', 'Friday, March 5, 2027.'], ['How to order', 'Return this form to the front desk. The cost is added to your balance.']] },
  faqs: { title: 'Frequently Asked Questions', file: 'FAQs', parts: [
    ['When are classes?', 'Monday through Thursday, 8:45 AM to 3:00 PM.'],
    ['How many volunteer hours do we owe?', '12 hours each semester for one track, or 18 for both. A track is the pair of days your students come: Monday and Wednesday, or Tuesday and Thursday.'],
    ['Can charter funds pay for classes?', 'Yes. Charter-funded classes are billed to your school.'],
    ['How do I order lunch?', 'Use Order lunch in the portal. Orders for the next week close Friday at noon.'],
  ] },
  'homeschooling-options': { title: 'Homeschooling Options', file: 'Homeschooling-Options', parts: [['Independent', 'Your family files its own paperwork and pays for classes directly.'], ['Charter school', 'A charter teacher checks in with you, and charter funds can pay for classes.'], ['Not sure?', 'Book a campus tour and ask us. We are happy to talk it through.']] },
  newsletters: { title: 'Newsletter Archive', file: 'Newsletters', parts: [['December 2026', "Spring registration is open, the winter showcase is Dec 17, and Parent's Night Out is Jan 9."], ['November 2026', 'Picture day, Thanksgiving break, and thank you to our fall festival volunteers.'], ['October 2026', 'Fall festival on Oct 29. Costume parade starts at noon.']] },
};
