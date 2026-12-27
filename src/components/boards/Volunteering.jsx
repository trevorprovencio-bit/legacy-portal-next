'use client';
// Volunteering. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import { dayText } from '@/lib/co-op-dates';
import withQuery from '@/components/WithQuery';
import Explain from '@/components/Explain';
import { pickedClasses } from '@/lib/spring-catalog';
import { DAYS, fallClasses, kidsOf } from '@/lib/timetable';
import DcLink from '@/components/DcLink';
import { SavedCheck } from '@/components/Saved';
import { bill } from '@/lib/family-bill';
import { calFor } from '@/lib/shift-calendar';
import { listNames, parentNames } from '@/lib/who';
import { GOAL, SWAP, clashWith, goalOf, hoursNote, hoursOf, fallShifts, isoOf, myShifts, openShifts, signUp, toggleOffer, undoSignUp, undoSwap } from '@/lib/shifts';
import Sidebar from '@/components/shell/Sidebar';
import TopBar from './TopBar';
import { Icon, ICONS, SegmentedToggle } from '@/components/ui';
import { DayButton, DayList, shownDay } from '@/components/PhoneCalendar';

class Component extends DCLogic {
constructor(p) {
super(p);
this.state = { calMenu: null, calMonth: null, pickEv: null, day: null, term: 'spring', filter: null, show: ['mine', 'swaps', 'calendar'].includes(p.query.show) ? p.query.show : 'find', ask: null, cal: {}, showAll: false, booked: null, clash: null };
}
renderVals() {
const s = this.state;
const d = this.shared, offered = d.offered || {}, pool = openShifts(d);
const fmt = (h) => (Math.round(h * 100) / 100).toString();
const isFall = s.term === 'fall';
const [parentA, parentB] = parentNames(d); // parentB is empty when one parent joined alone
const mine = isFall ? fallShifts(d) : myShifts(d);
const sum = (who) => mine.filter(m => !who || m.who === who).reduce((a, m) => a + m.hrs, 0);
const total = sum(), goal = isFall ? GOAL : goalOf(d);
// The days someone in the family already has class. Shifts on those days come first, because the family is on campus anyway.
const classDays = [...new Set(kidsOf(d).flatMap(k => fallClasses(k.name)).concat(pickedClasses(d)).map(c => c.day))].sort().map(i => DAYS[i].slice(0, 3));
const here = (o) => classDays.includes(o.dow) && parentNames(d).some(who => !clashWith(mine, o, who)), hasHere = classDays.length < 4 && pool.some(here);
const filter = s.filter ?? (hasHere ? 'here' : 'all'), show = isFall && s.show !== 'calendar' ? 'mine' : s.show;
const match = (o) => filter === 'all' || (filter === 'here' && here(o)) || (s.filter === 'mw' && (o.dow === 'Mon' || o.dow === 'Wed')) || (s.filter === 'tt' && (o.dow === 'Tue' || o.dow === 'Thu')) || (s.filter === 'short' && o.hrs < 2) || (s.filter === 'am' && o.am) || (s.filter === 'pm' && !o.am);
const list = pool.filter(match);
const shown = s.showAll ? list : list.slice(0, 5);
// A picked shift is on the family calendar right away. Say so, and turn the month below to it.
const add = (o, who) => { this.setState({ ask: null, clash: null, filter, booked: { at: Math.max(0, shown.findIndex(x => x.id === o.id)), undo: () => undo({ src: o.id, role: o.role, date: o.date }, Math.max(0, shown.findIndex(x => x.id === o.id))), text: o.role + ', ' + o.date + ', is on your calendar.', who, href: '/calendar?on=' + isoOf(o.mon, o.day) }, calMonth: ['JAN', 'FEB', 'MAR', 'APR'].indexOf(o.mon), day: isoOf(o.mon, o.day), pickEv: null }); this.share(x => signUp(x, o.id, who)); };
const undo = ({ src, role, date }, at = 0) => { this.setState({ pickEv: null, booked: { at, text: role + ', ' + date + ', is off your calendar.' } }); this.share(x => (src ? undoSignUp(x, src) : undoSwap(x))); };
// Ask before giving one parent two shifts at the same time. `at` is where the question shows: the list or the calendar.
const choose = (o, who, at) => { if (clashWith(mine, o, who)) { this.setState({ clash: { id: o.id, who, at } }); return false; } add(o, who); return true; };
const ck = s.clash && pool.find(o => o.id === s.clash.id), ckWith = ck && clashWith(mine, ck, s.clash.who);
const other = ck && (s.clash.who === parentA ? parentB : parentA);
const warn = ckWith ? { id: ck.id, at: s.clash.at, text: s.clash.who + ' already has ' + ckWith.role + ' that day, ' + ckWith.when.split(' · ')[1] + '.', other: clashWith(mine, ck, other) ? null : other, useOther: () => add(ck, other), anyway: () => add(ck, s.clash.who), who: s.clash.who, cancel: () => this.setState({ clash: null, ask: null }) } : null;
const note = isFall ? { done: true, text: 'All ' + GOAL + ' hours are done for fall.' } : hoursNote(hoursOf(mine), goal);
const chips = [...(hasHere ? [['here', 'Your class days']] : []), ['all', 'All days'], ['mw', 'Mon / Wed'], ['tt', 'Tue / Thu'], ['short', 'Under 2 hrs'], ['am', 'Mornings'], ['pm', 'Afternoons']];
const months = isFall ? [[2026, 8], [2026, 9], [2026, 10], [2026, 11]] : [[2027, 0], [2027, 1], [2027, 2], [2027, 3]];
const mi = s.calMonth == null ? (mine.length ? 0 : 2) : Math.max(0, Math.min(3, s.calMonth));
const [cy, cm] = months[mi];
const evs = mine.map(m => ({ key: 'm' + m.id, iso: isoOf(m.mon, m.day), role: m.role, time: (m.when.split('·')[1] || 'All day').trim(), mine: true, who: m.who })).concat(isFall ? [] : pool.map(o => ({ key: 'o' + o.id, iso: isoOf(o.mon, o.day), role: o.role, time: o.time, mine: false, o })));
const first = new Date(cy, cm, 1), last = new Date(cy, cm + 1, 0).getDate();
const MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const cells = [];
let lead = (first.getDay() + 6) % 7; if (lead > 4) lead = 0;
for (let k = 0; k < lead; k++) cells.push({ num: '', bg: 'transparent', numColor: '#555b6c', events: [] });
for (let dd = 1; dd <= last; dd++) {
const wd = new Date(cy, cm, dd).getDay(); if (wd === 0 || wd === 6) continue;
const iso = cy + '-' + String(cm + 1).padStart(2, '0') + '-' + String(dd).padStart(2, '0');
const list = evs.filter(e => e.iso === iso).sort((x, y) => (x.mine === y.mine ? 0 : x.mine ? -1 : 1));
cells.push({ key: iso, num: String(dd), dots: list.map(e => e.mine ? '#5266eb' : '#c28a1f'), dayLabel: MN[cm] + ' ' + dd + ', ' + (list.length ? list.map(e => (e.mine ? 'your shift: ' : 'open: ') + e.role).join(', ') : 'no shifts'), pickDay: () => this.setState({ day: iso, pickEv: null, calMonth: mi }), bg: '#ffffff', numColor: '#171a33', events: list.map(e => ({ label: (e.mine ? '' : 'Open · ') + e.role, title: e.role + ', ' + e.time, border: e.mine ? '1px solid #5266eb' : '1.5px dashed #c28a1f', bg: e.mine ? '#5266eb' : '#fff8ec', color: e.mine ? '#ffffff' : '#7a4f00', pick: () => this.setState({ pickEv: e.key, calMonth: mi }) })) });
}
const takeSwap = (who) => { this.share({ took: true, tookBy: who }); this.setState({ term: 'spring', askSwap: false }); };
const pe = evs.find(e => e.key === s.pickEv);
const day = shownDay(s.day, cy, cm, '', evs.map(e => e.iso));
return {
show, views: (isFall ? [['mine', 'Your shifts'], ['calendar', 'Calendar']] : [['find', 'Find a shift'], ['mine', 'Your shifts'], ['swaps', 'Swaps'], ['calendar', 'Calendar']]).map(([value, label]) => ({ value, label })), setShow: (show) => this.setState({ show, booked: null, ask: null, clash: null }),
hereNote: filter === 'here' ? 'These are on ' + listNames(classDays.map(x => DAYS.find(y => y.startsWith(x)) + 's')) + ', when your kids are already on campus.' : '', others: filter === 'here' ? pool.length - list.length : 0, showOthers: () => this.setState({ filter: 'all', showAll: false }),
monthLabel: MN[cm] + ' ' + cy, dow: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], cells, day, dayTitle: new Date(day + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }),
dayItems: evs.filter(e => e.iso === day).sort((x, y) => y.mine - x.mine).map(e => ({ label: e.role, sub: (e.mine ? e.who + ' · ' : 'Open · ') + e.time, dot: e.mine ? '#5266eb' : '#c28a1f', on: s.pickEv === e.key, pick: () => this.setState({ pickEv: e.key, calMonth: mi }) })),
prevMonth: () => this.setState({ calMonth: Math.max(0, mi - 1), day: null, pickEv: null }), nextMonth: () => this.setState({ calMonth: Math.min(3, mi + 1), day: null, pickEv: null }),
hasPicked: !!pe, closePick: () => this.setState({ pickEv: null }),
picked: pe ? { role: pe.role, time: pe.time, date: new Date(pe.iso + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }), status: pe.mine ? (isFall ? 'Completed by ' : 'You\'re signed up: ') + pe.who : 'Open', isOpen: !pe.mine, forA: () => pe.o && choose(pe.o, parentA, 'cal') && this.setState({ pickEv: 'ma' + pe.o.id }), forB: () => pe.o && choose(pe.o, parentB, 'cal') && this.setState({ pickEv: 'ma' + pe.o.id }) } : { role: '', time: '', date: '', status: '', isOpen: false },
terms: [['fall', 'Fall 2026'], ['spring', 'Spring 2027']].map(([k, label]) => ({ label, on: s.term === k ? 'true' : 'false', bg: s.term === k ? '#ffffff' : 'transparent', shadow: s.term === k ? '0 1px 2px rgba(23,26,51,0.08)' : 'none', pick: () => this.setState({ term: k, calMonth: null, day: null, pickEv: null }) })),
total: fmt(total), totalWord: isFall ? 'completed' : 'signed up',
donePct: isFall ? Math.min(100, total / GOAL * 100) + '%' : '0%',
upPct: isFall ? '0%' : (goal ? Math.min(100, total / goal * 100) : 100) + '%', goal,
parentA, parentB, isNew: !!d.isNew, parentAHrs: fmt(sum(parentA)) + ' hrs', parentBHrs: parentB ? fmt(sum(parentB)) + ' hrs' : '',
mine: mine.map(m => ({ ...m, clash: isFall ? null : clashWith(mine, { ...m, time: m.when.split(' · ')[1] }, m.who), undo: isFall || !(m.src || m.id === 'sw') ? null : () => undo({ src: m.src, role: m.role, date: m.when.split(' · ')[0] + ', ' + m.mon[0] + m.mon.slice(1).toLowerCase() + ' ' + m.day }), onCal: '/calendar?on=' + isoOf(m.mon, m.day), canEdit: !isFall, done: isFall,
  ...(() => { const c = calFor(m.role, isoOf(m.mon, m.day), m.when.split('·')[1]); const open = s.calMenu === m.id; return { calLabel: s.cal[m.id] ? 'Added' : 'Add to calendar', calOpen: open ? 'true' : 'false', calMenu: open, gcal: c.google, calToggle: () => this.setState({ calMenu: open ? null : m.id }), calDone: () => this.setState({ calMenu: null, cal: { ...s.cal, [m.id]: true } }), calIcs: () => { c.ics(); this.setState({ calMenu: null, cal: { ...s.cal, [m.id]: true } }); } }; })(),
  offered: !isFall && !!offered[m.id], swapLabel: offered[m.id] ? 'Take it back' : 'I can’t make it', swap: () => this.share(x => toggleOffer(x, m.id)) })),
