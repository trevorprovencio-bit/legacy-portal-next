'use client';
// Calendar. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';
import withQuery from '@/components/WithQuery';
import { TERMS, coopDates, daysOf, daysOff, rangeText, shortDay, timesOf } from '@/lib/co-op-dates';
import { springSlots } from '@/lib/spring-catalog';
import { fallClasses, kidsOf } from '@/lib/timetable';
import { saveIcs } from '@/lib/files';
import { fallShifts, isoOf, myShifts } from '@/lib/shifts';
import Sidebar from '@/components/shell/Sidebar';
import TopBar from './TopBar';
import { Icon, ICONS } from '@/components/ui';
import { DayButton, DayList, shownDay } from '@/components/PhoneCalendar';

class Component extends DCLogic {
constructor(p) { super(p); const on = p.query.on; this.state = { ym: on ? [+on.slice(0, 4), +on.slice(5, 7) - 1] : [2026, 11], show: { class: true, off: true, event: true, deadline: true, shift: true }, pick: on ? undefined : null, day: on || null, sub: false, add: false }; }
// Everything on the calendar: the co-op's dates (edited in Admin), class days and the family's shifts.
items() {
const d = this.shared;
if (this._from === d) return this._items;
const list = [], off = daysOff(d), dayOfWeek = (day) => new Date(day + 'T00:00:00Z').getUTCDay();
coopDates(d).forEach(x => {
if (x.type !== 'off') { list.push({ id: x.id, iso: x.date, cat: x.type, title: x.title, time: x.time || 'All day', about: x.about || (x.type === 'event' ? 'Added by the co-op office.' : 'A deadline set by the co-op office.'), href: x.href, cta: x.cta }); return; }
const days = daysOf(x), about = x.about || (days.length > 1 ? 'Campus is closed ' + rangeText(x) + '. No classes or volunteer shifts.' : 'Campus is closed. No classes or volunteer shifts.');
days.forEach(day => { if (days.length === 1 || dayOfWeek(day) % 6) list.push({ id: x.id + day, iso: day, cat: 'off', group: x.id, title: x.title, time: 'No classes', about }); });
});
Object.entries(TERMS).forEach(([term, [from, to]]) => {
if (d.isNew && term === 'fall') return;
const kids = kidsOf(d).map(k => ({ name: k.name, slots: term === 'fall' ? fallClasses(k.name) : springSlots(d, k.name) })).filter(k => k.slots.length);
daysOf({ date: from, end: to }).forEach(day => {
const w = dayOfWeek(day); if (w < 1 || w > 4 || off[day]) return;
const has = kids.map(k => { const n = k.slots.filter(c => c.day === w - 1).length; return k.name + ' has ' + (n || 'no') + (n === 1 ? ' class' : ' classes'); });
list.push({ id: 'class' + day, iso: day, cat: 'class', title: 'Class day', time: '8:45 AM – 3:00 PM', about: (has.length ? has.join(' and ') + '. ' : 'Spring classes are picked in Registration. ') + 'Drop-off opens at 8:30 AM.', href: '/schedule' + (term === 'spring' ? '?term=spring' : ''), cta: 'See the schedule' });
});
});
fallShifts(d).concat(myShifts(d)).forEach(m => list.push({ id: 'shift' + m.id + m.who, iso: isoOf(m.mon, m.day), cat: 'shift', title: m.role + ' · ' + m.who, time: m.when.split(' · ')[1], about: m.who + ' is signed up. Sign in at the coordinator desk to get credit.', href: '/volunteering', cta: 'See shifts' }));
const rank = { off: 0, deadline: 1, event: 2, shift: 3, class: 4 };
list.sort((a, b) => a.iso.localeCompare(b.iso) || rank[a.cat] - rank[b.cat]);
this._from = d; this._items = list; return list;
}
saveIcs(list, name) {
saveIcs(list.map(x => { const t = timesOf(x.time) || []; return { uid: 'co-op-' + x.id.replace(/\W+/g, ''), title: x.title, date: x.iso, start: t[0], end: t[1], about: x.about }; }), name);
}
renderVals() {
const s = this.state, L = this.items();
const MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const DW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const C = { class: ['Class days', '#5266eb', '#eef0fd', '#3a47b8'], off: ['No school', '#d8473b', '#fdecea', '#a8322a'], event: ['Events', '#7c4dcc', '#f1eafb', '#5e34a8'], deadline: ['Deadlines', '#c28a1f', '#fdf3df', '#7a5310'], shift: ['Our shifts', '#0f8a6a', '#e3f5ec', '#0b6b52'] };
const TODAY = '2026-12-15';
const [y, m] = s.ym;
const vis = L.filter(x => s.show[x.cat]);
const byDay = {}; vis.forEach(x => { (byDay[x.iso] = byDay[x.iso] || []).push(x); });
const first = new Date(Date.UTC(y, m, 1)), startDow = first.getUTCDay(), days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
const p = (s.pick === undefined ? L.find(x => x.iso === this.props.query.on && x.cat !== 'class') : L.find(x => x.id === s.pick)) || null;
const cells = [];
const total = Math.ceil((startDow + days) / 7) * 7;
for (let i = 0; i < total; i++) {
const dt = new Date(Date.UTC(y, m, 1 - startDow + i)), key = dt.toISOString().slice(0, 10), inMonth = dt.getUTCMonth() === m, wk = dt.getUTCDay() === 0 || dt.getUTCDay() === 6;
const evs = (byDay[key] || []);
const isOff = evs.some(e => e.cat === 'off');
const shown = evs.slice(0, 3);
cells.push({
key, num: dt.getUTCDate(), today: key === TODAY, inMonth, dots: evs.map(e => C[e.cat][1]), dayLabel: DW[dt.getUTCDay()] + ', ' + MN[dt.getUTCMonth()] + ' ' + dt.getUTCDate() + ', ' + (evs.length ? evs.map(e => e.title).join(', ') : 'nothing on'), pickDay: () => this.setState({ day: key, pick: null, add: false }),
bg: !inMonth ? '#f7f8fa' : isOff ? '#fbf6f5' : wk ? '#f7f8fa' : '#ffffff', line: key === TODAY ? '#5266eb' : '#eceef2',
numBg: key === TODAY ? '#5266eb' : 'transparent', numColor: key === TODAY ? '#ffffff' : inMonth ? '#374151' : '#5f6474',
events: !inMonth ? [] : shown.map(e => ({ label: e.cat === 'class' ? 'Classes' : e.cat === 'off' ? 'No school' : e.title, title: e.title + ' · ' + e.time, bg: C[e.cat][2], color: C[e.cat][3], weight: e.cat === 'class' ? 500 : 600, ring: p && p.id === e.id ? 'inset 0 0 0 2px ' + C[e.cat][1] : 'none', pick: () => this.setState({ pick: e.id, add: false }) })).concat(inMonth && evs.length > 3 ? [{ label: '+' + (evs.length - 3) + ' more', title: evs.slice(3).map(e => e.title).join(', '), bg: 'transparent', color: '#4d5564', weight: 500, ring: 'none', pick: () => this.setState({ pick: evs[3].id, add: false }) }] : [])
});
}
const pd = p ? new Date(Date.UTC(+p.iso.slice(0, 4), +p.iso.slice(5, 7) - 1, +p.iso.slice(8, 10))) : null;
let pv = {};
if (p) {
const t = timesOf(p.time), d = p.iso.replace(/-/g, '');
const nx = new Date(pd.getTime() + 864e5).toISOString().slice(0, 10).replace(/-/g, '');
pv = { title: p.title, about: p.about, catLabel: C[p.cat][0].replace(/s$/, '').replace('Clas', 'Class'), dot: C[p.cat][1], ink: C[p.cat][3], when: DW[pd.getUTCDay()] + ', ' + MN[pd.getUTCMonth()] + ' ' + pd.getUTCDate() + ', ' + pd.getUTCFullYear() + ' · ' + p.time, hasLink: !!p.href, href: p.href || '#', cta: p.cta || '',
gcal: 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(p.title) + '&dates=' + (t ? d + 'T' + t[0] + '00/' + d + 'T' + t[1] + '00' : d + '/' + nx) + '&ctz=America/Los_Angeles&details=' + encodeURIComponent(p.about) + '&location=' + encodeURIComponent('Co-op campus') };
pv.catLabel = { class: 'Class day', off: 'No school', event: 'Event', deadline: 'Deadline', shift: 'Your shift' }[p.cat];
}
const from = (y > 2026 || (y === 2026 && m > 11)) ? new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 10) : TODAY;
const seen = {};
const up = L.filter(x => x.iso >= from && x.cat !== 'class' && s.show[x.cat]).filter(x => { if (x.cat !== 'off') return true; if (seen[x.group]) return false; seen[x.group] = 1; return true; }).slice(0, 6);
const go = x => { const dt = new Date(Date.UTC(+x.iso.slice(0, 4), +x.iso.slice(5, 7) - 1, 1)); this.setState({ ym: [dt.getUTCFullYear(), dt.getUTCMonth()], pick: x.id, day: x.iso, add: false }); };
const day = shownDay(s.day, y, m, TODAY, Object.keys(byDay)), dayDate = new Date(day + 'T00:00:00Z');
const clampMove = (dir) => { let yy = y, mm = m + dir; if (mm < 0) { mm = 11; yy--; } if (mm > 11) { mm = 0; yy++; } if (yy * 12 + mm < 2026 * 12 + 7 || yy * 12 + mm > 2027 * 12 + 5) return; this.setState({ ym: [yy, mm], pick: null, day: null, add: false }); };
return {
monthLabel: MN[m] + ' ' + y,
dow: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
cells, day, dayTitle: DW[dayDate.getUTCDay()] + ', ' + MN[dayDate.getUTCMonth()] + ' ' + dayDate.getUTCDate(),
dayItems: (byDay[day] || []).map(e => ({ label: e.title, sub: e.time, dot: C[e.cat][1], on: !!p && p.id === e.id, pick: () => this.setState({ pick: e.id, add: false }) })),
cats: Object.keys(C).map(k => ({ label: C[k][0], dot: C[k][1], on: s.show[k] ? 'true' : 'false', bg: s.show[k] ? '#ffffff' : 'transparent', line: s.show[k] ? '#d5d9e0' : '#e3e5eb', color: s.show[k] ? '#171a33' : '#5f6474', dotOp: s.show[k] ? 1 : 0.35, pick: () => this.setState({ show: { ...s.show, [k]: !s.show[k] } }) })),
prev: () => clampMove(-1), next: () => clampMove(1), today: () => this.setState({ ym: [2026, 11], pick: null, day: null, add: false }),
hasPicked: !!p, p: pv, closePick: () => this.setState({ pick: null, add: false }),
addOpen: s.add ? 'true' : 'false', addMenu: s.add, addLabel: s.add ? 'Close' : 'Add to calendar', addToggle: () => this.setState({ add: !s.add }), addDone: () => this.setState({ add: false }),
addIcs: () => { if (p) this.saveIcs([p], p.title.replace(/\W+/g, '-') + '.ics'); this.setState({ add: false }); },
subOpen: s.sub ? 'true' : 'false', subMenu: s.sub, subToggle: () => this.setState({ sub: !s.sub }), subClose: () => this.setState({ sub: false }),
subIcs: () => { this.saveIcs(L.filter(x => s.show[x.cat]), 'co-op-calendar-2026-27.ics'); this.setState({ sub: false }); },
upcoming: up.map(x => { const dt = new Date(Date.UTC(+x.iso.slice(0, 4), +x.iso.slice(5, 7) - 1, +x.iso.slice(8, 10))); return { mon: MS[dt.getUTCMonth()], day: dt.getUTCDate(), title: x.title, sub: { off: 'No school', event: 'Event', deadline: 'Deadline', shift: 'Your shift' }[x.cat] + ' · ' + x.time, dot: C[x.cat][1], pick: () => go(x) }; }),
glance: [['Fall semester', TERMS.fall[0], TERMS.fall], ['Spring semester', TERMS.spring[0], TERMS.spring]].map(([label, at, [a, b]]) => ({ label, at, when: shortDay(a) + ' – ' + shortDay(b) }))
.concat(coopDates(this.shared).filter(x => x.type === 'off' && x.end > x.date).map(x => ({ label: x.title, at: x.date, when: rangeText(x) }))).sort((a, b) => a.at.localeCompare(b.at)).concat({ label: 'Class days', when: 'Monday – Thursday' })
};
}
}

