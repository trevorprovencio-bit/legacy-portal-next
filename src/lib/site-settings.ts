// The parts of the site an owner can change in Admin > Website and pages, and the addresses of the outside links.
//
// TO USE THE REAL ADDRESSES: replace the paths in LINKS with full https:// addresses. Until then each one opens
// a sample page inside the portal. An owner can also change them in Admin without touching this file.
import { dateById, dayText } from './co-op-dates';
import type { Shared } from './shared';

export const LINKS = {
  store: '/store',
  donate: '/donate',
  youtube: '/social?on=youtube',
  instagram: '/social?on=instagram',
  videos: '/social?on=videos',
  birthday: '/forms?form=birthday',
  scholarship: '/forms?form=scholarship',
};
export type LinkKey = keyof typeof LINKS;
export const LINK_NAMES: Record<LinkKey, string> = { store: 'Spirit wear store', donate: 'Donate', youtube: 'YouTube', instagram: 'Instagram', videos: 'How-to videos', birthday: 'Birthday package form', scholarship: 'Scholarship form' };

export type Bar = { on: boolean; text: string; button: string; href: string };
export type Banner = { on: boolean; title: string; text: string; photo: string; date: string };
export type DocEdit = { hidden?: boolean; parts?: [string, string][] };
export type SiteEdits = { bar?: Partial<Bar>; banner?: Partial<Banner>; links?: Partial<Record<LinkKey, string>>; docs?: Record<string, DocEdit> };

export const PHOTOS = [['img/popcorn.jpg', 'Cups of popcorn'], ['img/balloons.jpg', 'Colorful balloons'], ['img/science.jpg', 'A student doing a science experiment'], ['img/drawing.jpg', 'A student drawing in class'], ['img/plant.jpg', 'Hands holding a young plant'], ['img/penguins-3.jpg', 'King penguins on a beach']];

export function siteOf(d: Shared) {
  const tour = dateById(d, 'tour');
  const bar: Bar = { on: true, text: 'Spring 2027 registration is open' + (tour ? ' · Next campus tour ' + dayText(tour.date) + ' at ' + (/^\d+:\d+/.exec(tour.time)?.[0] ?? '') + ' ' + (/AM|PM/.exec(tour.time)?.[0] ?? '') : ''), button: 'Register', href: '/registration', ...d.site?.bar };
  const banner: Banner = { on: true, title: "Parent's Night Out", text: 'Drop the kids off for dinner, snacks and treats on campus.', photo: 'img/popcorn.jpg', date: 'pno', ...d.site?.banner };
  return { bar, banner, links: { ...LINKS, ...d.site?.links }, docs: d.site?.docs ?? {} };
}
/** A page in the portal ("/store") or a full https:// address. Nothing else is accepted as a link. */
export const isAddress = (v: string) => /^\/(?!\/)\S*$/.test(v) || /^https:\/\/[^\s/]+\.[^\s]+$/.test(v);
