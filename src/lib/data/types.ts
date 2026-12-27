// The shape of the co-op's data. index.ts promises screens exactly this, whatever it comes from.

// ---- The school year
export type DateType = 'event' | 'off' | 'deadline';
export type CoopDate = { id: string; date: string; end?: string; title: string; type: DateType; time: string; about?: string; href?: string; cta?: string };
/** Dates are "2026-12-15". `days` are the class days, and each period is a number, a start and an end. */
export type SchoolYear = { first: string; last: string; terms: { fall: [string, string]; spring: [string, string] }; days: string[]; periods: [number, string, string][]; lunch: [string, string] };

// ---- Classes
export type Photo = { src: string; alt: string };
export type ClassInfo = {
  name: string; when: string; day: string; tagline: string; about: string; ages: string; price: string; teacher: string; initial: string; room: string;
  /** Which of the signed-in family's students takes it. */
  kid: string;
  posts: { by: string; title: string; body: string }[];
  /** The picture at the top of the class page. */
  cover: Photo;
  /** Photos from class, under the updates. */
  photos: Photo[];
  assignments: { id: string; title: string; due: string; done?: boolean }[];
};
/** `lo` and `hi` are grade levels (kindergarten is 0). `hidden` classes are not offered to parents. */
export type SpringClass = { id: string; name: string; teacher: string; day: number; periods: number[]; spots: number; price: number; lo: number; hi: number; hidden?: boolean };
export type RegDefaults = { open: boolean; membership: number; buyout: number; charter: boolean; /** The office approves a new family before it can register. */ approval: boolean };

// ---- Families and money
export type Parent = { name: string; email: string; phone: string };
export type Family = { id: string; name: string; parents: Parent[]; address: string; students: { name: string; grade: string }[]; hours: number; spring: boolean; note: string };
export type Invoice = { id: string; family: string; what: string; amt: number; due: string; paid?: string; reminded?: boolean };
export type Charge = { id: string; group: 'fees' | 'classes'; label: string; long?: string; /** How the amount was worked out. */ how?: string; due?: string; ini?: string; who?: string; amt: number };
export type CharterTeacher = { name: string; ini: string; role: string; email: string };
/** One subject on the Help page. `see` is a label and where it goes. */
export type HelpGroup = { title: string; items: { id: string; ask: string; answer: string; see: [string, string] }[] };
export type StudentRecord = { name: string; grade: string; firstClass: string; lunchPref: string; usualLunch: Record<number, number>; charterTeacher: CharterTeacher; /** The school that can be billed for classes. */ charterSchool: string };
/** Everything about the family that is signed in. */
export type FamilyAccount = {
  name: string; parents: (Parent & { role: string })[]; address: string; contacts: string[]; alsoPicksUp: string[]; passwordChanged: string;
  students: StudentRecord[];
  charges: Charge[]; pastPayments: { date: string; label: string; amt: number }[];
  card: { label: string; short: string; note: string }; bank: { label: string; note: string };
  fallShifts: Shift[]; springShifts: Shift[];
  notices: { title: string; sub: string; href: string }[];
};
export type Person = { first: string; last: string; email: string; phone: string };
export type JoinForm = { you: Person; other: Person | null; kids: { name: string; grade: string; notes: string }[]; address: string; contact: { name: string; phone: string } };
/** A family that joined online. `joined` is the day they sent the form. */
export type Applicant = { id: string; joined: string; form: JoinForm };

// ---- Volunteering
export type Shift = { id: string; mon: string; day: string; role: string; when: string; who: string; hrs: number };
export type OpenShift = { id: string; role: string; date: string; mon: string; day: string; dow: string; time: string; hrs: number; am: boolean };
export type SwapOffer = { mon: string; day: string; role: string; when: string; hrs: number; by: string };
/** One of today's shifts on the check-in screen. `who` is empty while it's open. */
export type HelperShift = { id: string; role: string; time: string; hrs: number; who?: string; family?: string; in?: string; out?: string };
/** A list of things to bring or do for one event. `filled` is who has taken a place. */
export type Sheet = { id: string; title: string; date: string; about: string; items: { id: string; name: string; need: number; filled: string[] }[] };
/** A job one family does all year. */
export type Job = { id: string; name: string; about: string; time: string; who?: string };

