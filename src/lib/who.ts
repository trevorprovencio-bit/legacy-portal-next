// Who is signed in: the Carters, or the family that joined at /join.
import type { Shared } from './shared';

const first = (name: string) => name.trim().split(/\s+/)[0];
const primary = (d: Shared) => (d.isNew && d.family?.[0]?.name) || 'Daniel Carter';
/** First names of the parents who can take a shift. */
export const parentNames = (d: Shared): string[] => (d.isNew ? (d.family ?? []).map((p) => first(p.name)) : ['Daniel', 'Rachel']);
export const parentName = (d: Shared) => primary(d);
export const familyName = (d: Shared) => primary(d).trim().split(/\s+/).pop()!;
export const initials = (d: Shared) => (first(primary(d))[0] + familyName(d)[0]).toUpperCase();
/** "Wren", "Wren and Theo", "Wren, Theo and Kit" */
export const listNames = (names: string[]) => (names.length < 2 ? names.join('') : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1]);