class Calendar extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { subToggle, subOpen, subMenu, subClose, subIcs, cats, monthLabel, today, prev, next, dow, cells, day, dayTitle, dayItems, hasPicked, p, addToggle, addOpen, addLabel, addMenu, addDone, addIcs, closePick, upcoming, glance } = vals;
    return (
      <div className="b-Calendar" style={{ display: 'contents' }}>
      <div style={{ minHeight: "100vh", background: "#f3f4f7" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "stretch", minHeight: "inherit" }}>
          <Sidebar active={"calendar"} />{" "}
          <div style={{ flex: "999 1 640px", minWidth: "0" }}>
            <TopBar />{" "}
            <main style={{ maxWidth: "1040px", margin: "0 auto", padding: "40px 40px 64px" }}>
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "20px" }}>
                <div>
                  <h1 style={{ fontSize: "28px", fontWeight: "500", letterSpacing: "-0.015em" }}>{"Calendar"}</h1>
                  <p className="muted" style={{ marginTop: "8px", fontSize: "16px" }}>{"Every co-op date in one place: class days, days off, events and deadlines."}</p></div>{" "}
                <span style={{ position: "relative", display: "inline-flex" }}>
                  <button className="btn btn-primary" onClick={subToggle} aria-haspopup="menu" aria-expanded={A(subOpen)}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M3 7a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM3 9h18M8 2v4M16 2v4" /></svg>{"Subscribe"}</button>{" "}
                  {subMenu ? (<>
                    <span role="menu" style={{ position: "absolute", zIndex: "30", top: "calc(100% + 6px)", right: "0", width: "280px", padding: "6px", borderRadius: "14px", background: "#ffffff", border: "1px solid #e3e5eb", boxShadow: "0 12px 32px rgba(23,26,51,0.14)", display: "flex", flexDirection: "column" }}>
                      <span style={{ padding: "10px 10px 6px", fontSize: "13px", lineHeight: "1.45", color: "#4d5564" }}>{"Add the co-op calendar to your phone. When dates change, it updates on its own."}</span>{" "}
                      <DcLink role="menuitem" className="mi" href={"https://calendar.google.com/calendar/r/settings/addbyurl"} target="_blank" rel="noopener" onClick={subClose}>{"Google Calendar"}</DcLink>{" "}
                      <button role="menuitem" className="mi" onClick={subIcs}>{"Apple Calendar"}</button>{" "}
                      <button role="menuitem" className="mi" onClick={subIcs}>{"Outlook"}</button>{" "}
                      <span style={{ height: "1px", margin: "4px 6px", background: "#eef0f3" }}></span>{" "}
                      <button role="menuitem" className="mi" onClick={subIcs}>{"Download .ics file"}</button></span></>) : null}</span></div>{" "}
              <div role="group" aria-label="Show on calendar" style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "28px" }}>
                {L(cats).map((c, $index) => (
                  <React.Fragment key={$index}>
                    <button onClick={c?.pick} aria-pressed={A(c?.on)} style={{ display: "inline-flex", alignItems: "center", gap: "8px", minHeight: "38px", padding: "0 14px", borderRadius: "999px", border: `1px solid ${T(c?.line)}`, background: `${T(c?.bg)}`, font: "500 13px Inter, sans-serif", color: `${T(c?.color)}`, cursor: "pointer" }}>
                      <span aria-hidden="true" style={{ width: "10px", height: "10px", borderRadius: "50%", background: `${T(c?.dot)}`, opacity: `${T(c?.dotOp)}` }}></span>{T(c?.label)}</button></React.Fragment>
                ))}</div>{" "}
              <section aria-label="Month" className="card" style={{ marginTop: "20px", padding: "24px" }}>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
                  <h2 style={{ fontSize: "18px", fontWeight: "600" }}>{T(monthLabel)}</h2>{" "}
                  <span style={{ display: "flex", gap: "6px" }}>
                    <button className="btn" onClick={today} style={{ minHeight: "36px", padding: "0 14px", fontSize: "13px" }}>{"Today"}</button>
                    <button className="btn" onClick={prev} aria-label="Previous month" style={{ minHeight: "36px", width: "36px", padding: "0" }}><Icon d={ICONS.left} size={18} /></button>
                    <button className="btn" onClick={next} aria-label="Next month" style={{ minHeight: "36px", width: "36px", padding: "0" }}><Icon d={ICONS.right} size={18} /></button></span></div>{" "}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: "6px", marginTop: "16px" }}>
                  {L(dow).map((w, $index) => (
                    <React.Fragment key={$index}>
                      <span style={{ padding: "0 4px 4px", fontSize: "12px", fontWeight: "600", color: "#555b6c" }}>{T(w)}</span></React.Fragment>
                  ))}{" "}
                  {L(cells).map((c, $index) => (
                    <React.Fragment key={$index}>
                      <div className="cal-cell" style={{ minHeight: "104px", padding: "6px", borderRadius: "10px", background: `${T(c?.bg)}`, border: `1px solid ${T(c?.line)}`, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "4px", minWidth: "0" }}>
                        <DayButton num={c.num} dots={c.dots} label={c.dayLabel} today={c.today} faded={!c.inMonth} picked={c.key === day} pick={c.pickDay} />
                        <span style={{ alignSelf: "flex-start", minWidth: "22px", height: "22px", padding: "0 5px", boxSizing: "border-box", borderRadius: "999px", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: "600", background: `${T(c?.numBg)}`, color: `${T(c?.numColor)}` }}>{T(c?.num)}</span>{" "}
                        {L(c?.events).map((e, $index) => (
                          <React.Fragment key={$index}>
                            <button onClick={e?.pick} title={A(e?.title)} style={{ display: "block", width: "100%", minHeight: "24px", padding: "4px 6px", borderRadius: "6px", border: "none", background: `${T(e?.bg)}`, color: `${T(e?.color)}`, font: `${T(e?.weight)} 11px/1.35 Inter, sans-serif`, textAlign: "left", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", cursor: "pointer", boxShadow: `${T(e?.ring)}` }}>{T(e?.label)}</button></React.Fragment>
                        ))}</div></React.Fragment>
                  ))}</div>{" "}
                <DayList title={dayTitle} items={dayItems} empty="Nothing on the calendar this day." />
                {hasPicked ? (<>
                  <div aria-live="polite" style={{ display: "flex", flexWrap: "wrap", gap: "20px", alignItems: "flex-start", marginTop: "16px", padding: "20px", borderRadius: "12px", background: "#f6f7f9" }}>
                    <div style={{ flex: "1 1 360px", minWidth: "0" }}>
                      <p style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", fontWeight: "600", color: `${T(p?.ink)}` }}>
                        <span aria-hidden="true" style={{ width: "10px", height: "10px", borderRadius: "50%", background: `${T(p?.dot)}` }}></span>{T(p?.catLabel)}</p>{" "}
                      <p style={{ marginTop: "4px", fontSize: "18px", fontWeight: "600" }}>{T(p?.title)}</p>{" "}
                      <p className="muted" style={{ marginTop: "4px", fontSize: "14px" }}>{T(p?.when)}</p>{" "}
                      <p style={{ marginTop: "10px", fontSize: "15px", lineHeight: "1.55", color: "#374151" }}>{T(p?.about)}</p></div>{" "}
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
                      {p?.hasLink ? (<>
                        <DcLink href={R(p?.href)} className="btn btn-primary" style={{ minHeight: "40px" }}>{T(p?.cta)}</DcLink></>) : null}{" "}
                      <span style={{ position: "relative", display: "inline-flex" }}>
                        <button className="btn" onClick={addToggle} aria-haspopup="menu" aria-expanded={A(addOpen)} style={{ minHeight: "40px" }}>{T(addLabel)}</button>{" "}
                        {addMenu ? (<>
                          <span role="menu" style={{ position: "absolute", zIndex: "30", bottom: "calc(100% + 6px)", right: "0", width: "210px", padding: "6px", borderRadius: "14px", background: "#ffffff", border: "1px solid #e3e5eb", boxShadow: "0 12px 32px rgba(23,26,51,0.14)", display: "flex", flexDirection: "column" }}>
                            <DcLink role="menuitem" className="mi" href={R(p?.gcal)} target="_blank" rel="noopener" onClick={addDone}>{"Google Calendar"}</DcLink>{" "}
                            <button role="menuitem" className="mi" onClick={addIcs}>{"Apple Calendar"}</button>{" "}
                            <button role="menuitem" className="mi" onClick={addIcs}>{"Outlook"}</button></span></>) : null}</span>{" "}
                      <button className="btn" onClick={closePick} aria-label="Close" style={{ minHeight: "40px", width: "40px", padding: "0" }}><Icon d={ICONS.close} size={18} /></button></div></div></>) : null}</section>{" "}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "24px", alignItems: "flex-start", marginTop: "24px" }}>
                <section aria-label="Coming up" className="card" style={{ flex: "3 1 420px", padding: "24px 28px 12px" }}>
                  <h2 style={{ fontSize: "18px" }}>{"Coming up"}</h2>{" "}
                  {L(upcoming).map((u, $index) => (
                    <React.Fragment key={$index}>
                      <button onClick={u?.pick} style={{ display: "flex", alignItems: "center", gap: "16px", width: "100%", minHeight: "64px", padding: "10px 0", border: "none", borderTop: "1px solid #eef0f3", background: "transparent", font: "inherit", color: "#171a33", textAlign: "left", cursor: "pointer" }}>
                        <span style={{ width: "52px", flex: "none", textAlign: "center", padding: "6px 0", borderRadius: "10px", background: "#f3f4f7" }}>
                          <span className="muted" style={{ display: "block", fontSize: "11px", fontWeight: "600" }}>{T(u?.mon)}</span>
                          <span style={{ display: "block", fontSize: "18px", fontWeight: "700" }}>{T(u?.day)}</span></span>{" "}
                        <span style={{ flex: "1", minWidth: "0" }}>
                          <span style={{ display: "block", fontSize: "15px", fontWeight: "600" }}>{T(u?.title)}</span>
                          <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{T(u?.sub)}</span></span>{" "}
                        <span aria-hidden="true" style={{ width: "10px", height: "10px", flex: "none", borderRadius: "50%", background: `${T(u?.dot)}` }}></span></button></React.Fragment>
                  ))}</section>{" "}
                <section aria-label="Key dates" className="card" style={{ flex: "2 1 280px", padding: "24px 28px 12px" }}>
                  <h2 style={{ fontSize: "18px" }}>{"2026–27 at a glance"}</h2>{" "}
                  {L(glance).map((g, $index) => (
                    <React.Fragment key={$index}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", minHeight: "48px", alignItems: "center", borderTop: "1px solid #eef0f3", fontSize: "14px" }}>
                        <span style={{ fontWeight: "500" }}>{T(g?.label)}</span>
                        <span className="muted" style={{ textAlign: "right" }}>{T(g?.when)}</span></div></React.Fragment>
                  ))}</section></div></main></div></div></div>
      </div>
    );
  }
}

export default withQuery(Calendar);
