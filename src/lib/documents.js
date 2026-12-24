// The documents the portal can open, and the ones it makes: statements and class files.
import { coop } from './data';
import { CLASS_DATA, shortTeacher } from './class-data';
import { TODAY, longDay, shortDay } from './co-op-dates';
import { bill, money } from './family-bill';
import { wrap } from './files';
import { byLine, postsOf } from './teaching';

const DOCS = coop.documents;

/** The documents an owner can edit in Admin, with their sample text. */
export const editableDocs = () => Object.entries(DOCS).map(([id, doc]) => ({ id, title: doc.title, parts: doc.parts }));

export const docHref = (id, cls) => '/resources/handbook?d=' + id + (cls ? '&cls=' + encodeURIComponent(cls) : '');

/** Finds a document by the id in the page address. Class files also need the class name. */
export function getDocument(id, cls, store) {
  if (id === 'statement') {
    const b = bill(store), paid = (store.payments || []).map((p) => [p.label + ' · ' + shortDay(TODAY), money(p.amt)]);
    return { title: 'Account Statement', file: coop.family.name + '-Statement-' + shortDay(TODAY).slice(0, 3) + '-' + TODAY.slice(0, 4), back: '/payments', parts: [
      [coop.family.name + ' family', 'As of ' + longDay(TODAY).split(', ')[1] + ', ' + TODAY.slice(0, 4)],
      ['Balance due', money(b.due)],
      ...b.items.map((x) => [x.label, money(x.left)]),
      ['Payments received', ' '], ...paid, ...coop.family.pastPayments.map((p) => [shortDay(p.date) + ' · ' + p.label, money(p.amt)]),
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
