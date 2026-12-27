// What this visitor has done so far (payments, sign-ups, orders, admin edits), shared by every screen.
// It lives in this browser, and open tabs stay in step, so an admin edit shows in a parent tab right away.
// A real API would replace this file.
//
// Two families can use the portal: the Carters (the sample data) and one new family that joined at /join.
// While the new family is signed in, screens get the co-op's own data plus only that family's data, marked `isNew`.
import { DEMO_KEY, inDemo } from './demo';

// The guided demo keeps its own copy, so it never touches what is saved here (see demo.ts).
const KEY = inDemo ? DEMO_KEY : 'cedar-grove-demo';
const box = () => (inDemo ? sessionStorage : localStorage);
const CO_OP = ['dates', 'dateLog', 'catalog', 'regSetup', 'site', 'families', 'invoices', 'teaching', 'assigned', 'helping', 'marksDraft', 'joinDraft'];
let data = {};
let view = data;
let loaded = false;
let office = false; // admin screens always see everything, whoever is signed in
const subs = new Set();
const emit = () => {
  view = office || data.viewer !== 'new' || !data.newcomer
    ? data
    : { ...Object.fromEntries(CO_OP.filter((k) => k in data).map((k) => [k, data[k]])), ...data.newcomer, isNew: true,
      // Only what's needed so two families can't take the same shift or seat.
      neighbor: { added: data.added, reg: data.reg } };
  subs.forEach((f) => f());
};
const read = () => { try { return JSON.parse(box().getItem(KEY) || '{}'); } catch { return {}; /* storage is off: start fresh */ } };
const write = (next) => {
  data = next;
  try { box().setItem(KEY, JSON.stringify(data)); } catch { /* storage is off: keep it in memory */ }
  emit();
};

export const getStore = () => view;
export const subscribe = (f) => { subs.add(f); return () => { subs.delete(f); }; };

/** Called once a screen has mounted, so the first render matches the static HTML. */
export function loadStore() {
  if (loaded) return;
  loaded = true;
  data = { ...read(), ...data };
  window.addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) { data = read(); emit(); } });
  if (Object.keys(data).length) emit();
}

export function share(patch) {
  const p = typeof patch === 'function' ? patch(view) : patch;
  if (!view.isNew) { write({ ...data, ...p }); return; }
  const next = { ...data, newcomer: { ...data.newcomer } };
  Object.keys(p).forEach((k) => { if (k !== 'isNew') (CO_OP.includes(k) ? next : next.newcomer)[k] = p[k]; });
  write(next);
}

/** Saves a family that just joined, and signs them in. */
export function join(newcomer) { loadStore(); write({ ...data, newcomer, viewer: 'new' }); }
/** 'carter' or 'new' */
export function signInAs(viewer) { loadStore(); write({ ...data, viewer }); }
/** The family that joined in this browser, whoever is signed in now. */
export const newcomer = () => data.newcomer;
export function officeView(on) { if (office !== on) { office = on; emit(); } }

export function resetStore() {
  data = {};
  view = data;
  try { box().removeItem(KEY); } catch { /* nothing saved */ }
}
