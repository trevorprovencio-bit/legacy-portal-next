// What this visitor has done so far (payments, sign-ups, orders, admin edits), shared by every screen.
// It lives in this browser, and open tabs stay in step, so an admin edit shows in a parent tab right away.
// A real API would replace this file.
const KEY = 'cedar-grove-demo';
let data = {};
let loaded = false;
const subs = new Set();
const emit = () => subs.forEach((f) => f());
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; /* storage is off: start fresh */ } };

export const getStore = () => data;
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
  data = { ...data, ...(typeof patch === 'function' ? patch(data) : patch) };
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* storage is off: keep it in memory */ }
  emit();
}

export function resetStore() {
  data = {};
  try { localStorage.removeItem(KEY); } catch { /* nothing saved */ }
}
