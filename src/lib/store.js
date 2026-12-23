// What this visitor has done so far (payments, sign-ups, orders, settings), shared by every screen.
// It lives in this browser tab only. A real API would replace this file.
const KEY = 'cedar-grove-demo';
let data = {};
let loaded = false;
const subs = new Set();
const emit = () => subs.forEach((f) => f());

export const getStore = () => data;
export const subscribe = (f) => { subs.add(f); return () => { subs.delete(f); }; };

/** Called once a screen has mounted, so the first render matches the static HTML. */
export function loadStore() {
  if (loaded) return;
  loaded = true;
  try { data = { ...JSON.parse(sessionStorage.getItem(KEY) || '{}'), ...data }; } catch { /* storage is off: start fresh */ }
  if (Object.keys(data).length) emit();
}

export function share(patch) {
  data = { ...data, ...(typeof patch === 'function' ? patch(data) : patch) };
  try { sessionStorage.setItem(KEY, JSON.stringify(data)); } catch { /* storage is off: keep it in memory */ }
  emit();
}

export function resetStore() {
  data = {};
  try { sessionStorage.removeItem(KEY); } catch { /* nothing saved */ }
}
