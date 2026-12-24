// The guided demo's script. Each step opens a real screen and asks for one or two taps.
import { coop } from '@/lib/data';
import { toFamily, SAMPLE_JOIN } from '@/lib/new-family';
import { bill } from '@/lib/family-bill';
import type { Shared } from '@/lib/shared';
import { openShifts, signUp } from '@/lib/shifts';
import { regSetup } from '@/lib/spring-catalog';
import { TODAY } from '@/lib/co-op-dates';
import { classNow, fullName, isNew, marksOf, postsOf, rosterOf, saveMarks, savePosts, type Marks } from '@/lib/teaching';

// The visitor's packets are saved by CharterPacket.jsx, which has no type for them.
type State = Shared & { packets?: unknown[] };
export type Task = {
  /** What to do, in one short line. */
  say: string;
  /** The thing to ring. */
  target: (doc: Document) => Element | null | undefined;
  /** Whether it has been done. Left out when there is only something to look at. */
  done?: (d: State, doc: Document) => boolean;
  /** Text to type in for the visitor, by CSS selector. */
  fill?: [string, string][];
};
export type Step = {
  who: string;
  side: 'Parent' | 'Teacher' | 'New family';
  path: string;
  title: string;
  about: string;
  tasks: Task[];
  /** What just happened, once every task is done, and what to ring then. */
  result: string;
  shows?: (doc: Document) => Element | null | undefined;
  /** Gets the sample data ready when the step opens. */
  start?: (d: State) => State;
  /** The same outcome for someone who skipped the step, so later steps still make sense. */
  skip?: (d: State) => State;
};

const [lucy, owen] = coop.family.students.map((s) => s.name);
const [parent] = coop.family.parents;
const byText = (root: ParentNode | null | undefined, selector: string, text: string) => [...(root?.querySelectorAll(selector) ?? [])].find((x) => x.textContent?.trim().startsWith(text));
const named = (doc: Document, label: string) => doc.querySelector(`[aria-label="${label}"]`);

const UPDATE = { title: 'We built a penguin colony', body: 'Each student made a paper penguin and we worked out how the colony stays warm. Ask your student which spot in the huddle is warmest.' };
const lucyAway = (d: State) => marksOf(d, classNow(d), TODAY)?.[fullName(lucy)]?.mark === 'absent';
const posted = (d: State) => postsOf(d, classNow(d).name).some(isNew);

const PARENT = parent.name + ', a parent';
const TEACHER = coop.teacherSignedIn + ', a teacher';

