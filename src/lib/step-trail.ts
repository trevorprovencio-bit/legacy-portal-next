// Lets the browser's Back button (and the swipe on a phone) go back one step inside a page, instead of leaving it.
// Each step taken adds an entry like ?step=2 to the browser's history. The step itself is kept by the page.
const KEY = 'step';
const urlFor = (step: string) => { const q = new URLSearchParams(location.search); q.set(KEY, step); return '?' + q; };

export class StepTrail {
  private taken = 0;
  private path = location.pathname;
  constructor(private show: (step: string) => void) { window.addEventListener('popstate', this.onPop); }
  private onPop = () => {
    if (location.pathname !== this.path) return;
    this.taken = Math.max(0, this.taken - 1);
    const step = new URLSearchParams(location.search).get(KEY);
    if (step !== null) this.show(step);
  };
  push(from: string, to: string) {
    window.history.replaceState(null, '', urlFor(from));
    window.history.pushState(null, '', urlFor(to));
    this.taken += 1;
  }
  /** Goes back the way the person came. False when this page has nowhere to go back to. */
  back() { if (!this.taken) return false; window.history.back(); return true; }
  stop() { window.removeEventListener('popstate', this.onPop); }
}
