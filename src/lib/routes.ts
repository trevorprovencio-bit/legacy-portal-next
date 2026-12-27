// Every screen in the portal and the URL it lives at.
// Prototype file names (e.g. "Main.dc.html") still appear inside screen data,
// so `toRoute` translates them to real routes.

export type Screen = { name: string; path: string; title: string; group: 'Demo' | 'Parent' | 'Teacher' | 'Admin' | 'Design' };

export const SCREENS: Screen[] = [
  { name: 'Demo', path: '/demo', title: 'Guided demo', group: 'Demo' },
  { name: 'Main', path: '/', title: 'Home', group: 'Parent' },
  { name: 'Schedule', path: '/schedule', title: 'Schedule', group: 'Parent' },
  { name: 'Calendar', path: '/calendar', title: 'Calendar', group: 'Parent' },
  { name: 'ClassPage', path: '/classes', title: 'Classes', group: 'Parent' },
  { name: 'Volunteering', path: '/volunteering', title: 'Volunteering', group: 'Parent' },
  { name: 'SignUps', path: '/sign-ups', title: 'Sign-up sheets and jobs', group: 'Parent' },
  { name: 'Payments', path: '/payments', title: 'Payments', group: 'Parent' },
  { name: 'Checkout', path: '/payments/checkout', title: 'Checkout', group: 'Parent' },
  { name: 'Registration', path: '/registration', title: 'Registration', group: 'Parent' },
  { name: 'Messages', path: '/messages', title: 'Messages', group: 'Parent' },
  { name: 'Resources', path: '/resources', title: 'Resources', group: 'Parent' },
  { name: 'CharterPacket', path: '/resources/charter-packet', title: 'Charter packet', group: 'Parent' },
  { name: 'DocViewer', path: '/resources/handbook', title: 'Family handbook', group: 'Parent' },
  { name: 'Events', path: '/events', title: 'Events', group: 'Parent' },
  { name: 'Absence', path: '/absence', title: 'Report an absence', group: 'Parent' },
  { name: 'LunchOrder', path: '/lunch', title: 'Lunch order', group: 'Parent' },
  { name: 'Store', path: '/store', title: 'Spirit wear store', group: 'Parent' },
  { name: 'Donate', path: '/donate', title: 'Donate', group: 'Parent' },
  { name: 'Social', path: '/social', title: 'Social and videos', group: 'Parent' },
  { name: 'Forms', path: '/forms', title: 'Forms', group: 'Parent' },
  { name: 'Account', path: '/account', title: 'Account', group: 'Parent' },
  { name: 'Help', path: '/help', title: 'Help', group: 'Parent' },
  { name: 'More', path: '/more', title: 'More (phone menu)', group: 'Parent' },
  { name: 'SignIn', path: '/sign-in', title: 'Sign in', group: 'Parent' },
  { name: 'Join', path: '/join', title: 'Join as a new family', group: 'Parent' },
  { name: 'TeacherHome', path: '/teacher', title: 'Teacher home', group: 'Teacher' },
  { name: 'TeacherAttendance', path: '/teacher/attendance', title: 'Attendance', group: 'Teacher' },
  { name: 'TeacherUpdates', path: '/teacher/updates', title: 'Updates', group: 'Teacher' },
  { name: 'TeacherFiles', path: '/teacher/files', title: 'Files', group: 'Teacher' },
  { name: 'TeacherPayouts', path: '/teacher/payouts', title: 'Payouts', group: 'Teacher' },
  { name: 'Admin', path: '/admin', title: 'Admin', group: 'Admin' },
  { name: 'CheckIn', path: '/check-in', title: 'Volunteer check-in (iPad)', group: 'Admin' },
  { name: 'Promos', path: '/promos', title: 'Promo banners', group: 'Design' },
];

export const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, 'and').replace(/[–—]/g, '-').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Filled in by scripts/port-prototype.mjs: prototype class board name -> class name.
import classBoards from './classes.json';
export const CLASSES: { board: string; cls: string; slug: string }[] = classBoards;

const BY_NAME: Record<string, string> = Object.fromEntries([
  ...SCREENS.map((s) => [s.name, s.path]),
  ...CLASSES.map((c) => [c.board, `/classes/${c.slug}`]),
]);

/** The page for a class, by name. Marine Biology is the one at /classes. */
export const classPath = (cls: string) => {
  const c = CLASSES.find((x) => x.cls === cls);
  return c ? `/classes/${c.slug}` : '/classes';
};

/** The conversation with the office, for every "Message the office" link. */
export const OFFICE = '/messages?to=' + encodeURIComponent('Cedar Grove Co-op');

/** Turn a prototype link ("Volunteering.dc.html", "Class-PE.dc.html#x") into an app route. */
export function toRoute(href: unknown): string | undefined {
  if (href == null || href === false) return undefined;
  const h = String(href);
  const m = /^([A-Za-z0-9-]+)\.dc\.html([?#].*)?$/.exec(h);
  if (!m) return h;
  return (BY_NAME[m[1]] ?? '/') + (m[2] ?? '');
}