chips: chips.map(([k, label]) => ({ label, on: filter === k ? 'true' : 'false', bg: filter === k ? '#171a33' : '#ffffff', line: filter === k ? '#171a33' : '#d5d9e0', color: filter === k ? '#ffffff' : '#171a33', pick: () => this.setState({ filter: k, ask: null, booked: null }) })),
open: shown.map(o => ({ role: o.role, when: o.date + ' · ' + o.time, len: fmt(o.hrs) + (o.hrs === 1 ? ' hr' : ' hrs'),
  warn: warn && warn.at === 'list' && warn.id === o.id ? warn : null, asking: s.ask === o.id && !(warn && warn.id === o.id && warn.at === 'list'), idle: s.ask !== o.id,
  ask: () => this.setState({ ask: o.id, clash: null }), cancel: () => this.setState({ ask: null }),
  forDaniel: () => choose(o, parentA, 'list'), forRachel: () => choose(o, parentB, 'list') })),
openCount: pool.length + ' open this spring',
empty: list.length === 0, hasMore: !s.showAll && list.length > 5, more: () => this.setState({ showAll: true }),
swapOpen: !d.took, swapTaken: !!d.took, askSwap: !!s.askSwap, swapNames: parentNames(d), takeSwap: () => { if (parentNames(d).length > 1) this.setState({ askSwap: true }); else takeSwap(parentNames(d)[0]); }, swapBy: takeSwap, notSwap: () => this.setState({ askSwap: false }), tookBy: d.tookBy,
myOffers: myShifts(d).filter(m => offered[m.id]).map(m => ({ title: m.role + ' · ' + m.mon[0] + m.mon.slice(1).toLowerCase() + ' ' + m.day, sub: m.when + ' · ' + m.who, back: () => this.share(x => toggleOffer(x, m.id)) })),
feeCount: bill(d).feeCount, booked: s.booked, note, calWarn: warn && warn.at === 'cal' && pe && pe.o && pe.o.id === warn.id ? warn : null
};
}
}

