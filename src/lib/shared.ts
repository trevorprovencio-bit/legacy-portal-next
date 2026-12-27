// The shape of what store.js keeps. Every field is optional: a missing one means "still the sample data".
import type { JoinForm } from './data/types';
import type { CoopDate } from './co-op-dates';
import type { SpringClass, RegSetup, Registration } from './spring-catalog';
import type { Family, Invoice } from './families';
import type { Helping } from './helping';
import type { SiteEdits } from './site-settings';
import type { Marks, Teaching } from './teaching';

export type NewKid = { name: string; grade: string; approved?: boolean };
export type Approval = 'waiting' | 'approved' | 'declined';
export type Notice = { title: string; sub: string; href: string };
export type Payment = { id?: string; amt: number; label: string; reg?: boolean; /** What it paid off, by charge id. Without it, a payment clears the oldest charges. */ covers?: Record<string, number> };
/** `dueOn` is set for an invoice from the office, which also gets its own `no`. */
export type Order = { id: string; label: string; amt: number; dueOn?: string; no?: string; reminded?: boolean };
/** Something the office sent, or set to go out at 7 AM. `texts` is how many texts it used. */
export type Announcement = { id: string; msg: string; meta: string; when: string; scheduled?: boolean; texts?: number };
export type Absence = { id: string; kid: string; date: string; classes: { name: string; start: string; teacher: string }[]; why: string };
export type Shared = {
  kid?: string;
  dates?: CoopDate[];
  dateLog?: { what: string; who: string }[];
  notices?: Notice[];
  seenNotes?: boolean;
  catalog?: SpringClass[];
  regSetup?: Partial<RegSetup>;
  reg?: Partial<Registration>;
  lunch?: Record<string, Record<string, number | null>>;
  /** Lunch picked but not ordered yet. */
  lunchDraft?: Record<string, Record<string, number | null>>;
  orders?: Order[];
  donations?: { amt: number; fund: string }[];
  forms?: { form: string; about: string; /** The longer answer: why they need help, or allergies and requests. */ note?: string }[];
  payments?: Payment[];
  going?: Record<string, string[]>;
  family?: { role: string; name: string; email: string; phone: string }[];
  newKids?: NewKid[];
  families?: Family[];
  invoices?: Invoice[];
  site?: SiteEdits;
  teaching?: Teaching;
  saved?: Record<string, unknown>;
  added?: { src: string; who: string }[];
  sentMessages?: Record<string, string[]>;
  /** Conversations that have been opened, by person. */
  readThreads?: Record<string, boolean>;
  /** Things typed but not sent yet, by where they were typed. */
  drafts?: Record<string, string>;
  /** Days a parent said a student will miss (see absences.ts). */
  absences?: Absence[];
  /** Attendance marked but not saved yet, by class and day. */
  marksDraft?: Record<string, Marks>;
  /** The join form, kept as it is filled in. */
  joinDraft?: { step: number; form: JoinForm };
  /** Open volunteer shifts the office gave to a parent, by shift id. */
  assigned?: Record<string, string>;
  /** Today's volunteer check-ins, sign-up sheets and year-long jobs (see helping.ts). */
  helping?: Helping;
  /** Where a new family stands with the office. Missing when nobody has to approve them (see approval.ts). */
  approval?: Approval;
  /** What the office decided about the other families that joined, by id. */
  decided?: Record<string, Approval>;
  /** What the office sent from Admin, newest first, and people it invited to the team. */
  announcements?: Announcement[];
  invites?: { name: string; email: string; role: string }[];
  /** While the new family is signed in: the other family's shifts and seats. */
  neighbor?: Pick<Shared, 'added' | 'reg'>;
  /** The family that joined at /join, and who is signed in now (see store.js). */
  newcomer?: Shared;
  viewer?: 'carter' | 'new';
  /** Set by the store while the new family is signed in. None of the Carters' sample data applies to them. */
  isNew?: boolean;
};

/** An id for something added in the portal. */
export const newId = (kind: string) => kind + '-' + Date.now();

/** Keeps something typed but not sent. Nothing typed clears it. */
export const keepDraft = (id: string, text: string) => (d: Shared): Partial<Shared> => {
  const drafts = { ...d.drafts };
  if (text) drafts[id] = text; else delete drafts[id];
  return { drafts };
};

/** Adds a line to the parent portal's notification bell. */
export const notice = (d: Shared, n: Notice): Partial<Shared> => ({ notices: [n, ...(d.notices ?? [])].slice(0, 5), seenNotes: false });
