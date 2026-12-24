// What the co-op puts on its own pages: outside links, the Home banner, photos and the Resources list.
//
// TO USE THE REAL ADDRESSES: replace the paths in LINKS with full https:// addresses. Until then each one opens
// a sample page inside the portal. An owner can also change them in Admin without touching this file.
import type { LinkKey, ResourceGroup, SiteDefaults } from '../types';

export const links: Record<LinkKey, string> = {
  store: '/store',
  donate: '/donate',
  youtube: '/social?on=youtube',
  instagram: '/social?on=instagram',
  videos: '/social?on=videos',
  birthday: '/forms?form=birthday',
  scholarship: '/forms?form=scholarship',
};

export const site: SiteDefaults = {
  bar: { on: true, button: 'Register', href: '/registration' },
  banner: { on: true, title: "Parent's Night Out", text: 'Drop the kids off for dinner, snacks and treats on campus.', photo: 'img/popcorn.jpg', date: 'pno' },
};
/** Photos an owner can pick for the banner, each with its description. */
export const photos: [string, string][] = [['img/popcorn.jpg', 'Cups of popcorn'], ['img/balloons.jpg', 'Colorful balloons'], ['img/science.jpg', 'A student doing a science experiment'], ['img/drawing.jpg', 'A student drawing in class'], ['img/plant.jpg', 'Hands holding a young plant'], ['img/penguins-3.jpg', 'King penguins on a beach']];

/** `doc` opens a document in documents.ts, `link` one of the links above. */
export const resources: ResourceGroup[] = [
  { title: 'Schedules and calendars', items: [{ label: 'Academic calendar 2026–27', kind: 'Page', href: '/calendar' }, { label: 'Printable class schedule', kind: 'PDF', href: '/schedule' }, { label: 'TK–3rd lanyard schedule', kind: 'PDF', doc: 'lanyard' }, { label: 'Campus map', kind: 'PDF', doc: 'campus-map' }] },
  { title: 'Forms and orders', items: [{ label: 'Lunch café ordering', kind: 'Page', href: '/lunch' }, { label: 'Birthday package', kind: 'Form', link: 'birthday' }, { label: 'Scholarship application', kind: 'Form', link: 'scholarship' }, { label: 'Yearbook orders', kind: 'PDF', doc: 'yearbook' }, { label: 'Spirit wear', kind: 'Store', link: 'store' }] },
  { title: 'Policies and help', items: [{ label: 'Membership handbook 2026–27', kind: 'PDF', doc: 'handbook' }, { label: 'FAQs', kind: 'Page', doc: 'faqs' }, { label: 'How-to videos', kind: 'Videos', link: 'videos' }, { label: 'Homeschooling options', kind: 'Page', doc: 'homeschooling-options' }, { label: 'Newsletter archive', kind: 'Page', doc: 'newsletters' }] },
];
