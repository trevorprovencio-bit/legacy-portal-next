'use client';
// Admin · best guess. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import { coop } from '@/lib/data';
import { goalOf, hoursOf, isoOf, myShifts, signUp } from '@/lib/shifts';
import DcLink from '@/components/DcLink';
import AdminSearch from '@/components/admin/AdminSearch';
import AssignShift from '@/components/admin/AssignShift';
import CheckIns from '@/components/admin/CheckIns';
import SignUpSheets from '@/components/admin/SignUpSheets';
import Accounting from '@/components/admin/Accounting';
import Catalog from '@/components/admin/Catalog';
import FamilyRecords from '@/components/admin/FamilyRecords';
import RegistrationSetup from '@/components/admin/RegistrationSetup';
import WebsitePages from '@/components/admin/WebsitePages';
import { TODAY, YEAR, coopDates, dayText, daysOf, rangeText, shortDay, weekday } from '@/lib/co-op-dates';
import { accounts, changeFamily, familyCount, inPortal } from '@/lib/families';
import { OFFICE } from '@/lib/routes';
import { waitingOf } from '@/lib/approval';
import { familyName, listNames } from '@/lib/who';
import { money } from '@/lib/family-bill';
import { keepDraft, newId, notice } from '@/lib/shared';
import { NEXT_PAYOUT, TEACHERS, classesOf, payoutsOf, teach } from '@/lib/teaching';
import { regSetup } from '@/lib/spring-catalog';
import { Icon, ICONS } from '@/components/ui';
import { DayButton, DayList, shownDay } from '@/components/PhoneCalendar';


const { office } = coop, first = (name) => name.split(' ')[0];
const iniOf = (name) => name.trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
const TONES = { good: '#1d8a4a', info: '#5266eb', teacher: '#7c4dcc', lunch: '#c28a1f' };
/** Each section's ?view= address, in the order of `view`. */
const VIEWS = ['home', 'announcements', 'payouts', 'shifts', 'team', 'calendar', 'classes', 'registration', 'accounting', 'website', 'families', 'signups'];
const NAMES = ['Home', 'Announcements', 'Teacher payouts', 'Shift coverage', 'Team and roles', 'Calendar', 'Classes and catalog', 'Registration setup', 'Accounting and invoices', 'Website and pages', 'Family records', 'Sign-ups and jobs'];
const ROLE_COLORS = { Owner: '#3a47b8', 'Volunteer coordinator': '#0b6b52', Treasurer: '#7a5310', Registrar: '#5e34a8' };

/** The coordinator works with shifts, sign-ups and shift reminders only. */
const allowed = (role, view) => (role === 'owner' || view === 1 || view === 3 || view === 11 ? view : 3);
/** Puts an announcement in the bell of each family with a portal here that is in the group it went to. */
const tellFamilies = (d, aud, msg) => ['carter', 'new-family'].reduce((now, id) => ({ ...now, ...changeFamily(now, id, f => {
const gets = aud === 0 || (aud === 4 ? hoursOf(myShifts(f)) < goalOf(f) : aud === 5 ? accounts(now).rows.some(x => x.family === id && x.status === 'Past due') : id === 'carter' && aud !== 2);
return gets ? notice(f, { title: msg.length > 120 ? msg.slice(0, 117).trimEnd() + '…' : msg, sub: 'From the co-op office', href: OFFICE }) : {};
}) }), d);