export const STEPS: Step[] = [
  {
    who: PARENT, side: 'Parent', path: '/', title: 'See one child’s day',
    about: lucy + ' and ' + owen + ' have different classes and teachers. One switch changes the whole page.',
    tasks: [{ say: 'Tap ' + owen + '.', target: (doc) => byText(named(doc, 'Viewing'), 'button', owen[0] + owen), done: (d) => d.kid === owen }],
    result: 'Now it’s ' + owen + '’s day, and the switch stays on ' + owen + ' from page to page.',
    shows: (doc) => named(doc, 'Today'),
  },
  {
    who: TEACHER, side: 'Teacher', path: '/teacher/attendance', title: 'Take attendance',
    about: 'Marine Biology meets today, and ' + lucy + ' isn’t here.',
    tasks: [
      { say: 'Tap Absent next to ' + lucy + '.', target: (doc) => byText(named(doc, fullName(lucy)), 'button', 'Absent'), done: (d, doc) => lucyAway(d) || byText(named(doc, fullName(lucy)), 'button', 'Absent')?.getAttribute('aria-pressed') === 'true' },
      { say: 'Mark everyone else here in one tap.', target: (doc) => byText(doc, 'main button', 'Mark '), done: (d, doc) => lucyAway(d) || !byText(doc, 'main button', 'Mark ') },
      { say: 'Tap Save attendance.', target: (doc) => byText(doc, 'main button', 'Save attendance'), done: lucyAway },
    ],
    result: 'Saved. ' + lucy + '’s family sees it right away.',
    shows: (doc) => named(doc, fullName(lucy))?.parentElement,
    skip: (d) => {
      if (lucyAway(d)) return d;
      const cls = classNow(d), marks: Marks = Object.fromEntries(rosterOf(d, cls).map((s) => [s.name, { mark: 'here' }]));
      return { ...d, ...saveMarks(d, cls, TODAY, { ...marks, [fullName(lucy)]: { mark: 'absent', why: coop.absenceReasons[3] } }) };
    },
  },
  {
    who: TEACHER, side: 'Teacher', path: '/teacher/updates', title: 'Tell families about class',
    about: 'A title and a few sentences is plenty. This one is written for you, and you can change it.',
    tasks: [{ say: 'Tap Post update.', target: (doc) => byText(doc, 'form button', 'Post update'), done: posted, fill: [['form input:not([type="file"])', UPDATE.title], ['form textarea', UPDATE.body]] }],
    result: 'Posted. Next, see what the parents see.',
    shows: (doc) => doc.querySelector('main article'),
    skip: (d) => (posted(d) ? d : { ...d, ...savePosts(d, classNow(d).name, [{ id: 'post-demo', date: TODAY, ...UPDATE }, ...postsOf(d, classNow(d).name)]) }),
  },
  {
    who: PARENT, side: 'Parent', path: '/classes', title: 'See it as a parent',
    about: 'This is ' + lucy + '’s class page. What the teacher just did is already here.',
    start: (d) => ({ ...d, kid: lucy }),
    tasks: [
      { say: 'Here’s the new update.', target: (doc) => doc.querySelector('main article') },
      { say: 'Now tap Attendance.', target: (doc) => byText(doc, '[role="tab"]', 'Attendance'), done: (_, doc) => byText(doc, '[role="tab"]', 'Attendance')?.getAttribute('aria-selected') === 'true' },
    ],
    result: lucy + '’s absence is on her record, with nothing to forward or look up.',
    shows: (doc) => byText(doc, 'main p', 'Dec 15') ?? byText(doc, 'main p', 'Tue, Dec 15'),
  },
  {
    who: PARENT, side: 'Parent', path: '/volunteering', title: 'Pick up a volunteer shift',
    about: 'Parents see the hours they owe and every open shift in one place.',
    tasks: [
      { say: 'Tap Sign up on any open shift.', target: (doc) => byText(named(doc, 'Open shifts'), 'button', 'Sign up'), done: (d, doc) => !!d.added?.length || !!named(doc, 'Open shifts')?.querySelector('.row .btn-primary + .btn-primary') },
      { say: 'Choose who’s going.', target: (doc) => named(doc, 'Open shifts')?.querySelector('[role="alert"] button, .row .btn-primary + .btn-primary') ?? byText(named(doc, 'Open shifts'), 'button', 'Sign up'), done: (d) => !!d.added?.length },
    ],
    result: 'It’s on the family calendar, and it counts toward their hours.',
    shows: (doc) => named(doc, 'Open shifts')?.querySelector('[role="status"] > div'),
    skip: (d) => (d.added?.length ? d : { ...d, ...signUp(d, openShifts(d)[0].id, parent.name.split(' ')[0]) }),
  },
  {
    who: PARENT, side: 'Parent', path: '/payments/checkout', title: 'Pay everyone at once',
    about: 'The ' + coop.family.name + 's owe three teachers and the co-op. They only pay once.',
    tasks: [
      { say: 'See how one payment is split.', target: (doc) => doc.querySelector('.pay-split') },
      { say: 'Tap Pay. It’s a sample card, so nothing is charged.', target: (doc) => doc.querySelector('.pay-sum .btn-primary'), done: (d) => !!d.payments?.length },
    ],
    result: 'One payment, one receipt, and no separate checks or transfers.',
    shows: (doc) => doc.querySelector('main section'),
    skip: (d) => (d.payments?.length ? d : { ...d, payments: [{ amt: bill(d).due, label: 'Payment' }] }),
  },
  {
    who: PARENT, side: 'Parent', path: '/resources/charter-packet', title: 'Build a charter packet',
    about: 'Charter teachers ask for proof of learning. The portal collects it from every class.',
    tasks: [{ say: 'Tap Build ' + lucy + '’s packet.', target: (doc) => byText(doc, 'main .btn-primary', 'Build'), done: (d) => !!d.packets?.length }],
    result: 'Updates, work samples and attendance, together in one file.',
    shows: (doc) => doc.querySelector('main section[aria-live]'),
  },
  {
    who: SAMPLE_JOIN.you.first + ' ' + SAMPLE_JOIN.you.last + ', new to the co-op', side: 'New family', path: '/join', title: 'Join as a new family',
    about: 'Three short steps: the parents, the kids, then an emergency contact.',
    tasks: [
      { say: 'Tap Fill in a sample family.', target: (doc) => byText(doc, 'form ~ p button', 'Fill in'), done: (d, doc) => !!d.newcomer || !byText(doc, 'form ~ p button', 'Fill in') || !!doc.querySelector<HTMLInputElement>('form input')?.value },
      { say: 'Tap Continue, then Join Cedar Grove.', target: (doc) => doc.querySelector('form button[type="submit"]'), done: (d) => !!d.newcomer },
    ],
    result: 'Their details are with the office to approve, and they have a short list for the first day.',
    shows: (doc) => byText(doc, 'main h2', 'Before the first day')?.closest('.rounded-card'),
    skip: (d) => (d.newcomer ? d : { ...d, newcomer: toFamily(SAMPLE_JOIN, regSetup(d).approval ? 'waiting' : undefined), viewer: 'new' }),
  },
];
