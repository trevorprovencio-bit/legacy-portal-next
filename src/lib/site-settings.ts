// The parts of the site an owner can change in Admin > Website and pages, and the addresses of the outside links.
import { coop } from './data';
import type { LinkKey } from './data/types';
import { dateById, dayText } from './co-op-dates';
import type { Shared } from './shared';

export type { LinkKey } from './data/types';
export const LINKS = coop.links;
export const LINK_NAMES: Record<LinkKey, string> = { store: 'Spirit wear store', donate: 'Donate', youtube: 'YouTube', instagram: 'Instagram', videos: 'How-to videos', birthday: 'Birthday package form', scholarship: 'Scholarship form' };

export type Bar = { on: boolean; text: string; button: string; href: string };
export type Banner = { on: boolean; title: string; text: string; photo: string; date: string };
export type DocEdit = { hidden?: boolean; parts?: [string, string][] };
export type SiteEdits = { bar?: Partial<Bar>; banner?: Partial<Banner>; links?: Partial<Record<LinkKey, string>>; docs?: Record<string, DocEdit> };

export const PHOTOS = coop.photos;

export function siteOf(d: Shared) {
  const tour = dateById(d, 'tour');
  const bar: Bar = { ...coop.site.bar, text: 'Spring 2027 registration is open' + (tour ? ' · Next campus tour ' + dayText(tour.date) + ' at ' + (/^\d+:\d+/.exec(tour.time)?.[0] ?? '') + ' ' + (/AM|PM/.exec(tour.time)?.[0] ?? '') : ''), ...d.site?.bar };
  const banner: Banner = { ...coop.site.banner, ...d.site?.banner };
  return { bar, banner, links: { ...LINKS, ...d.site?.links }, docs: d.site?.docs ?? {} };
}
/** A page in the portal ("/store") or a full https:// address. Nothing else is accepted as a link. */
export const isAddress = (v: string) => /^\/(?!\/)\S*$/.test(v) || /^https:\/\/[^\s/]+\.[^\s]+$/.test(v);