// ---- Teachers
export type Mark = 'here' | 'late' | 'absent';
export type Entry = { mark: Mark; why?: string };
/** `ours` is true for the signed-in family's own student. `day` counts the class days so far, from 0. */
export type AttendanceSample = (x: { cls: string; date: string; student: string; ours: boolean; day: number }) => Entry;
export type Payouts = { next: string; past: [string, number][]; notConnected: string[] };
export type CharterPeriod = { label: string; range: string; weeks: number; from: string; to: string; file: string };
export type PastPacket = { period: string; sent: string };

// ---- Pages
export type Lunch = { menu: [string, number][]; week: string };
export type Doc = { title: string; file: string; parts: [string, string][] };
export type EventInfo = { tag?: string; group?: string; where?: string; cost?: string; about?: string; reg?: boolean; price?: string; cta?: string; done?: string; photo?: boolean };
/** Each message is who wrote it ("me" or "them") and the text. */
export type Thread = { initial: string; name: string; about: string; sub: string; when: string; day: string; href: string; action: string; msgs: ['me' | 'them', string][] };
export type LinkKey = 'store' | 'donate' | 'youtube' | 'instagram' | 'videos' | 'birthday' | 'scholarship';
export type SiteDefaults = { bar: { on: boolean; button: string; href: string }; banner: { on: boolean; title: string; text: string; photo: string; date: string } };
/** One of `href`, `doc` or `link` says what it opens. */
export type ResourceGroup = { title: string; items: { label: string; kind: string; href?: string; doc?: string; link?: LinkKey }[] };
export type StoreItem = { id: string; name: string; price: number; sizes: string[]; color: string; shape: string };
export type HowTo = { title: string; steps: string[]; href: string; cta: string };

// ---- The office (Admin)
export type Tone = 'good' | 'info' | 'teacher' | 'lunch';
export type Office = {
  owner: string; coordinator: string;
  registrations: number; /** Families that joined since fall. */ newFamilies: number;
  /** The week `coverage` is for, by its Monday. */
  coverageWeek: string; coverage: [string, [string, string, string | null][]][];
  texts: { used: number; limit: number };
  /** The first is every family, so the screen counts it. Families past due are added by the screen, since that number comes from the invoices. */
  audiences: { label: string; count: number }[];
  team: { name: string; role: string; access: string[]; seen: string }[];
  roles: { name: string; body: string }[];
  dateLog: { what: string; who: string }[];
  /** Arrives while the page is open. `fill` is the shift it fills, and `reg` marks a registration. */
  live: { what: string; tone: Tone; fill?: { day: string; role: string; who: string }; reg?: boolean }[];
  activity: { what: string; when: string }[];
  announcements: { msg: string; meta: string; when: string }[];
};

/** Everything a screen can ask for. */
export type CoopData = {
  today: string; now: string;
  year: SchoolYear;
  dates: CoopDate[];
  classes: Record<string, ClassInfo>;
  springClasses: SpringClass[];
  registration: RegDefaults;
  family: FamilyAccount;
  families: Family[];
  familyCount: number;
  invoices: Invoice[];
  openShifts: OpenShift[];
  swapOffer: SwapOffer;
  volunteerGoal: number; oneTrackGoal: number;
  todayShifts: HelperShift[]; checkInPin: string;
  sheets: Sheet[]; jobs: Job[];
  lunch: Lunch;
  events: Record<string, EventInfo>;
  nightOutPrice: number;
  messages: { threads: Thread[]; welcome: Thread };
  documents: Record<string, Doc>;
  resources: ResourceGroup[];
  links: Record<LinkKey, string>;
  site: SiteDefaults;
  photos: [string, string][];
  teacherSignedIn: string;
  classSize: number;
  payouts: Payouts;
  absenceReasons: string[];
  attendance: AttendanceSample;
  charterPeriods: Record<string, CharterPeriod>;
  pastPackets: PastPacket[];
  office: Office;
  storeItems: StoreItem[];
  funds: string[];
  giftAmounts: number[];
  birthdayPackages: string[];
  scholarshipHelp: string[];
  clips: [string, string, string, string][];
  socialPhotos: [string, string, string, string][];
  howTos: HowTo[];
  sampleJoin: JoinForm;
  applicants: Applicant[];
  help: HelpGroup[];
};
