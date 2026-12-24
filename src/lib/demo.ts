// The guided demo at /demo shows the real screens inside a frame. In that frame everything the visitor does is
// kept apart from the normal sample data: its own key, in sessionStorage, so it is gone when the tab closes.
export const DEMO_FRAME = 'cedar-grove-guided-demo';
export const DEMO_KEY = 'cedar-grove-guided-demo';
/** True for a screen that is open inside the guided demo. */
export const inDemo = typeof window !== 'undefined' && window.name === DEMO_FRAME && window.parent !== window;