/** Shown in place of the sign-up buttons when a parent would be in two places at once. */
function Clash({ w }) {
  return (
    <div role="alert" style={{ flex: "1 1 100%", padding: "14px 16px", borderRadius: "12px", background: "#fff7e6", border: "1px solid #f6e3b8", color: "#6b4a00", fontSize: "15px" }}>
      <p><b style={{ fontWeight: "600" }}>{"These shifts overlap."}</b>{" "}{w.text}</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "12px" }}>
        {w.other ? <button autoFocus className="btn btn-primary" onClick={w.useOther}>{"Sign up " + w.other + " instead"}</button> : null}
        <button className="btn" onClick={w.anyway}>{"Sign up " + w.who + " anyway"}</button>
        <button className="btn" onClick={w.cancel}>{"Cancel"}</button></div></div>
  );
}

class Volunteering extends Component {
  // The button that was pressed is gone, so keyboard users continue from the confirmation.
  focusBooked = (el) => { if (el) { el.focus({ preventScroll: true }); el.scrollIntoView({ block: "nearest" }); } };
  render() {
    const vals = this.renderVals() || {};
    const { askSwap, swapNames, swapBy, notSwap, tookBy, terms, total, totalWord, donePct, upPct, parentA, parentB, isNew, parentAHrs, parentBHrs, monthLabel, prevMonth, nextMonth, dow, cells, day, dayTitle, dayItems, hasPicked, picked, closePick, mine, openCount, chips, open, empty, hasMore, more, swapOpen, takeSwap, swapTaken, myOffers, feeCount, booked, note, calWarn, goal, show, views, setShow, hereNote, others, showOthers } = vals;
    // Shown where the shift was, so it's in view wherever the parent tapped.
    const booking = booked ? <div role="status">
                      {booked ? <div key={booked.text} tabIndex={-1} ref={this.focusBooked} style={{ outline: "none", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "8px 16px", margin: "4px 0 12px", padding: "14px 16px", borderRadius: "12px", background: "#e7f6ec", color: "#14532d", fontSize: "15px" }}>
                        <span><b style={{ fontWeight: "600" }}>{booked.text}</b>{booked.who ? " " + booked.who + " is signed up." : null}</span>
                        {booked.href ? <span style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                          <DcLink href={booked.href} className="link">{"See it on the calendar"}</DcLink>
                          <button className="btn" onClick={booked.undo}>{"Undo"}</button></span> : null}</div> : null}</div> : null;
    return (
      <div className="b-Volunteering" style={{ display: 'contents' }}>
      <div style={{ minHeight: "100vh", background: "#f3f4f7" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "stretch", minHeight: "inherit" }}>
          <Sidebar active={"volunteering"} />{" "}
          <div style={{ flex: "999 1 640px", minWidth: "0" }}>
            <TopBar />{" "}
            <main style={{ maxWidth: "1040px", margin: "0 auto", padding: "40px 40px 64px" }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "24px" }}>
                <div>
                  <h1 style={{ fontSize: "28px", fontWeight: "500", letterSpacing: "-0.015em" }}>{"Volunteering"}</h1>
                  <p className="muted" style={{ marginTop: "8px", fontSize: "16px" }}>{"The hours your family helps out each semester, and the shifts that count toward them."}</p></div>{" "}
                {isNew ? null : <SegmentedToggle label="Semester" value={(L(terms).find((tm) => tm.on === "true") || {}).label} onChange={(v) => terms.find((tm) => tm.label === v).pick()} options={L(terms).map((tm) => ({ value: tm.label, label: tm.label }))} />}</div>{" "}
              <section aria-label="Hours" className="card vol-hours" style={{ marginTop: "32px", display: "flex", flexWrap: "wrap", gap: "32px", alignItems: "center", padding: "32px" }}>
                <div style={{ flex: "2 1 420px" }}>
                  <p style={{ fontSize: "15px", color: "#374151" }}>
                    <span style={{ fontSize: "40px", fontWeight: "500", letterSpacing: "-0.02em", color: "#171a33" }}>{T(total)}</span>{(goal ? " of " + goal : "") + " hours "}{T(totalWord)}</p>{" "}
                  <p style={{ display: "flex", alignItems: "flex-start", gap: "6px", marginTop: "4px", fontSize: "15px", fontWeight: note.done ? "600" : "400", color: note.done ? "#14532d" : "#4d5564" }}>{note.done ? <Icon d={ICONS.tick} size={18} strokeWidth={2.4} className="flex-none" /> : null}<span>{note.text}</span></p>{" "}
                  <div aria-hidden="true" style={{ marginTop: "16px", height: "10px", borderRadius: "999px", background: "#eceef2", overflow: "hidden", display: "flex" }}>
                    <div style={{ width: `${T(donePct)}`, background: "#5266eb" }}></div>
                    <div style={{ width: `${T(upPct)}`, background: "#b9c1f6" }}></div></div>{" "}
                  <div className="vol-legend" style={{ display: "flex", flexWrap: "wrap", gap: "6px 20px", marginTop: "12px", fontSize: "13px", color: "#4d5564" }}>
                    {donePct === "0%" ? null : <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <span style={{ width: "10px", height: "10px", borderRadius: "3px", background: "#5266eb" }}></span>{"Completed"}</span>}{" "}
                    {upPct === "0%" ? null : <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <span style={{ width: "10px", height: "10px", borderRadius: "3px", background: "#b9c1f6" }}></span>{"Signed up"}</span>}{" "}
                    <span>{"12 hours for one track (Mon/Wed or Tue/Thu), 18 for both"}</span></div></div>{" "}
                <div className="vol-parents" style={{ flex: "1 1 220px", display: "flex", gap: "32px" }}>
                  <div>
                    <p className="muted" style={{ fontSize: "13px" }}>{parentA}</p>
                    <p style={{ marginTop: "4px", fontSize: "22px", fontWeight: "700" }}>{T(parentAHrs)}</p></div>{" "}
                  <div>
                    <p className="muted" style={{ fontSize: "13px" }}>{parentB}</p>
                    <p style={{ marginTop: "4px", fontSize: "22px", fontWeight: "700" }}>{T(parentBHrs)}</p></div></div></section>{" "}
              <DcLink href="/sign-ups" className="card" style={{ marginTop: "16px", padding: "16px 32px", display: "flex", alignItems: "center", gap: "14px", color: "#171a33", textDecoration: "none" }}>
                <Icon d={ICONS.check} size={20} className="flex-none text-brand-ink" />
                <span style={{ flex: "1", minWidth: "0" }}><span style={{ display: "block", fontSize: "15px", fontWeight: "600" }}>{"Sign-up sheets and year-long jobs"}</span><span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "14px" }}>{"Bring something to an event, or take on a job for the year"}</span></span>
                <Icon d={ICONS.right} size={16} strokeWidth={2} className="flex-none text-ink-subtle" /></DcLink>{" "}
              <div className="views" style={{ marginTop: "28px" }}><SegmentedToggle label="Show" value={show} onChange={setShow} options={views} /></div>{" "}
              <div style={{ marginTop: "16px" }}>
                {show === "find" ? <section aria-label="Open shifts" className="card">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: "8px" }}>
                      <h2 style={{ fontSize: "18px", fontWeight: "600" }}>{"Open shifts"}</h2>{" "}
                      <span className="muted" style={{ fontSize: "14px" }}>{T(openCount)}</span></div>{" "}
                    <div className="chips-row" style={{ display: "flex", flexWrap: "wrap", gap: "8px", margin: "16px 0" }}>
                      {L(chips).map((c, $index) => (
                        <React.Fragment key={$index}>
                          <button className="chip" onClick={c?.pick} aria-pressed={A(c?.on)} style={{ background: `${T(c?.bg)}`, borderColor: `${T(c?.line)}`, color: `${T(c?.color)}` }}>{T(c?.label)}</button></React.Fragment>
                      ))}</div>{" "}
                    {hereNote ? <p className="muted" style={{ marginBottom: "8px", fontSize: "14px" }}>{hereNote}</p> : null}
                    {booking && !open.length ? booking : null}
                    {L(open).map((o, $index) => (
                      <React.Fragment key={$index}>
                        {booking && $index === Math.min(booked.at, open.length - 1) ? booking : null}
                        <div className={o?.idle ? "row open-shift" : "row"}>
                          <div style={{ flex: "1 1 260px" }}>
                            <p style={{ fontSize: "16px", fontWeight: "600" }}>{T(o?.role)}</p>
                            <p className="muted" style={{ marginTop: "3px", fontSize: "14px" }}>{T(o?.when)}</p></div>{" "}
                          <span style={{ height: "28px", padding: "0 12px", display: "inline-flex", alignItems: "center", borderRadius: "999px", background: "#f1f3f6", fontSize: "13px", color: "#374151" }}>{T(o?.len)}</span>{" "}
                          {o?.asking ? (<>
                            <span style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px" }}>
                              <span className="muted" style={{ fontSize: "14px" }}>{"Who's going?"}</span>
                              <button autoFocus className="btn btn-primary" onClick={o?.forDaniel}>{parentA}</button>
                              {parentB ? <button className="btn btn-primary" onClick={o?.forRachel}>{parentB}</button> : null}
                              <button className="btn" onClick={o?.cancel}>{"Cancel"}</button></span></>) : null}{" "}
                          {o?.warn ? <Clash w={o.warn} /> : null}{" "}
                          {o?.idle ? (<>
                            <button className="btn btn-primary" onClick={o?.ask}>{"Sign up"}</button></>) : null}</div></React.Fragment>
                    ))}{" "}
                    {empty ? (<>
                      <p className="muted" style={{ padding: "24px 0", fontSize: "15px" }}>{others ? "Nothing left on those days." : "No open shifts match. Try another filter."}</p></>) : null}{" "}
                    {hasMore ? (<>
                      <button className="btn" onClick={more} style={{ width: "100%", marginTop: "12px" }}>{"Show more"}</button></>) : null}
                    {others && !hasMore ? <button className="btn" onClick={showOthers} style={{ width: "100%", marginTop: "12px" }}>{"Show " + others + (others === 1 ? " shift" : " shifts") + " on other days"}</button> : null}</section> : null}
                {show !== "find" ? booking : null}
                {show === "mine" ? <div style={{ display: "flex", flexWrap: "wrap", gap: "24px", alignItems: "flex-start" }}>
                  <div style={{ flex: "2 1 560px", minWidth: "0" }}><section aria-label="Your shifts" className="card">
                    <h2 style={{ fontSize: "18px", fontWeight: "600" }}>{"Your shifts"}</h2>{" "}
                    <div style={{ marginTop: "12px" }}>
                      {mine.length ? null : <p className="muted" style={{ fontSize: "15px" }}>{"None yet. Pick your first one under Find a shift, and it goes on your calendar."}</p>}
                      {L(mine).map((s, $index) => (
                        <React.Fragment key={$index}>
                          <div className="row my-shift">
                            <div style={{ width: "56px", flex: "none", textAlign: "center", padding: "8px 0", borderRadius: "12px", background: "#f3f4f7" }}>
                              <p className="muted" style={{ fontSize: "12px", fontWeight: "600" }}>{T(s?.mon)}</p>
                              <p style={{ fontSize: "20px", fontWeight: "700" }}>{T(s?.day)}</p></div>{" "}
                            <div style={{ flex: "1 1 200px" }}>
                              <p style={{ fontSize: "16px", fontWeight: "600" }}>{T(s?.role)}</p>
                              <p className="muted" style={{ marginTop: "3px", fontSize: "14px" }}>{T(s?.when)}{" · "}{T(s?.who)}</p>
                              {s?.canEdit ? <DcLink href={s.onCal} className="link" aria-label={"Signed up, " + s.role + ", " + s.mon + " " + s.day + ", see it on the calendar"} style={{ display: "inline-flex", verticalAlign: "top", alignItems: "center", gap: "6px", minHeight: "28px", fontSize: "13px" }}><Icon d={ICONS.tick} size={14} strokeWidth={2.4} />{"Signed up"}</DcLink> : null}
                              {s?.undo ? <button type="button" onClick={s.undo} aria-label={"Undo sign-up, " + s.role + ", " + s.mon + " " + s.day} className="link" style={{ minHeight: "28px", marginLeft: "16px", padding: "0", verticalAlign: "top", border: "none", background: "transparent", font: "600 13px Inter, sans-serif", color: "#3f51d6", cursor: "pointer" }}>{"Undo sign-up"}</button> : null}
                              {s?.offered ? <p style={{ marginTop: "4px", fontSize: "14px", color: "#3a47b8" }}>{"Offered to other parents. It's yours until someone takes it."}</p> : null}
                              {s?.clash ? <p style={{ marginTop: "4px", fontSize: "13px", fontWeight: "600", color: "#8a5a00" }}>{"Overlaps " + s.clash.role + ", " + s.clash.when.split(" · ")[1]}</p> : null}</div>{" "}
                            {s?.canEdit ? (<>
                              <span style={{ position: "relative", display: "inline-flex" }}>
                                <button className="btn" onClick={s?.calToggle} data-pop="" aria-expanded={A(s?.calOpen)} aria-label={s.calLabel + ", " + s.role + ", " + s.mon + " " + s.day}>{T(s?.calLabel)}</button>{" "}
                                {s?.calMenu ? (<>
                                  <span role="group" aria-label="Calendar apps" style={{ position: "absolute", zIndex: "30", top: "calc(100% + 6px)", left: "0", width: "220px", padding: "6px", borderRadius: "14px", background: "#ffffff", border: "1px solid #e3e5eb", boxShadow: "0 12px 32px rgba(23,26,51,0.14)", display: "flex", flexDirection: "column" }}>
                                    <span style={{ padding: "8px 10px 4px", fontSize: "12px", fontWeight: "600", color: "#555b6c" }}>{"Also add it to"}</span>{" "}
                                    <DcLink href={R(s?.gcal)} target="_blank" rel="noopener" onClick={s?.calDone} style={{ display: "flex", alignItems: "center", minHeight: "40px", padding: "0 10px", borderRadius: "10px", color: "#171a33", textDecoration: "none", fontSize: "14px" }}>{"Google Calendar"}</DcLink>{" "}
                                    <button onClick={s?.calIcs} style={{ display: "flex", alignItems: "center", minHeight: "40px", padding: "0 10px", border: "none", borderRadius: "10px", background: "transparent", color: "#171a33", font: "14px Inter, sans-serif", textAlign: "left", cursor: "pointer" }}>{"Apple Calendar"}</button>{" "}
                                    <button onClick={s?.calIcs} style={{ display: "flex", alignItems: "center", minHeight: "40px", padding: "0 10px", border: "none", borderRadius: "10px", background: "transparent", color: "#171a33", font: "14px Inter, sans-serif", textAlign: "left", cursor: "pointer" }}>{"Outlook"}</button></span></>) : null}</span>{" "}
                              <button className="btn" onClick={s?.swap} aria-label={s.swapLabel + ", " + s.role + ", " + s.mon + " " + s.day}>{T(s?.swapLabel)}</button></>) : null}{" "}
                            {s?.done ? (<>
                              <span style={{ height: "28px", padding: "0 12px", display: "inline-flex", alignItems: "center", borderRadius: "999px", background: "#e7f6ec", fontSize: "13px", color: "#1d6b3a" }}>{"Completed"}</span></>) : null}</div></React.Fragment>
                      ))}</div></section></div>
                  <div style={{ flex: "1 1 280px", minWidth: "0" }}><section aria-label="Reminders" className="card">
                    <h2 style={{ fontSize: "18px", fontWeight: "600" }}>{"Reminders"}</h2>{" "}
                    <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: "48px", marginTop: "8px", fontSize: "15px" }}>{"Email 3 days before"}
                      <SavedCheck id="email3" defaultChecked style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} /></label>{" "}
                    <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: "48px", borderTop: "1px solid #eef0f3", fontSize: "15px" }}>{"Text the day before"}
                      <SavedCheck id="text1" defaultChecked style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} /></label>
                    <Explain ask="What if I'm late or miss a shift?" topic="missed-shift" className="mt-4"><p>{"Check in on the iPad at the coordinator desk to get credit. If you're 15 or more minutes late, you owe one more shift of the same length. If you miss a shift, you owe that one and one more. Each of those hours is charged at $22.50."}</p></Explain>
                    {feeCount ? <DcLink href={"/payments"} className="link" style={{ display: "inline-block", marginTop: "8px" }}>{feeCount}{feeCount === 1 ? " make-up fee on your account" : " make-up fees on your account"}</DcLink> : null}</section></div></div> : null}
                {show === "swaps" ? <div style={{ maxWidth: "640px" }}><section aria-label="Swap board" className="card">
                    <h2 style={{ fontSize: "18px", fontWeight: "600" }}>{"Swap board"}</h2>{" "}
                    <p className="muted" style={{ marginTop: "8px", fontSize: "14px", lineHeight: "1.5" }}>{"Pick up a shift another parent can't make. Coordinators are notified for you."}</p>{" "}
                    <div style={{ marginTop: "16px", padding: "16px", borderRadius: "12px", background: "#f3f4f7" }}>
                      <p style={{ fontSize: "15px", fontWeight: "600" }}>{SWAP.role + " · " + dayText(isoOf(SWAP.mon, SWAP.day))}</p>{" "}
                      <p className="muted" style={{ marginTop: "2px", fontSize: "13px" }}>{SWAP.when.split(" · ")[1] + " · offered by " + SWAP.by}</p>{" "}
                      {swapOpen && askSwap ? <div role="group" aria-label="Who's going?" style={{ marginTop: "12px" }}><p style={{ fontSize: "14px", fontWeight: "600" }}>{"Who's going?"}</p><div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "8px" }}>{swapNames.map((n, i) => <button key={n} autoFocus={!i} className="btn" onClick={() => swapBy(n)}>{n}</button>)}<button className="btn" onClick={notSwap} style={{ borderColor: "transparent", background: "transparent" }}>{"Cancel"}</button></div></div> : null}{swapOpen && !askSwap ? (<>
                        <button className="btn" onClick={takeSwap} style={{ marginTop: "12px", width: "100%" }}>{"Take this shift"}</button></>) : null}{" "}
                      {swapTaken ? (<>
                        <p style={{ marginTop: "12px", fontSize: "14px", color: "#1d6b3a" }}>{(tookBy ? tookBy + " is signed up, and it's" : "Yours now, and") + " on your calendar. " + SWAP.by.split(" ")[0] + " and the coordinators were notified."}</p>
                        <DcLink href={"/calendar?on=" + isoOf(SWAP.mon, SWAP.day)} className="link" style={{ display: "inline-block", marginTop: "8px" }}>{"See it on the calendar"}</DcLink></>) : null}</div>{" "}
                    {L(myOffers).map((o, i) => (
                      <div key={i} style={{ marginTop: "12px", padding: "16px", borderRadius: "12px", border: "1px solid #c9cff5", background: "#f5f6fe" }}>
                        <p style={{ fontSize: "15px", fontWeight: "600" }}>{o.title}</p>{" "}
                        <p className="muted" style={{ marginTop: "2px", fontSize: "13px" }}>{o.sub}</p>{" "}
                        <p style={{ marginTop: "8px", fontSize: "13px" }}>{"Offered by you. It stays yours until another parent takes it."}</p>{" "}
                        <button className="btn" onClick={o.back} style={{ marginTop: "12px", width: "100%" }}>{"Take it back"}</button></div>
                    ))}</section></div> : null}
                {show === "calendar" ? <section aria-label="Shift calendar" className="card">
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
                  <h2 style={{ fontSize: "18px", fontWeight: "600" }}>{T(monthLabel)}</h2>{" "}
                  <div style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "#4d5564" }}>
                      <span style={{ width: "12px", height: "12px", borderRadius: "4px", background: "#5266eb" }}></span>{"Your shifts"}</span>{" "}
                    <span style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "#4d5564" }}>
                      <span style={{ width: "12px", height: "12px", borderRadius: "4px", border: "1.5px dashed #c28a1f", boxSizing: "border-box" }}></span>{"Open shifts"}</span>{" "}
                    <span style={{ display: "flex", gap: "6px" }}>
                      <button className="btn" onClick={prevMonth} aria-label="Previous month" style={{ minHeight: "36px", width: "36px", padding: "0" }}><Icon d={ICONS.left} size={18} /></button>
                      <button className="btn" onClick={nextMonth} aria-label="Next month" style={{ minHeight: "36px", width: "36px", padding: "0" }}><Icon d={ICONS.right} size={18} /></button></span></div></div>{" "}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: "6px", marginTop: "16px" }}>
                  {L(dow).map((w, $index) => (
                    <React.Fragment key={$index}>
                      <span style={{ padding: "0 4px 4px", fontSize: "12px", fontWeight: "600", color: "#555b6c" }}>{T(w)}</span></React.Fragment>
                  ))}{" "}
                  {L(cells).map((c, $index) => (
                    <React.Fragment key={$index}>
                      <div className="cal-cell" style={{ minHeight: "84px", padding: "6px", borderRadius: "10px", background: `${T(c?.bg)}`, border: "1px solid #eceef2", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "4px", minWidth: "0" }}>
                        {c.key ? <DayButton num={c.num} dots={c.dots} label={c.dayLabel} picked={c.key === day} pick={c.pickDay} /> : null}
                        <span style={{ fontSize: "12px", fontWeight: "600", color: `${T(c?.numColor)}` }}>{T(c?.num)}</span>{" "}
                        {L(c?.events).map((e, $index) => (
                          <React.Fragment key={$index}>
                            <button onClick={e?.pick} title={A(e?.title)} style={{ display: "block", width: "100%", minHeight: "24px", padding: "4px 6px", borderRadius: "6px", border: `${T(e?.border)}`, background: `${T(e?.bg)}`, color: `${T(e?.color)}`, font: "600 12px/1.3 Inter, sans-serif", textAlign: "left", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", cursor: "pointer" }}>{T(e?.label)}</button></React.Fragment>
                        ))}</div></React.Fragment>
                  ))}</div>{" "}
                <DayList title={dayTitle} items={dayItems} empty="No shifts this day." />
                {hasPicked ? (<>
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px", marginTop: "14px", padding: "14px 16px", borderRadius: "12px", background: "#f3f4f7" }}>
                    <span style={{ flex: "1 1 260px", fontSize: "14px" }}>
                      <strong>{T(picked?.role)}</strong>{" · "}{T(picked?.date)}{" · "}{T(picked?.time)}
                      <span className="muted">{" · "}{T(picked?.status)}</span></span>{" "}
                    {calWarn ? <Clash w={calWarn} /> : null}{" "}
                    {picked?.isOpen && !calWarn ? (<>
                      <span style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                        <span className="muted" style={{ fontSize: "14px" }}>{"Sign up:"}</span>
                        <button className="btn btn-primary" onClick={picked?.forA} style={{ minHeight: "38px" }}>{parentA}</button>
                        {parentB ? <button className="btn btn-primary" onClick={picked?.forB} style={{ minHeight: "38px" }}>{parentB}</button> : null}</span></>) : null}{" "}
                    <button className="btn" onClick={closePick} aria-label="Close" style={{ minHeight: "38px" }}><Icon d={ICONS.close} size={18} /></button></div></>) : null}</section> : null}</div></main></div></div></div>
      </div>
    );
  }
}
export default withQuery(Volunteering);
