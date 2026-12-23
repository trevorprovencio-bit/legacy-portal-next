// Small runtime the ported screens rely on.
// Each screen keeps the logic class it had in the prototype (`class Component extends DCLogic`),
// and this base class gives it the same behavior on top of React:
// `setState` updates `this.state` right away (code reads it back in the same handler) and re-renders.
import React from 'react';
import { toRoute } from './routes';
import { getStore, loadStore, share, subscribe } from './store';

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

export class DCLogic extends React.Component {
  constructor(props) {
    super(props);
    this.state = {};
  }
  // Screens that add their own componentDidMount or componentWillUnmount call super first.
  componentDidMount() {
    this.unsubscribe = subscribe(() => this.forceUpdate());
    loadStore();
    // A child such as the top bar may have loaded the saved data before this screen subscribed.
    this.forceUpdate();
  }
  componentWillUnmount() {
    this.unsubscribe();
  }
  /** What the visitor has done on any screen (see store.js). `share` changes it. */
  get shared() {
    return getStore();
  }
  share(patch) {
    share(patch);
  }
  setState(patch) {
    const u = typeof patch === 'function' ? patch(this.state, this.props) : patch;
    // eslint-disable-next-line react/no-direct-mutation-state -- on purpose, see the note at the top
    this.state = { ...this.state, ...u };
    super.setState((prev, props) => (typeof patch === 'function' ? patch(prev, props) : patch));
  }
  renderVals() {
    return {};
  }
}

/** Text value: null/undefined render as nothing, everything else as a string. */
export const T = (x) => (x == null ? '' : String(x));
/** Attribute value: false/null drop the attribute, true sets it empty. */
export const A = (x) => (x === false || x == null ? undefined : x === true ? '' : String(x));
/** Boolean attribute such as disabled or checked. */
export const B = (x) => !!x && x !== 'false';
/** A list for rendering. */
export const L = (x) => (Array.isArray(x) ? x : x ? Array.from(x) : []);
/** A link: prototype file names become app routes. */
export const R = (x) => toRoute(x);
/** An image path: files in public/img get the site's base path. */
export const P = (x) => {
  if (x == null) return undefined;
  const s = String(x);
  return s.startsWith('img/') ? `${BASE_PATH}/${s}` : s;
};
