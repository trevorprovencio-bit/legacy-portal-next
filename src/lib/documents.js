// The documents the portal can open (sample text). Each is a title, a file name and [heading, text] parts.
import { CLASS_DATA, shortTeacher } from './class-data';
import { bill, money } from './family-bill';
import { wrap } from './files';
import { byLine, postsOf } from './teaching';

const DOCS = {
  handbook: { title: 'Membership Handbook 2026–27', file: 'Membership-Handbook-2026-27', parts: [
    ['1. Welcome', 'The Cedar Grove Co-op is a parent-led homeschool co-op. Families share the work of running classes, so every family helps on campus during the year. This handbook explains how membership, classes, volunteering and payments work.'],
    ['2. Membership', 'Membership is renewed each year before class registration opens. One membership covers every student in the family. Membership fees are not refundable after the first week of classes.'],
    ['3. Parent Participation Commitment', 'Each family signs up for 12 hours per track each semester, or 18 hours for both tracks. Sign in at the coordinator desk to get credit. Arriving 15 or more minutes late means making up one equal shift. A missed shift is made up, plus one extra shift.'],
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
    ['How many volunteer hours do we owe?', '12 hours per track each semester, or 18 for both tracks.'],
    ['Can charter funds pay for classes?', 'Yes. Charter-funded classes are billed to your school.'],
    ['How do I order lunch?', 'Use Order lunch in the portal. Orders for the next week close Friday at noon.'],
  ] },
  'homeschooling-options': { title: 'Homeschooling Options', file: 'Homeschooling-Options', parts: [['Independent', 'Your family files its own paperwork and pays for classes directly.'], ['Charter school', 'A charter teacher checks in with you, and charter funds can pay for classes.'], ['Not sure?', 'Book a campus tour and ask us. We are happy to talk it through.']] },
  newsletters: { title: 'Newsletter Archive', file: 'Newsletters', parts: [['December 2026', "Spring registration is open, the winter showcase is Dec 17, and Parent's Night Out is Jan 9."], ['November 2026', 'Picture day, Thanksgiving break, and thank you to our fall festival volunteers.'], ['October 2026', 'Fall festival on Oct 29. Costume parade starts at noon.']] },
};

/** The documents an owner can edit in Admin, with their sample text. */
export const editableDocs = () => Object.entries(DOCS).map(([id, doc]) => ({ id, title: doc.title, parts: doc.parts }));

export const docHref = (id, cls) => '/resources/handbook?d=' + id + (cls ? '&cls=' + encodeURIComponent(cls) : '');

/** Finds a document by the id in the page address. Class files also need the class name. */
export function getDocument(id, cls, store) {
  if (id === 'statement') {
    const b = bill(store), paid = (store.payments || []).map((p) => [p.label + ' · Dec 15', money(p.amt)]);
    return { title: 'Account Statement', file: 'Carter-Statement-Dec-2026', back: '/payments', parts: [
      ['Carter family', 'As of December 15, 2026'],
      ['Balance due', money(b.due)],
      ...b.items.map((x) => [x.label, money(x.left)]),
      ['Payments received', ' '], ...paid, ['Nov 2 · Class fees', '$350.00'], ['Aug 15 · Fall registration', '$700.00'],
    ] };
  }
  const k = CLASS_DATA[cls];
  if (k && ['syllabus', 'recap', 'supplies'].includes(id)) {
    const back = 'class', base = { back, cls }, slug = cls.replace(/[–—]/g, '-').replace(/[^A-Za-z0-9-]+/g, '-');
    if (id === 'syllabus') return { ...base, title: cls + ' Syllabus, Fall 2026', file: slug + '-syllabus', parts: [['Teacher', shortTeacher(k.teacher) + ' · ' + k.room], ['When', k.when], ['About the class', k.about], ['Ages', k.ages], ['Units', 'Getting started, core skills, projects and review.']] };
    if (id === 'recap') return { ...base, title: cls + ' Weekly Recap', file: slug + '-recap', parts: postsOf(store, cls).map((p) => [p.title, p.body + ' (' + byLine(cls, p) + ')']) };
    return { ...base, title: cls + ' Supply List', file: slug + '-supplies', parts: [['Provided in class', 'All materials are included in the class fee.'], ['Bring from home', 'A water bottle and a labeled backpack.']] };
  }
  const doc = DOCS[id] || DOCS.handbook, edit = ((store.site || {}).docs || {})[DOCS[id] ? id : 'handbook'];
  return edit && edit.parts ? { ...doc, parts: edit.parts } : doc;
}
/** The same document as pages of PDF lines, for `pdf` in files.js. */
export function docPages(doc) {
  const pages = [[[22, doc.title, 1], [11, 'Cedar Grove Co-op - sample document for the prototype'], [11, ' ']]];
  let room = 600;
  doc.parts.forEach(([h, t]) => {
    const lines = [...wrap(13, h, 1), ...wrap(11, t), [6, ' ']];
    const height = lines.reduce((a, [size]) => a + size + 8, 0);
    if (height > room) { pages.push([]); room = 660; }
    pages[pages.length - 1].push(...lines);
    room -= height;
  });
  return pages;
}