const W0 = office.coverage;
class Component extends DCLogic {
/** The shift parents see under Volunteering for this place in the week. */
srcOf(at, role) { const iso = new Date(Date.parse(office.coverageWeek) + at * 864e5).toISOString().slice(0, 10); return (coop.openShifts.find(o => o.role === role && isoOf(o.mon, o.day) === iso) || {}).id; }
assign(at, role, who, family) {
const src = this.srcOf(at, role), name = who.split(' '), day = W0[at][0], short = name[0] + ' ' + name[name.length - 1][0] + '.';
this.share(d => inPortal(family) ? changeFamily(d, family, f => ({ ...signUp(f, src, name[0]), ...notice(f, { title: 'The office signed ' + name[0] + ' up for a shift', sub: role + ' · ' + shortDay(isoOf(...(({ mon, day }) => [mon, day])(coop.openShifts.find(o => o.id === src)))), href: '/volunteering?show=mine' }) })) : { assigned: { ...d.assigned, [src]: short } });
this.setState({ assigning: null });
this.flash(name[0] + ' has ' + day + ' ' + role + ' · they were told');
}
unassign(src, role) { this.share(d => { const assigned = { ...d.assigned }; delete assigned[src]; const without = (f) => ({ added: (f.added || []).filter(a => a.src !== src) }); return { assigned, ...without(d), ...(d.newcomer ? { newcomer: { ...d.newcomer, ...without(d.newcomer) } } : {}) }; }); this.flash(role + ' is open again'); }
constructor(p) { super(p); this.state = { cal: [2026, 11], day: null, menu: false, edit: null, toast: '', role: 'owner', feed: [], tick: 0, fills: {}, regs: office.registrations, invite: null, toastBad: false, view: 0, aud: 0, ch: { 0: true, 1: true, 2: true }, text: '', asking: false, sent: false, find: '', findDay: 1, finds: 0, assigning: null }; }
// The section is in the address, so refresh, bookmarks and the Back button all work.
readView = () => { const view = VIEWS.indexOf(new URLSearchParams(window.location.search).get('view')); this.setState({ view: allowed(this.state.role, view < 0 ? 0 : view), menu: false }); };
open(view, patch) { view = allowed((patch && patch.role) || this.state.role, view); patch = { find: '', findDay: 1, assigning: null, ...patch }; if (view !== this.state.view) window.history.pushState(null, '', view ? '?view=' + VIEWS[view] : window.location.pathname); this.setState({ view, menu: false, ...patch }); window.scrollTo(0, 0); }
componentDidMount() {
super.componentDidMount();
this.readView();
this.setState({ text: (this.shared.drafts || {}).announcement || '' });
window.addEventListener('popstate', this.readView);
const Q = office.live;
let i = 0;
this.liveTimer = setInterval(() => {
if (i >= Q.length) { clearInterval(this.liveTimer); return; }
const e = Q[i++], s = this.state, fills = { ...s.fills };
// The office is giving this one to somebody, so nobody else takes it meanwhile.
if (e.fill && (s.assigning === e.fill.day + '|' + e.fill.role || (this.shared.assigned || {})[this.srcOf(W0.findIndex(([day]) => day === e.fill.day), e.fill.role)] || [this.shared, this.shared.newcomer || {}].some(f => (f.added || []).some(a => a.src === this.srcOf(W0.findIndex(([day]) => day === e.fill.day), e.fill.role))))) return;
if (e.fill) fills[e.fill.day + '|' + e.fill.role] = e.fill.who;
this.setState({ feed: [{ what: e.what, dot: TONES[e.tone], at: Date.now() }].concat(s.feed), tick: s.tick + 1, fills, regs: s.regs + (e.reg || 0) });
}, 4000);
}
componentWillUnmount() { super.componentWillUnmount(); window.removeEventListener('popstate', this.readView); clearInterval(this.liveTimer); clearTimeout(this.toastTimer); }
flash(msg, bad = false) { clearTimeout(this.toastTimer); this.setState({ toast: msg, toastBad: bad }); this.toastTimer = setTimeout(() => this.setState({ toast: '' }), bad ? 6000 : 3500); }
calVals() {
const s = this.state, dates = coopDates(this.shared);
const MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const C = { event: ['Event', '#7c4dcc', '#f1eafb', '#5e34a8'], off: ['No school', '#d8473b', '#fdecea', '#a8322a'], deadline: ['Deadline', '#c28a1f', '#fdf3df', '#7a5310'] };
const fmt = shortDay;
const [y, m] = s.cal;
const first = new Date(Date.UTC(y, m, 1)), sd = first.getUTCDay(), days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), total = Math.ceil((sd + days) / 7) * 7;
const open = (e) => { this.setState({ edit: { ...e }, notify: true }); showForm(); };
// Below 900px the form opens under the month, so bring it into view.
const showForm = () => { if (window.innerWidth < 900) requestAnimationFrame(() => document.querySelector('[aria-label="Edit date"]')?.scrollIntoView({ block: 'start' })); };
const addOn = (date) => () => { this.setState({ edit: { id: null, date, title: '', type: 'event', time: '' }, notify: true }); showForm(); };
const cells = [];
for (let i = 0; i < total; i++) {
const dt = new Date(Date.UTC(y, m, 1 - sd + i)), key = dt.toISOString().slice(0, 10), inM = dt.getUTCMonth() === m, wk = dt.getUTCDay() % 6 === 0;
const items = dates.filter(e => daysOf(e).includes(key));
const isOff = items.some(e => e.type === 'off');
cells.push({ key, inM, today: key === TODAY, dots: items.map(e => C[e.type][1]), dayLabel: fmt(key) + ', ' + (items.length ? items.map(e => e.title).join(', ') : 'nothing on'), pickDay: () => this.setState({ day: key }), num: dt.getUTCDate(), bg: !inM ? '#f7f8fa' : isOff ? '#fbf6f5' : wk ? '#f7f8fa' : '#ffffff', line: key === TODAY ? '#5266eb' : '#eceef2', numColor: key === TODAY ? '#4555d9' : inM ? '#374151' : '#5f6474', addLabel: 'Add a date on ' + fmt(key), add: addOn(key),
items: (inM ? items : []).map(e => ({ title: e.title, bg: C[e.type][2], color: C[e.type][3], ring: s.edit && s.edit.id === e.id ? 'inset 0 0 0 2px ' + C[e.type][1] : 'none', pick: () => open(e) })) });
}
const move = d => { let yy = y, mm = m + d; if (mm < 0) { mm = 11; yy--; } if (mm > 11) { mm = 0; yy++; } if (yy * 12 + mm < 2026 * 12 + 7 || yy * 12 + mm > 2027 * 12 + 5) return; this.setState({ cal: [yy, mm], day: null }); };
const ed = s.edit || { title: '', date: '', time: '', type: 'event' };
const upd = (k) => (e) => { const v = e && e.target ? e.target.value : e; this.setState({ edit: { ...this.state.edit, [k]: v } }); };
// Dates are kept in the shared store, so the parent calendar, events and home page show a change right away.
const change = (list, what, n) => this.share(d => ({ dates: list, dateLog: [{ what, who: office.owner + ' · just now' }].concat(d.dateLog || office.dateLog), ...(s.notify ? notice(d, n) : {}) }));
const told = s.notify ? ' · ' + familyCount(this.shared) + ' families notified' : ' · no one notified';
const save = () => {
const e = s.edit; if (!e || !e.title.trim() || !e.date) { this.flash('Add a title and a date first', true); return; }
const off = e.type === 'off', end = off && e.end ? e.end : undefined;
if (e.date < YEAR.first || (end || e.date) > YEAR.last) { this.flash('Pick a date in this school year, Aug 2026 to Jun 2027', true); return; }
if (end && end < e.date) { this.flash('The last day must be on or after the first day', true); return; }
const x = { ...e, id: e.id || newId('new'), title: e.title.trim(), about: (e.about || '').trim() || undefined, end, time: off ? 'No classes' : e.time.trim() || 'All day' };
change(dates.filter(o => o.id !== x.id).concat(x), (e.id ? 'Updated' : 'Added') + ' "' + x.title + '" on ' + rangeText(x), { title: (e.id ? 'Date updated: ' : 'New date: ') + x.title, sub: (end ? rangeText(x) : dayText(x.date)) + ' · ' + x.time, href: '/calendar?on=' + x.date });
this.setState({ edit: null, cal: [+x.date.slice(0, 4), +x.date.slice(5, 7) - 1] });
this.flash((e.id ? 'Saved' : 'Added') + ' “' + x.title + '”' + told);
};
const del = () => { const e = dates.find(o => o.id === s.edit.id); change(dates.filter(o => o.id !== e.id), 'Removed "' + e.title + '" from ' + rangeText(e), { title: 'Removed: ' + e.title, sub: 'It was on ' + rangeText(e), href: '/calendar?on=' + e.date }); this.setState({ edit: null }); this.flash('Removed “' + e.title + '”' + told); };
const calDay = shownDay(s.day, y, m, TODAY, dates.map(e => e.date));
const up = dates.filter(e => e.date >= TODAY).slice(0, 5);
return {
calLabel: MN[m] + ' ' + y, calDow: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], calCells: cells,
calPrev: () => move(-1), calNext: () => move(1),
addNew: addOn(''),
calDay, calDayTitle: dayText(calDay), calDayAdd: addOn(calDay), calDayItems: dates.filter(e => daysOf(e).includes(calDay)).map(e => ({ label: e.title, sub: e.time || 'All day', dot: C[e.type][1], on: !!s.edit && s.edit.id === e.id, pick: () => open(e) })),
editing: !!s.edit, editTitle: s.edit && s.edit.id ? 'Edit date' : 'Add a date', canDelete: !!(s.edit && s.edit.id), ed,
edOff: ed.type === 'off', edEnd: upd('end'), edAbout: upd('about'), edTitle: upd('title'), edDate: upd('date'), edTime: upd('time'), edType: upd('type'),
typeOpts: Object.keys(C).map(k => ({ label: C[k][0], on: ed.type === k ? 'true' : 'false', bg: ed.type === k ? C[k][2] : '#ffffff', line: ed.type === k ? C[k][1] : '#d5d9e0', color: ed.type === k ? C[k][3] : '#374151', pick: () => this.setState({ edit: { ...this.state.edit, type: k } }) })),
notifyOn: s.notify ? 'true' : 'false', notifyBox: s.notify ? '#5266eb' : '#ffffff', notifyBorder: s.notify ? '1px solid #5266eb' : '2px solid #b8bdc8', notifyTick: !!s.notify,
toggleNotify: () => this.setState({ notify: !this.state.notify }),
saveEd: save, deleteEd: del, cancelEd: () => this.setState({ edit: null }),
hasToast: !!s.toast, toastBad: s.toastBad, toast: s.toast,
calUpcoming: up.map(e => ({ title: e.title, when: rangeText(e) + ' · ' + (e.time || 'All day'), dot: C[e.type][1], pick: () => { const [yy, mm] = e.date.split('-').map(Number); this.setState({ cal: [yy, mm - 1] }); open(e); } })),
calLog: (this.shared.dateLog || office.dateLog).slice(0, 4)
};
}
renderVals() {
const s = this.state;
const owner = s.role === 'owner', books = accounts(this.shared), waitingKids = (this.shared.newKids || []).filter(k => !k.approved).length;
const members = familyCount(this.shared), joining = waitingOf(this.shared), newcomer = this.shared.newcomer;
const regs = s.regs + (this.shared.reg && this.shared.reg.done ? 1 : 0) + (newcomer && newcomer.reg && newcomer.reg.done ? 1 : 0), closes = dayText(regSetup(this.shared).closes);
const I = {"home": "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z", "msg": "M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z", "pay": "M2 8a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3zM2 10h20", "vol": "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z", "cal": "M3 7a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM3 9h18M8 2v4M16 2v4", "book": "M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2zM4 21a2 2 0 0 1 2-2h12v2H6", "reg": "M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9", "web": "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18", "fam": "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z", "team": "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7.5M22 21a7 7 0 0 0-5-6.7"};
const go = (v) => () => this.open(v);
const AUD = office.audiences.map((x, i) => [x.label, i ? x.count : members]).concat([['Families past due', books.lateFamilies]]), SHORT = office.audiences[4]; // the group shift reminders go to
const n = AUD[s.aud][1];
const len = s.text.length, segs = Math.max(1, Math.ceil(len / 160));
// Teachers' amounts and payout setup come from teaching.ts, so this page and the teacher side always agree.
const T = TEACHERS.map(name => ({ ...payoutsOf(this.shared, name), name, classes: classesOf(name).map(c => c.name).join(', ') }));
const unset = T.filter(t => !t.connected), joined = T.filter(t => t.connected), sum = (list, k) => money(list.reduce((n, t) => n + t[k], 0)).replace('.00', '');
const W = office.coverage, shifts = W.reduce((n, [, list]) => n + list.length, 0), week = 'week of ' + shortDay(office.coverageWeek);
// A shift either family picks up under Volunteering fills the same gap here.
const mondayOf = Date.parse(office.coverageWeek), taken = Object.fromEntries((this.shared.added || []).map(a => ({ ...a, name: coop.family.name })).concat(((newcomer && newcomer.added) || []).map(a => ({ ...a, name: familyName({ ...newcomer, isNew: true }) }))).flatMap(({ src, who, name }) => { const o = coop.openShifts.find(x => x.id === src), at = (Date.parse(isoOf(o.mon, o.day)) - mondayOf) / 864e5; return W[at] ? [[W[at][0] + '|' + o.role, who + ' ' + name[0] + '.']] : []; }));
const given = Object.fromEntries(W.flatMap(([day, list], at) => list.flatMap(([role]) => { const who = (this.shared.assigned || {})[this.srcOf(at, role)]; return who ? [[day + '|' + role, who]] : []; })));
const fills = { ...s.fills, ...taken, ...given };
const openList = [].concat(...W.map(([day, list]) => list.filter(x => !x[2] && !fills[day + '|' + x[0]]).map(x => day + ' ' + x[0].toLowerCase()))), open = openList.length;
const waiting = unset.every(t => t.invited);
const WHERE = ['Text message', 'Email', 'App notification'].filter((_, i) => s.ch[i]), blocked = !s.text.trim() || !WHERE.length;
// What was sent or scheduled is kept in the store, so it's still here after leaving Admin.
const log = this.shared.announcements || [], invites = this.shared.invites || [], used = office.texts.used + log.reduce((a, x) => a + (x.scheduled ? 0 : x.texts || 0), 0);
const entry = (when, more) => ({ id: newId('announcement'), msg: s.text.trim(), meta: AUD[s.aud][0] + ' · ' + WHERE.join(', '), when, ...more });
return {
nav: (owner ? [['Home', 'home', 0], ['Family records', 'fam', 10, 'Families'], ['Registration setup', 'reg', 7], ['Announcements', 'msg', 1], ['Shift coverage', 'vol', 3, 'Classes and campus'], ['Sign-ups and jobs', 'reg', 11], ['Classes and catalog', 'book', 6], ['Calendar', 'cal', 5], ['Accounting and invoices', 'pay', 8, 'Money'], ['Teacher payouts', 'pay', 2], ['Website and pages', 'web', 9, 'Setup'], ['Team and roles', 'team', 4]] : [['Shift coverage', 'vol', 3], ['Sign-ups and jobs', 'reg', 11], ['Shift reminders', 'msg', 1]]).map(([label, ic, i, head]) => ({ head, label, icon: I[ic], cur: s.view === i ? 'page' : 'false', bg: s.view === i ? 'rgba(255,255,255,0.12)' : 'transparent', weight: s.view === i ? 600 : 500, hasBadge: (i === 3 && open > 0) || (i === 10 && waitingKids + joining.length > 0), badge: String(i === 10 ? waitingKids + joining.length : open), pick: go(i) })),
sections: (owner ? VIEWS.map((v, i) => [NAMES[i], v]) : [[NAMES[3], VIEWS[3]], [NAMES[11], VIEWS[11]], ['Shift reminders', VIEWS[1]]]), find: s.find, findDay: s.findDay, finds: s.finds, jump: (v, find = '', findDay = 1) => this.open(VIEWS.indexOf(v), { find, findDay, finds: s.finds + 1 }),
menu: s.menu, toggleMenu: () => this.setState({ menu: !s.menu }), feeding: s.feed.length < 10,
view: s.view, regs, flash: (msg, bad) => this.flash(msg, bad), v0: s.view === 0, v1: s.view === 1, v2: s.view === 2, v3: s.view === 3, v4: s.view === 4, v5: s.view === 5,
...this.calVals(),
isCoord: !owner, msgTitle: owner ? 'Announcements' : 'Shift reminders',
roles: [['owner', 'Owner'], ['coord', 'Coordinator']].map(([k, label]) => ({ label, on: s.role === k ? 'true' : 'false', bg: s.role === k ? '#ffffff' : 'transparent', color: s.role === k ? '#171a33' : '#c9cce0', pick: () => this.open(k === 'owner' ? 0 : 3, k === 'owner' ? { role: k, aud: 0, asking: false, sent: false, text: (this.shared.drafts || {}).announcement || '' } : { role: k, aud: 4, asking: false, sent: false, text: 'Shifts are still open the week of ' + shortDay(office.coverageWeek) + '. Grab one in the portal under Volunteering. Thank you!' }) })),
me: owner ? { ini: iniOf(office.owner), name: office.owner, title: 'Owner · full access', color: '#3a47b8' } : { ini: iniOf(office.coordinator), name: office.coordinator, title: 'Volunteer coordinator', color: '#0b6b52' },
covEyebrow: owner ? 'W' + week.slice(1) : 'Hi ' + first(office.coordinator) + ' · W' + week.slice(1),
invite: () => this.setState({ invite: s.invite ? null : { name: '', email: '', role: 'Volunteer coordinator' } }), inviteLabel: s.invite ? 'Cancel' : 'Invite someone', inv: s.invite,
setInv: (k) => (e) => this.setState({ invite: { ...s.invite, [k]: e.target.value } }), sendInv: (e) => { e.preventDefault(); this.share(d => ({ invites: (d.invites || []).concat(s.invite) })); this.setState({ invite: null }); },
team: office.team.map(p => [iniOf(p.name), p.name, p.role, ROLE_COLORS[p.role], p.access, p.seen]).concat(invites.map(p => [iniOf(p.name), p.name, p.role, '#5f6474', ['Waiting to accept'], 'Invite sent to ' + p.email])).map(([ini, name, role, color, access, seen], i) => ({ ini, name, role, color, access, seen, line: i ? '1px solid #eef0f3' : 'none', badgeBg: color + '1f', badgeColor: color === '#5f6474' ? '#4d5564' : color })),
roleCards: office.roles,
kpis: [{ label: 'Member families', value: String(members), note: '+' + (office.newFamilies + members - coop.familyCount) + ' since fall', color: '#1d6b3a' }, { label: 'Spring registrations', value: String(regs), note: (members - regs) + ' families to go', color: '#4d5564' }, { label: 'Past-due balances', value: money(books.pastDue).replace('.00', ''), note: books.lateFamilies + ' families', color: books.pastDue ? '#b3261e' : '#1d6b3a' }, { label: 'Shifts filled, ' + week, value: (shifts - open) + ' / ' + shifts, note: open + ' open', color: open ? '#9a5b00' : '#1d6b3a' }],
alerts: (joining.length ? [{ title: joining.length + (joining.length === 1 ? ' new family' : ' new families') + ' to approve', sub: listNames(joining.map(r => r.family.name)) + (joining.length === 1 ? ' is' : ' are') + ' waiting to register', cta: 'Review', go: go(10) }] : []).concat(open ? [{ title: open + (open === 1 ? ' volunteer shift' : ' volunteer shifts') + ' open', sub: 'W' + week.slice(1) + ': ' + openList.join(', '), cta: 'See shifts', go: go(3) }] : []).concat(waitingKids ? [{ title: waitingKids + (waitingKids === 1 ? ' new student' : ' new students') + ' to approve', sub: 'Added by the ' + coop.family.name + ' family', cta: 'Review', go: go(10) }] : []).concat(unset.length ? [{ title: unset.length + (unset.length === 1 ? ' teacher' : ' teachers') + ' not set up for payouts', sub: listNames(unset.map(t => t.name)) + (unset.length === 1 ? ' has ' : ' have ') + (waiting ? 'been invited, not connected yet' : 'not connected an account'), cta: 'See payouts', go: go(2) }] : []).concat([{ title: books.lateFamilies + ' families past due', sub: 'Oldest balance is ' + books.oldestDays + ' days', cta: 'See invoices', go: go(8) }, { title: 'Registration closes ' + closes, sub: (members - regs) + ' families have not registered for spring', cta: 'Announce', go: () => this.open(1, { aud: 0, sent: false, asking: false, text: 'Spring registration closes ' + closes + '. Renew your membership and pick classes in the portal.' }) }]),
activity: s.feed.map((e, i) => ({ what: e.what, when: i === 0 ? 'Just now' : Math.max(1, Math.round((Date.now() - e.at) / 60000)) <= 1 ? 'Moments ago' : Math.round((Date.now() - e.at) / 60000) + ' min', dot: e.dot, cls: i === 0 ? 'fresh' : '' })).concat(office.activity.map(x => ({ ...x, dot: '#c9cce0', cls: '' }))).slice(0, 7),
composing: !s.sent, sent: s.sent,
audiences: AUD.map(([label], i) => ({ i, label, on: s.aud === i ? 'true' : 'false', bg: s.aud === i ? '#171a33' : '#ffffff', line: s.aud === i ? '#171a33' : '#d5d9e0', color: s.aud === i ? '#ffffff' : '#171a33', pick: () => this.setState({ aud: i, asking: false }) })).filter(a => owner || a.i === 4 || a.i === 0),
channels: ['Text message', 'Email', 'App notification'].map((label, i) => ({ label, on: !!s.ch[i], toggle: () => this.setState({ asking: false, ch: { ...s.ch, [i]: !s.ch[i] } }) })),
text: s.text, onText: (e) => { const v = e.target.value; this.share(keepDraft('announcement', v)); this.setState({ text: v, asking: false }); },
chars: String(len), segments: segs === 1 ? '1 text' : segs + ' texts each', recipients: String(n), cost: String(s.ch[0] ? n * segs : 0),
preview: s.text || 'Your message shows here.', used: String(used),
blocked, blockedWhy: !s.text.trim() ? 'Write a message first.' : !WHERE.length ? 'Pick at least one way to send it.' : '',
asking: s.asking, ask: () => this.setState({ asking: true }), dontSend: () => this.setState({ asking: false }), sendWhat: 'Send to ' + AUD[s.aud][0].toLowerCase() + ' (' + n + ') by ' + listNames(WHERE.map(x => x.toLowerCase())) + '? Messages can’t be unsent.',
send: () => { const x = entry('Today', { texts: s.ch[0] ? n * segs : 0 }); this.share(d => ({ ...(s.ch[2] ? tellFamilies(d, s.aud, x.msg) : {}), ...keepDraft('announcement', '')(d), announcements: [x].concat(d.announcements || []) })); this.setState({ asking: false, sent: true }); }, again: () => this.setState({ sent: false, text: '' }),
// A scheduled message leaves the form and waits in the list below, so writing the next one can't change it.
schedLabel: 'Schedule for tomorrow 7 AM', schedule: () => { const x = entry('Tomorrow 7 AM', { scheduled: true, texts: s.ch[0] ? n * segs : 0 }); this.share(d => ({ ...keepDraft('announcement', '')(d), announcements: [x].concat(d.announcements || []) })); this.setState({ text: '', asking: false }); this.flash('Scheduled for tomorrow at 7:00 AM'); },
sentWhere: WHERE.join(', ') + ' to ' + AUD[s.aud][0].toLowerCase(),
history: log.map(x => (!x.scheduled ? x : { ...x, cancel: () => { const back = !s.text.trim(); this.share(d => ({ ...(back ? keepDraft('announcement', x.msg)(d) : {}), announcements: (d.announcements || []).filter(o => o.id !== x.id) })); if (back) this.setState({ text: x.msg, sent: false }); this.flash('Cancelled. It won’t be sent'); } })).concat(office.announcements),
connected: String(joined.length), paidTotal: sum(T, 'paid'), nextPayout: sum(joined, 'next'), held: unset.length ? sum(unset, 'next') : '',
teachers: T.map(t => ({ name: t.name, classes: t.classes, paid: money(t.paid).replace('.00', ''), next: t.connected ? money(t.next).replace('.00', '') : 'On hold', needs: !t.connected, status: t.connected ? 'Connected' : t.invited ? 'Invite sent' : 'Not set up', color: t.connected ? '#1d6b3a' : '#9a5b00', inviteLabel: t.invited ? 'Resend' : 'Send invite', invite: () => { this.share(d => teach(d, { invited: [...new Set([...((d.teaching || {}).invited || []), t.name])] })); this.flash('Invite sent to ' + t.name); } })),
filled: String(shifts - open), shiftCount: shifts, openCount: String(open),
days: W.map(([day, list], at) => ({ day, shifts: list.map(([role, time, who0]) => { const key = day + '|' + role, src = this.srcOf(at, role), byOffice = !who0 && (given[key] || taken[key]); const live = !who0 && fills[day + '|' + role]; const who = who0 || live; return { role, time, shift: day + ' ' + role, assigning: !who && s.assigning === key, start: who ? null : () => this.setState({ assigning: key }), stop: () => this.setState({ assigning: null }), assign: (name, family) => this.assign(at, role, name, family), undo: byOffice ? () => this.unassign(src, role) : null, who: who ? (byOffice ? who : live ? who + ' · just signed up' : who) : 'Open', whoColor: who ? '#1d6b3a' : '#9a5b00', cls: live ? 'fresh' : '' }; }) })),
nudge: () => this.open(1, { aud: 4, sent: false, asking: false, text: 'Shifts are still open the week of ' + shortDay(office.coverageWeek) + '. Grab one in the portal under Volunteering. Thank you!' }),
};
}
}

export default class Admin extends Component {
  focusSent = (el) => { if (el) el.focus(); };
  render() {
    const vals = this.renderVals() || {};
    const { sections, jump, find, findDay, finds, menu, toggleMenu, feeding, calDay, calDayTitle, calDayItems, calDayAdd, edOff, edEnd, edAbout, view, flash, regs, roles, me, nav, isCoord, v0, kpis, alerts, activity, v1, msgTitle, composing, audiences, channels, text, onText, chars, segments, recipients, cost, send, schedule, schedLabel, preview, used, sent, sentWhere, again, history, v2, connected, paidTotal, held, nextPayout, teachers, shiftCount, v3, covEyebrow, filled, days, openCount, nudge, v5, addNew, hasToast, toast, calLabel, calPrev, calNext, calDow, calCells, editing, editTitle, ed, edTitle, typeOpts, edDate, edTime, notifyOn, toggleNotify, notifyBox, notifyBorder, notifyTick, saveEd, canDelete, deleteEd, cancelEd, calUpcoming, calLog, v4, invite, inviteLabel, team, roleCards, toastBad, blocked, blockedWhy, inv, setInv, sendInv, asking, ask, dontSend, sendWhat } = vals;
    return (
      <div className="b-Admin" style={{ display: 'contents' }}>
      <div style={{ minHeight: "100vh", background: "#f3f4f7", display: "flex", flexWrap: "wrap", alignItems: "stretch" }}>
        <aside aria-label="Admin menu" style={{ flex: "0 0 248px", boxSizing: "border-box", padding: "16px 12px", background: "#171a33", color: "#ffffff" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", minHeight: "48px", padding: "0 10px" }}>
            <span style={{ width: "28px", height: "28px", borderRadius: "8px", background: "#ffffff", color: "#171a33", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: "700" }}>{"CG"}</span>
            <span style={{ flex: "1", fontSize: "14px", fontWeight: "600" }}>{"Cedar Grove Co-op"}</span>
            <button type="button" className="menu-button" aria-expanded={menu} aria-controls="admin-menu" onClick={toggleMenu}>{menu ? "Close" : "Menu"}</button></div>{" "}
          <div id="admin-menu" className="app-menu" data-open={menu}>
          <p style={{ margin: "4px 10px 8px", fontSize: "12px", color: "#b7bbd0" }}>{"Viewing as"}</p>{" "}
          <div role="group" aria-label="Role" style={{ display: "flex", margin: "0 6px 14px", padding: "3px", borderRadius: "999px", background: "rgba(255,255,255,0.08)" }}>
            {L(roles).map((r, $index) => (
              <React.Fragment key={$index}>
                <button onClick={r?.pick} aria-pressed={A(r?.on)} style={{ flex: "1", minHeight: "34px", border: "none", borderRadius: "999px", background: `${T(r?.bg)}`, color: `${T(r?.color)}`, font: "600 12px Inter, sans-serif", cursor: "pointer" }}>{T(r?.label)}</button></React.Fragment>
            ))}</div>{" "}
          <div style={{ display: "flex", alignItems: "center", gap: "10px", margin: "0 10px 18px" }}>
            <span aria-hidden="true" style={{ width: "32px", height: "32px", flex: "none", borderRadius: "50%", background: `${T(me?.color)}`, color: "#ffffff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: "700" }}>{T(me?.ini)}</span>
            <span>
              <span style={{ display: "block", fontSize: "13px", fontWeight: "600" }}>{T(me?.name)}</span>
              <span style={{ display: "block", fontSize: "12px", color: "#b7bbd0" }}>{T(me?.title)}</span></span></div>{" "}
          <nav aria-label="Admin" style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            {L(nav).map((n, $index) => (
              <React.Fragment key={$index}>
                {n.head ? <p style={{ margin: "12px 10px 2px", fontSize: "12px", color: "#b7bbd0" }}>{n.head}</p> : null}
                <button onClick={n?.pick} aria-current={A(n?.cur)} style={{ display: "flex", alignItems: "center", gap: "12px", minHeight: "38px", padding: "0 10px", border: "none", borderRadius: "10px", background: `${T(n?.bg)}`, color: "#ffffff", font: `${T(n?.weight)} 14px Inter, sans-serif`, textAlign: "left", cursor: "pointer" }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#c9cce0" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={A(n?.icon)} /></svg>
                  <span style={{ flex: "1" }}>{T(n?.label)}</span>
                  {n?.hasBadge ? (<>
                    <span style={{ minWidth: "22px", height: "20px", padding: "0 6px", boxSizing: "border-box", borderRadius: "6px", background: "#5266eb", fontSize: "12px", fontWeight: "600", display: "flex", alignItems: "center", justifyContent: "center" }}>{T(n?.badge)}</span></>) : null}</button></React.Fragment>
            ))}</nav>{" "}
          {isCoord ? (<>
            <p style={{ margin: "24px 10px 8px", fontSize: "12px", color: "#b7bbd0" }}>{"Not in your view"}</p>{" "}
            <p style={{ margin: "0 10px", fontSize: "13px", lineHeight: "1.6", color: "#c9cce0" }}>{"Payments, payouts, classes and family records. Ask " + first(office.owner) + " if you need access."}</p></>) : null}{" "}
          <DcLink href={"/"} style={{ display: "block", margin: "12px 10px 0", padding: "6px 0", fontSize: "13px", color: "#c9cce0" }}><Icon d={ICONS.left} size={16} className="ic-back" />{"Parent view"}</DcLink><DcLink href={"/teacher"} style={{ display: "block", margin: "2px 10px 0", padding: "6px 0", fontSize: "13px", color: "#c9cce0" }}><Icon d={ICONS.left} size={16} className="ic-back" />{"Teacher view"}</DcLink></div></aside>{" "}
        <main style={{ flex: "999 1 640px", minWidth: "0", boxSizing: "border-box", padding: "40px 40px 64px", maxWidth: "1080px", margin: "0 auto" }}>
          <div role="status">{hasToast ? <p style={{ position: "fixed", right: "24px", bottom: "24px", left: "24px", zIndex: "1001", width: "fit-content", marginLeft: "auto", padding: "14px 18px", borderRadius: "12px", background: toastBad ? "#fdecea" : "#e3f5ec", color: toastBad ? "#a8322a" : "#0b5d45", boxShadow: "0 8px 24px rgba(23,26,51,0.16)", fontSize: "14px", fontWeight: "500" }}>{toastBad ? null : <Icon d={ICONS.tick} size={16} strokeWidth={2.4} className="ic-back" />}{T(toast)}</p> : null}</div>
          <AdminSearch sections={sections} go={jump} />
          {view === 6 ? <Catalog key={"c" + finds} flash={flash} find={find} day={findDay} /> : view === 7 ? <RegistrationSetup flash={flash} registered={regs} /> : view === 8 ? <Accounting key={"a" + finds} flash={flash} find={find} /> : view === 9 ? <WebsitePages flash={flash} /> : view === 10 ? <FamilyRecords key={"f" + finds} flash={flash} find={find} /> : view === 11 ? <SignUpSheets flash={flash} /> : null}
          {v0 ? (<>
            <h1 style={{ fontSize: "28px", fontWeight: "500", letterSpacing: "-0.015em" }}>{"Good morning, " + first(office.owner)}</h1>{" "}
            <p className="muted" style={{ marginTop: "6px", fontSize: "15px" }}>{weekday(TODAY) + ", " + shortDay(TODAY)}</p>{" "}
            <div className="two kpis" style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "16px", marginTop: "28px" }}>
              {L(kpis).map((k, $index) => (
                <React.Fragment key={$index}>
                  <div className="card" style={{ padding: "20px" }}>
                    <p className="muted" style={{ fontSize: "13px" }}>{T(k?.label)}</p>
                    <p style={{ marginTop: "8px", fontSize: "28px", fontWeight: "500", letterSpacing: "-0.02em" }}>{T(k?.value)}</p>
                    <p style={{ marginTop: "4px", fontSize: "13px", color: `${T(k?.color)}` }}>{T(k?.note)}</p></div></React.Fragment>
              ))}</div>{" "}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "24px", marginTop: "24px", alignItems: "flex-start" }}>
              <section className="card" style={{ flex: "2 1 420px", minWidth: "0" }}>
                <h2 style={{ fontSize: "18px" }}>{"Needs attention"}</h2>{" "}
                {L(alerts).map((a, $index) => (
                  <React.Fragment key={$index}>
                    <div className="line" style={{ alignItems: "center" }}>
                      <span>
                        <span style={{ display: "block", fontWeight: "500" }}>{T(a?.title)}</span>
                        <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{T(a?.sub)}</span></span>
                      <button className="btn" onClick={a?.go} style={{ minHeight: "38px", flex: "none" }}>{T(a?.cta)}</button></div></React.Fragment>
                ))}</section>{" "}
              <section className="card" style={{ flex: "1 1 280px", minWidth: "0" }}>
                <h2 style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "18px" }}>{"Live activity "}
                  <span className={feeding ? "live" : "live still"} aria-hidden="true"></span>
                  <span className="muted" style={{ fontSize: "12px", fontWeight: "500" }}>{feeding ? "updating" : "up to date"}</span></h2>{" "}
                {L(activity).map((x, $index) => (
                  <React.Fragment key={$index}>
                    <div className={`line ${T(x?.cls)}`} style={{ fontSize: "14px" }}>
                      <span style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                        <span aria-hidden="true" style={{ width: "8px", height: "8px", marginTop: "6px", flex: "none", borderRadius: "50%", background: `${T(x?.dot)}` }}></span>{T(x?.what)}</span>
                      <span className="muted" style={{ flex: "none" }}>{T(x?.when)}</span></div></React.Fragment>
                ))}</section></div></>) : null}{" "}
          {v1 ? (<>
            <h1 style={{ fontSize: "28px", fontWeight: "500", letterSpacing: "-0.015em" }}>{T(msgTitle)}</h1>{" "}
            <p className="muted" style={{ marginTop: "6px", fontSize: "15px" }}>{"One message, sent by text, email and the app. Texts are one-way."}</p>{" "}
            {composing ? (<>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "24px", marginTop: "28px", alignItems: "flex-start" }}>
                <section className="card" style={{ flex: "2 1 460px", minWidth: "0" }}>
                  <p style={{ fontSize: "14px", fontWeight: "600" }}>{"Send to"}</p>{" "}
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "10px" }}>
                    {L(audiences).map((a, $index) => (
                      <React.Fragment key={$index}>
                        <button className="chip" onClick={a?.pick} aria-pressed={A(a?.on)} style={{ background: `${T(a?.bg)}`, borderColor: `${T(a?.line)}`, color: `${T(a?.color)}` }}>{T(a?.label)}</button></React.Fragment>
                    ))}</div>{" "}
                  <p style={{ marginTop: "20px", fontSize: "14px", fontWeight: "600" }}>{"Send by"}</p>{" "}
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 20px", marginTop: "10px" }}>
                    {L(channels).map((c, $index) => (
                      <React.Fragment key={$index}>
                        <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "15px" }}>
                          <input type="checkbox" checked={B(c?.on)} onChange={c?.toggle} style={{ width: "18px", height: "18px", accentColor: "#5266eb" }} />{T(c?.label)}</label></React.Fragment>
                    ))}</div>{" "}
                  <label style={{ display: "block", marginTop: "20px", fontSize: "14px", fontWeight: "600" }}>{"Message "}
                    <textarea value={T(text)} onChange={onText} rows="4" placeholder="e.g. No classes Mon, Jan 18. Campus is closed." style={{ display: "block", width: "100%", boxSizing: "border-box", marginTop: "8px", padding: "12px 14px", borderRadius: "12px", border: "1px solid #d5d9e0", font: "15px/1.5 Inter, sans-serif", color: "#171a33", resize: "vertical" }}></textarea></label>{" "}
                  <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "2px 16px", marginTop: "8px", fontSize: "13px" }}>
                    <span className="muted">{T(chars)}{" of 160 characters · "}{T(segments)}</span>
                    <span className="muted">{T(recipients)}{" recipients · uses "}{T(cost)}{" texts"}</span></div>{" "}
                  {asking ? <div role="group" aria-label="Confirm" style={{ marginTop: "20px", padding: "16px 18px", borderRadius: "12px", background: "#f5f6fe", border: "1px solid #c9cff5" }}>
                    <p id="send-what" style={{ fontSize: "15px" }}>{sendWhat}</p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "14px" }}><button autoFocus className="btn btn-primary" aria-describedby="send-what" onClick={send}>{"Send it"}</button><button className="btn" onClick={dontSend}>{"Keep editing"}</button></div></div> : <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "20px" }}>
                    <button className="btn btn-primary" onClick={ask} disabled={blocked}>{"Send now"}</button>
                    <button className="btn" onClick={schedule} disabled={blocked}>{T(schedLabel)}</button></div>}{blockedWhy ? <p className="muted" style={{ marginTop: "10px", fontSize: "13px" }}>{blockedWhy}</p> : null}</section>{" "}
                <aside style={{ flex: "1 1 260px", minWidth: "0" }}>
                  <div style={{ boxSizing: "border-box", width: "260px", maxWidth: "100%", margin: "0 auto", padding: "18px 14px 28px", borderRadius: "32px", background: "#ffffff", border: "1px solid #e3e5eb", boxShadow: "0 6px 20px rgba(23,26,51,0.06)" }}>
                    <p style={{ textAlign: "center", fontSize: "12px", color: "#555b6c" }}>{"Cedar Grove Co-op · Text"}</p>{" "}
                    <div style={{ marginTop: "14px", padding: "12px 14px", borderRadius: "16px 16px 16px 4px", background: "#eceef2", fontSize: "14px", lineHeight: "1.45" }}>{T(preview)}</div>{" "}
                    <p style={{ marginTop: "8px", fontSize: "12px", color: "#555b6c" }}>{"Reply STOP to opt out"}</p></div>{" "}
                  <p className="muted" style={{ marginTop: "16px", fontSize: "13px", textAlign: "center" }}>{"Texts used this year: "}{T(used)}{" of " + office.texts.limit.toLocaleString("en-US")}</p></aside></div></>) : null}{" "}
            {sent ? (<>
              <section className="card" style={{ marginTop: "28px", maxWidth: "620px" }}>
                <h2 tabIndex={-1} ref={this.focusSent} style={{ outline: "none", fontSize: "18px" }}>{"Sent to "}{T(recipients)}{" people"}</h2>
                <p className="muted" style={{ marginTop: "6px", fontSize: "15px" }}>{T(sentWhere)}{". Delivery reports update over the next few minutes."}</p>
                <button className="btn" onClick={again} style={{ marginTop: "16px" }}>{"Write another"}</button></section></>) : null}{" "}
            <section className="card" style={{ marginTop: "24px" }}>
              <h2 style={{ fontSize: "18px" }}>{"Sent and scheduled"}</h2>{" "}
              {L(history).map((h, $index) => (
                <React.Fragment key={$index}>
                  <div className="line" style={{ fontSize: "14px" }}>
                    <span style={{ flex: "1", minWidth: "0" }}>
                      <span style={{ display: "block", fontWeight: "500" }}>{T(h?.msg)}</span>
                      <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{T(h?.meta)}</span></span>
                    <span className="muted" style={{ flex: "none" }}>{T(h?.when)}</span>
                    {h?.cancel ? <button className="btn" onClick={h.cancel} aria-label={"Cancel “" + h.msg + "”"}>{"Cancel"}</button> : null}</div></React.Fragment>
              ))}</section></>) : null}{" "}
          {v2 ? (<>
            <h1 style={{ fontSize: "28px", fontWeight: "500", letterSpacing: "-0.015em" }}>{"Teacher payouts"}</h1>{" "}
            <p className="muted" style={{ marginTop: "6px", fontSize: "15px" }}>{"Families pay once. Each teacher's share is sent to their own account once a month."}</p>{" "}
            <div className="stack" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "16px", marginTop: "28px" }}>
              <div className="card" style={{ padding: "20px" }}>
                <p className="muted" style={{ fontSize: "13px" }}>{"Paid to teachers this semester"}</p>
                <p style={{ marginTop: "8px", fontSize: "28px", fontWeight: "500" }}>{paidTotal}</p></div>{" "}
              <div className="card" style={{ padding: "20px" }}>
                <p className="muted" style={{ fontSize: "13px" }}>{"Next payout · " + dayText(NEXT_PAYOUT)}</p>
                <p style={{ marginTop: "8px", fontSize: "28px", fontWeight: "500" }}>{nextPayout}</p></div>{" "}
              <div className="card" style={{ padding: "20px" }}>
                <p className="muted" style={{ fontSize: "13px" }}>{"Teachers connected"}</p>
                <p style={{ marginTop: "8px", fontSize: "28px", fontWeight: "500" }}>{T(connected)}{" of " + TEACHERS.length}</p></div></div>{" "}
            <div className="card" role="table" aria-label="Teachers and payouts" style={{ marginTop: "24px", padding: "8px 28px 16px" }}>
              <div role="row" className="pay-row pay-head" style={{ padding: "14px 0", fontSize: "13px", color: "#555b6c" }}>
                <span role="columnheader">{"Teacher"}</span>
                <span role="columnheader">{"Classes"}</span>
                <span role="columnheader">{"Payout account"}</span>
                <span role="columnheader" style={{ textAlign: "right" }}>{"This semester"}</span>
                <span role="columnheader" style={{ textAlign: "right" }}>{"Next payout"}</span>
                <span role="columnheader"><span className="sr-only">{"Invite"}</span></span></div>{" "}
              {L(teachers).map((t, $index) => (
                <React.Fragment key={$index}>
                  <div role="row" className="pay-row" style={{ alignItems: "center", minHeight: "56px", borderTop: "1px solid #eef0f3", fontSize: "14px" }}>
                    <span role="cell" style={{ fontWeight: "500" }}>{T(t?.name)}</span>
                    <span role="cell" className="muted pay-classes" style={{ padding: "8px 0" }}>{T(t?.classes)}</span>{" "}
                    <span role="cell" className="pay-end" style={{ color: `${T(t?.color)}`, fontWeight: "600" }}>{T(t?.status)}</span>
                    <span role="cell" data-label="This semester" style={{ textAlign: "right" }}>{T(t?.paid)}</span>
                    <span role="cell" data-label="Next" style={{ textAlign: "right", color: t.needs ? "#4d5564" : "#171a33" }}>{T(t?.next)}</span>{" "}
                    <span role="cell" className="pay-act" style={{ textAlign: "right" }}>
                      {t?.needs ? (<>
                        <button className="btn" onClick={t?.invite} style={{ minHeight: "36px", padding: "0 14px", fontSize: "13px" }}>{T(t?.inviteLabel)}</button></>) : null}</span></div></React.Fragment>
              ))}
              <div role="row" className="pay-row" style={{ alignItems: "center", minHeight: "56px", borderTop: "1px solid #d5d9e0", fontSize: "14px", fontWeight: "600" }}>
                <span role="cell">{"All " + TEACHERS.length + " teachers"}</span>
                <span role="cell" className="pay-act"></span>
                <span role="cell" className="pay-end">{connected + " connected"}</span>
                <span role="cell" data-label="This semester" style={{ textAlign: "right" }}>{paidTotal}</span>
                <span role="cell" data-label="Next" style={{ textAlign: "right" }}>{nextPayout}</span>
                <span role="cell" className="pay-act"></span></div></div>{" "}
            {held ? <p className="muted" style={{ marginTop: "12px", fontSize: "13px" }}>{held + " more is on hold for teachers without a payout account."}</p> : null}
            <p className="muted" style={{ marginTop: "12px", fontSize: "13px" }}>{"Teachers enter their own bank details with the payments provider. Year-end 1099s come from the provider."}</p></>) : null}{" "}
          {v3 ? (<>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "16px" }}>
              <div>
                <h1 style={{ fontSize: "28px", fontWeight: "500", letterSpacing: "-0.015em" }}>{"Shift coverage"}</h1>
                <p className="muted" style={{ marginTop: "6px", fontSize: "15px" }}>{(isCoord ? T(covEyebrow).split(" · ")[0] + ". " : "") + "Who’s here today, and the shifts still to fill."}</p></div>
              <span style={{ fontSize: "15px" }}>
                <strong>{T(filled)}</strong>{" of " + shiftCount + " filled, " + "w" + T(covEyebrow).split(" · ").pop().slice(1)}</span></div>{" "}
            <CheckIns flash={flash} />{" "}
            <h2 style={{ marginTop: "32px", fontSize: "18px", fontWeight: "500" }}>{T(covEyebrow).split(" · ").pop()}</h2>
            <div className="two" style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "16px", marginTop: "14px" }}>
              {L(days).map((d, $index) => (
                <React.Fragment key={$index}>
                  <section className="card" style={{ padding: "18px" }}>
                    <h2 style={{ fontSize: "18px" }}>{T(d?.day)}</h2>{" "}
                    {L(d?.shifts).map((s, $index) => (
                      <React.Fragment key={$index}>
                        <div className={(s.start && !s.assigning ? "to-assign " : "") + T(s?.cls)} style={{ padding: "12px 0", borderTop: "1px solid #eef0f3" }}>
                          <p style={{ fontSize: "14px", fontWeight: "600" }}>{T(s?.role)}</p>
                          <p style={{ marginTop: "2px", fontSize: "12px", color: "#4d5564" }}>{T(s?.time)}</p>
                          <p style={{ marginTop: "4px", fontSize: "13px", fontWeight: s.who === "Open" ? "600" : "400", color: `${T(s?.whoColor)}` }}>{T(s?.who)}</p>
                          {s.assigning ? <AssignShift shift={s.shift} assign={s.assign} cancel={s.stop} />
                            : s.start ? <button className="btn" onClick={s.start} aria-label={"Assign " + s.shift} style={{ minHeight: "36px", marginTop: "8px", padding: "0 14px", fontSize: "13px" }}>{"Assign"}</button>
                            : s.undo ? <button className="btn" onClick={s.undo} aria-label={"Undo " + s.shift} style={{ minHeight: "32px", marginTop: "6px", padding: "0 12px", fontSize: "13px" }}>{"Undo"}</button> : null}</div></React.Fragment>
                    ))}</section></React.Fragment>
              ))}</div>{" "}
            <section className="card" style={{ marginTop: "24px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px" }}>
              <span style={{ flex: "1 1 320px" }}>
                <span style={{ display: "block", fontSize: "16px", fontWeight: "600" }}>{T(openCount)}{openCount === "1" ? " shift still open" : " shifts still open"}</span>
                <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "14px" }}>{"Assign one above, or message families who still need spring hours. You can check it before it goes out."}</span></span>{" "}
              <button className="btn btn-primary" onClick={nudge}>{"Write to families short on hours"}</button></section></>) : null}{" "}
          {v5 ? (<>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "16px" }}>
              <div>
                <h1 style={{ fontSize: "28px", fontWeight: "500", letterSpacing: "-0.015em" }}>{"Co-op calendar"}</h1>
                <p className="muted" style={{ marginTop: "6px", fontSize: "15px" }}>{"Changes show up on every family's calendar and phone right away."}</p></div>
              <button className="btn btn-primary" onClick={addNew}>{"Add a date"}</button></div>{" "}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "24px", marginTop: "20px", alignItems: "flex-start" }}>
              <section className="card" style={{ flex: "3 1 520px", minWidth: "0", padding: "20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
                  <h2 style={{ fontSize: "18px", fontWeight: "600" }}>{T(calLabel)}</h2>
                  <span style={{ display: "flex", gap: "6px" }}>
                    <button className="btn" onClick={calPrev} aria-label="Previous month" style={{ minHeight: "34px", width: "34px", padding: "0" }}><Icon d={ICONS.left} size={18} /></button>
                    <button className="btn" onClick={calNext} aria-label="Next month" style={{ minHeight: "34px", width: "34px", padding: "0" }}><Icon d={ICONS.right} size={18} /></button></span></div>{" "}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: "4px", marginTop: "12px" }}>
                  {L(calDow).map((w, $index) => (
                    <React.Fragment key={$index}>
                      <span style={{ padding: "0 4px 2px", fontSize: "12px", fontWeight: "600", color: "#5f6474" }}>{T(w)}</span></React.Fragment>
                  ))}{" "}
                  {L(calCells).map((c, $index) => (
                    <React.Fragment key={$index}>
                      <div className="cal-cell" style={{ minHeight: "82px", padding: "5px", borderRadius: "8px", border: `1px solid ${T(c?.line)}`, background: `${T(c?.bg)}`, display: "flex", flexDirection: "column", gap: "3px", minWidth: "0", boxSizing: "border-box" }}>
                        <DayButton num={c.num} dots={c.dots} label={c.dayLabel} today={c.today} faded={!c.inM} picked={c.key === calDay} pick={c.pickDay} />
                        <span style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span style={{ fontSize: "12px", fontWeight: "600", color: `${T(c?.numColor)}` }}>{T(c?.num)}</span>
                          <button onClick={c?.add} aria-label={A(c?.addLabel)} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "24px", height: "24px", padding: "0", border: "none", borderRadius: "6px", background: "transparent", color: "#5f6474", cursor: "pointer" }}><Icon d={ICONS.plus} size={14} strokeWidth={2} /></button></span>{" "}
                        {L(c?.items).map((e, $index) => (
                          <React.Fragment key={$index}>
                            <button onClick={e?.pick} title={A(e?.title)} style={{ display: "block", width: "100%", minHeight: "24px", padding: "4px 5px", border: "none", borderRadius: "6px", background: `${T(e?.bg)}`, color: `${T(e?.color)}`, font: "600 11px/1.35 Inter, sans-serif", textAlign: "left", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", cursor: "pointer", boxShadow: `${T(e?.ring)}` }}>{T(e?.title)}</button></React.Fragment>
                        ))}</div></React.Fragment>
                  ))}</div>{" "}
                <DayList title={calDayTitle} items={calDayItems} empty="Nothing added on this day.">
                  <button type="button" className="btn" onClick={calDayAdd} style={{ width: "100%", marginTop: "8px" }}>{"Add a date here"}</button></DayList>
                <p className="muted" style={{ marginTop: "12px", fontSize: "13px" }}>{"Class days repeat Monday to Thursday on their own. Add only what's different: breaks, events and deadlines."}</p></section>{" "}
              <div style={{ flex: "1 1 280px", minWidth: "0", display: "flex", flexDirection: "column", gap: "16px" }}>
                {editing ? (<>
                  <section className="card" style={{ padding: "20px" }} aria-label="Edit date">
                    <h2 style={{ fontSize: "18px", fontWeight: "600" }}>{T(editTitle)}</h2>{" "}
                    <label className="field" style={{ marginTop: "14px" }}>{"Title"}
                      <input className="input" value={T(ed?.title)} autoFocus onChange={edTitle} placeholder="e.g. Field trip to the aquarium" /></label>{" "}
                    <p className="field" style={{ marginTop: "12px" }}>{"Type"}</p>{" "}
                    <div role="radiogroup" aria-label="Type" style={{ display: "flex", gap: "6px", marginTop: "6px" }}>
                      {L(typeOpts).map((o, $index) => (
                        <React.Fragment key={$index}>
                          <button role="radio" tabIndex={B(o?.on) ? 0 : -1} aria-checked={A(o?.on)} onClick={o?.pick} style={{ flex: "1", minHeight: "40px", borderRadius: "10px", border: `1px solid ${T(o?.line)}`, background: `${T(o?.bg)}`, color: `${T(o?.color)}`, font: "600 13px Inter, sans-serif", cursor: "pointer" }}>{T(o?.label)}</button></React.Fragment>
                      ))}</div>{" "}
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginTop: "12px" }}>
                      <label className="field">{"Date"}
                        <input className="input" type="date" min={YEAR.first} max={YEAR.last} value={T(ed?.date)} onChange={edDate} /></label>{" "}
                      {edOff ? <label className="field">{"Last day (if longer)"}
                        <input className="input" type="date" min={ed.date || YEAR.first} max={YEAR.last} value={T(ed?.end)} onChange={edEnd} /></label>
                      : <label className="field">{"Time"}
                        <input className="input" value={T(ed?.time)} onChange={edTime} placeholder="e.g. 4:00 – 7:00 PM" /></label>}</div>{" "}
                    <label className="field" style={{ marginTop: "12px" }}>{"Details for parents (optional)"}
                      <textarea className="input" rows={3} value={T(ed?.about)} onChange={edAbout} style={{ padding: "12px 14px", resize: "vertical" }} /></label>{" "}
                    <button role="checkbox" aria-checked={A(notifyOn)} onClick={toggleNotify} style={{ display: "flex", alignItems: "center", gap: "10px", width: "100%", marginTop: "14px", padding: "10px 12px", borderRadius: "10px", border: "1px solid #e3e5eb", background: "#f7f8fa", font: "14px Inter, sans-serif", color: "#171a33", textAlign: "left", cursor: "pointer" }}>
                      <span style={{ width: "18px", height: "18px", flex: "none", borderRadius: "5px", background: `${T(notifyBox)}`, border: `${T(notifyBorder)}`, color: "#ffffff", fontSize: "12px", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{notifyTick ? <Icon d={ICONS.tick} size={12} strokeWidth={3} /> : null}</span>{"Tell families by email and app"}</button>{" "}
                    <div style={{ display: "flex", gap: "8px", marginTop: "16px" }}>
                      <button className="btn btn-primary" onClick={saveEd} style={{ flex: "1" }}>{"Save"}</button>
                      {canDelete ? (<>
                        <button className="btn" onClick={deleteEd} style={{ color: "#b3261e" }}>{"Delete"}</button></>) : null}
                      <button className="btn" onClick={cancelEd}>{"Cancel"}</button></div></section></>) : null}{" "}
                <section className="card" style={{ padding: "20px" }}>
                  <h2 style={{ fontSize: "18px", fontWeight: "600" }}>{"Coming up"}</h2>{" "}
                  {L(calUpcoming).map((u, $index) => (
                    <React.Fragment key={$index}>
                      <button onClick={u?.pick} style={{ display: "flex", alignItems: "center", gap: "10px", width: "100%", padding: "10px 0", border: "none", borderTop: "1px solid #eef0f3", background: "transparent", font: "14px Inter, sans-serif", color: "#171a33", textAlign: "left", cursor: "pointer" }}>
                        <span aria-hidden="true" style={{ width: "8px", height: "8px", flex: "none", borderRadius: "50%", background: `${T(u?.dot)}` }}></span>
                        <span style={{ flex: "1", minWidth: "0" }}>
                          <span style={{ display: "block", fontWeight: "500" }}>{T(u?.title)}</span>
                          <span className="muted" style={{ display: "block", fontSize: "12px" }}>{T(u?.when)}</span></span></button></React.Fragment>
                  ))}</section>{" "}
                <section className="card" style={{ padding: "20px" }}>
                  <h2 style={{ marginBottom: "14px", fontSize: "18px", fontWeight: "600" }}>{"Recent changes"}</h2>{" "}
                  {L(calLog).map((l, $index) => (
                    <React.Fragment key={$index}>
                      <p style={{ padding: "9px 0", borderTop: "1px solid #eef0f3", fontSize: "13px", lineHeight: "1.45" }}>
                        <span>{T(l?.what)}</span>
                        <br />
                        <span className="muted" style={{ fontSize: "12px" }}>{T(l?.who)}</span></p></React.Fragment>
                  ))}</section></div></div></>) : null}{" "}
          {v4 ? (<>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "16px" }}>
              <div>
                <h1 style={{ fontSize: "28px", fontWeight: "500", letterSpacing: "-0.015em" }}>{"Team and roles"}</h1>
                <p className="muted" style={{ marginTop: "6px", fontSize: "15px" }}>{"Each person sees only the parts of admin their role needs."}</p></div>
              <button className={inv ? "btn" : "btn btn-primary"} onClick={invite}>{T(inviteLabel)}</button></div>{" "}
            {inv ? <form onSubmit={sendInv} className="card" style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", gap: "12px", marginTop: "24px", padding: "20px" }}>
              <label className="field" style={{ flex: "1 1 180px" }}>{"Name"}
                <input className="input" required autoFocus value={inv.name} onChange={setInv("name")} placeholder="e.g. Sam O." /></label>
              <label className="field" style={{ flex: "1 1 220px" }}>{"Email"}
                <input className="input" type="email" required value={inv.email} onChange={setInv("email")} placeholder="sam@example.com" /></label>
              <label className="field" style={{ flex: "1 1 180px" }}>{"Role"}
                <select className="input" value={inv.role} onChange={setInv("role")}>{L(roleCards).map((c) => <option key={c.name}>{c.name}</option>)}</select></label>
              <button type="submit" className="btn btn-primary">{"Send invite"}</button></form> : null}{" "}
            <section className="card" style={{ marginTop: "24px", padding: "8px 28px" }}>
              {L(team).map((m, $index) => (
                <React.Fragment key={$index}>
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px", padding: "18px 0", borderTop: `${T(m?.line)}` }}>
                    <span aria-hidden="true" style={{ width: "40px", height: "40px", flex: "none", borderRadius: "50%", background: `${T(m?.color)}`, color: "#ffffff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "13px", fontWeight: "700" }}>{T(m?.ini)}</span>{" "}
                    <span style={{ flex: "1 1 180px" }}>
                      <span style={{ display: "block", fontSize: "15px", fontWeight: "600" }}>{T(m?.name)}</span>
                      <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{T(m?.seen)}</span></span>{" "}
                    <span style={{ flex: "0 0 170px" }}>
                      <span style={{ display: "inline-block", padding: "4px 10px", borderRadius: "999px", background: `${T(m?.badgeBg)}`, color: `${T(m?.badgeColor)}`, fontSize: "12px", fontWeight: "600" }}>{T(m?.role)}</span></span>{" "}
                    <span style={{ flex: "2 1 260px", display: "flex", flexWrap: "wrap", gap: "6px" }}>
                      {L(m?.access).map((x, $index) => (
                        <React.Fragment key={$index}>
                          <span style={{ padding: "4px 10px", borderRadius: "8px", background: "#f3f4f7", fontSize: "12px", color: "#374151" }}>{T(x)}</span></React.Fragment>
                      ))}</span></div></React.Fragment>
              ))}</section>{" "}
            <div className="two" style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "16px", marginTop: "24px" }}>
              {L(roleCards).map((c, $index) => (
                <React.Fragment key={$index}>
                  <section className="card" style={{ padding: "20px" }}>
                    <p style={{ fontSize: "15px", fontWeight: "600" }}>{T(c?.name)}</p>
                    <p className="muted" style={{ marginTop: "6px", fontSize: "13px", lineHeight: "1.5" }}>{T(c?.body)}</p></section></React.Fragment>
              ))}</div></>) : null}</main></div>
      </div>
    );
  }
}
