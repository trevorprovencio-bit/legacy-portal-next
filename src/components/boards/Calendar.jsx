'use client';
// Calendar. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';
import Sidebar from '@/components/shell/Sidebar';
import TopBar from './TopBar';

class Component extends DCLogic {
constructor(p) { super(p); this.state = { ym: [2026, 11], show: { class: true, off: true, event: true, deadline: true, shift: true }, pick: null, sub: false, add: false }; }
items() {
if (this._items) return this._items;
const D = (y, m, d) => new Date(Date.UTC(y, m - 1, d));
const iso = dt => dt.toISOString().slice(0, 10);
const range = (a, b) => { const out = []; for (let t = new Date(a); t <= b; t = new Date(t.getTime() + 864e5)) out.push(new Date(t)); return out; };
const OFF = [['2026-09-07', '2026-09-07', 'Labor Day'], ['2026-11-11', '2026-11-11', 'Veterans Day'], ['2026-11-23', '2026-11-27', 'Thanksgiving break'], ['2026-12-18', '2027-01-05', 'Winter break'], ['2027-01-18', '2027-01-18', 'MLK Day'], ['2027-02-15', '2027-02-15', "Presidents' Day"], ['2027-03-29', '2027-04-02', 'Spring break'], ['2027-05-31', '2027-05-31', 'Memorial Day']];
const P = s => { const [y, m, d] = s.split('-').map(Number); return D(y, m, d); };
const offDays = {};
OFF.forEach(([a, b, name]) => range(P(a), P(b)).forEach(dt => { offDays[iso(dt)] = name; }));
const L = [];
OFF.forEach(([a, b, name]) => range(P(a), P(b)).forEach(dt => { const w = dt.getUTCDay(); if (w > 0 && w < 6) L.push({ iso: iso(dt), cat: 'off', title: name, time: 'No classes', about: a === b ? 'Campus is closed. No classes or volunteer shifts.' : 'Campus is closed ' + this.fmtRange(P(a), P(b)) + '. No classes or volunteer shifts.' }); }));
const per = { Lucy: [3, 5, 4, 4], Owen: [1, 5, 1, 1] };
[[P('2026-09-08'), P('2026-12-17')], [P('2027-01-06'), P('2027-05-20')]].forEach(([a, b]) => range(a, b).forEach(dt => { const w = dt.getUTCDay(); if (w >= 1 && w <= 4 && !offDays[iso(dt)]) L.push({ iso: iso(dt), cat: 'class', title: 'Class day', time: '8:45 AM – 3:00 PM', start: '0845', end: '1500', about: 'Lucy has ' + per.Lucy[w - 1] + ' classes and Owen has ' + per.Owen[w - 1] + (per.Owen[w - 1] === 1 ? ' class' : ' classes') + '. Drop-off opens at 8:30 AM.', href: 'Schedule.dc.html', cta: 'See the schedule' }); }));
const E = [
['2026-09-04', 'event', 'Back-to-school picnic', '5:00 – 7:00 PM', 'Park lawn. Bring a blanket and a dish to share.', 'Events.dc.html', 'See events'],
['2026-09-08', 'event', 'First day of fall classes', 'All day', 'Drop-off opens at 8:30 AM. Pick up lanyards at the front desk.', 'Schedule.dc.html', 'See the schedule'],
['2026-10-29', 'event', 'Fall festival', '12:00 – 3:00 PM', 'Games, a costume parade and a bake sale on the patio.', 'Events.dc.html', 'See events'],
['2026-12-17', 'event', 'Winter showcase', '1:00 – 2:30 PM', 'Classes share songs, art and projects in the main hall. Last day before winter break.', 'Events.dc.html', 'See events'],
['2027-01-06', 'event', 'Spring classes begin', 'All day', 'First day of the spring semester. Check your schedule for room changes.', 'Schedule.dc.html', 'See the schedule'],
['2027-01-09', 'event', "Parent's Night Out", '4:00 – 7:00 PM', 'Drop the kids off for dinner, snacks and a movie. $25 per student.', 'Events.dc.html', 'RSVP'],
['2027-01-12', 'event', 'Campus tour for new families', '10:00 – 11:00 AM', 'Invite a family to tour classrooms and meet teachers.', 'Events.dc.html', 'See events'],
['2027-01-25', 'event', 'Martial arts belt check', '2:00 – 3:00 PM', 'Families are welcome to watch in the gym.', 'Events.dc.html', 'See events'],
['2027-02-11', 'event', 'Valentine craft day', '12:05 – 12:50 PM', 'Kids make cards during lunch. All supplies provided.', 'Events.dc.html', 'See events'],
['2027-03-11', 'event', 'Science fair', '1:00 – 3:00 PM', 'Projects from every science class, judged by parent volunteers.', 'Events.dc.html', 'See events'],
['2027-05-19', 'event', 'Field day', '9:00 AM – 12:00 PM', 'Relay races and water games on the field. Wear sneakers.', 'Events.dc.html', 'See events'],
['2027-05-20', 'event', 'Spring showcase and last day', '1:00 – 2:30 PM', 'End-of-year performances and a farewell for graduating students.', 'Events.dc.html', 'See events'],
['2026-12-18', 'deadline', 'Lunch orders close for January', '12:00 PM', 'Order January lunches by noon.', 'LunchOrder.dc.html', 'Order lunch'],
['2027-01-15', 'deadline', 'Spring registration closes', '11:59 PM', 'Renew your membership and choose spring classes.', 'Registration.dc.html', 'Register now'],
['2027-01-15', 'deadline', 'Spring tuition due', '11:59 PM', 'Pay spring class fees, or set up a payment plan.', 'Payments.dc.html', 'Pay now'],
['2027-02-19', 'deadline', 'PPC hours check-in', 'All day', 'Each family needs at least 6 spring hours signed up.', 'Volunteering.dc.html', 'Sign up for a shift'],
['2027-03-05', 'deadline', 'Yearbook orders due', '11:59 PM', 'Order a printed yearbook for $30.', 'Resources.dc.html', 'Open resources']
];
E.forEach(([d, cat, title, time, about, href, cta]) => L.push({ iso: d, cat, title, time, about, href, cta }));
const S = [['2026-09-14', 'Campus Setup', '7:15 – 8:15 AM', 'Daniel'], ['2026-10-08', 'Front Desk', '11:45 AM – 3:45 PM', 'Rachel'], ['2026-11-04', 'Study Hall Monitor', '7:45 AM – 1:00 PM', 'Rachel'], ['2026-12-02', 'Hallway Monitor', '7:45 AM – 1:00 PM', 'Daniel'], ['2026-12-10', 'Lunch Monitor', '11:45 AM – 1:00 PM', 'Daniel'], ['2026-12-10', 'Campus Teardown', '2:30 – 4:00 PM', 'Daniel'], ['2027-01-06', 'Lunch Monitor', '11:45 AM – 1:00 PM', 'Daniel'], ['2027-02-04', 'Study Hall Monitor', '11:45 AM – 3:00 PM', 'Rachel'], ['2027-04-22', 'Campus Teardown', '2:30 – 4:00 PM', 'Daniel'], ['2027-04-29', 'Campus Teardown', '2:30 – 4:00 PM', 'Daniel']];
S.forEach(([d, role, time, who]) => L.push({ iso: d, cat: 'shift', title: role + ' · ' + who, time, about: who + ' is signed up. Sign in at the coordinator desk to get credit.', href: 'Volunteering.dc.html', cta: 'See shifts' }));
const rank = { off: 0, deadline: 1, event: 2, shift: 3, class: 4 };
L.sort((a, b) => a.iso < b.iso ? -1 : a.iso > b.iso ? 1 : rank[a.cat] - rank[b.cat]);
L.forEach((x, i) => { x.id = i; });
this._items = L; return L;
}
fmtRange(a, b) { const f = d => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()] + ' ' + d.getUTCDate(); return f(a) + ' – ' + f(b); }
times(x) {
const m = /(\d+):(\d+)\s*(AM|PM)?\s*–\s*(\d+):(\d+)\s*(AM|PM)/.exec(x.time) || /(\d+):(\d+)\s*(AM|PM)/.exec(x.time);
if (!m) return null;
const to = (h, mm, ap) => { h = +h; if (ap === 'PM' && h !== 12) h += 12; if (ap === 'AM' && h === 12) h = 0; return String(h).padStart(2, '0') + mm; };
if (m.length > 4) return [to(m[1], m[2], m[3] || m[6]), to(m[4], m[5], m[6])];
const a = to(m[1], m[2], m[3]); return [a, a];
}
vevent(x) {
const d = x.iso.replace(/-/g, ''), t = this.times(x);
const next = new Date(Date.UTC(+x.iso.slice(0, 4), +x.iso.slice(5, 7) - 1, +x.iso.slice(8, 10) + 1)).toISOString().slice(0, 10).replace(/-/g, '');
return ['BEGIN:VEVENT', 'UID:' + d + '-' + x.id + '@coop-prototype', 'DTSTAMP:20261215T120000Z'].concat(t ? ['DTSTART;TZID=America/Los_Angeles:' + d + 'T' + t[0] + '00', 'DTEND;TZID=America/Los_Angeles:' + d + 'T' + t[1] + '00'] : ['DTSTART;VALUE=DATE:' + d, 'DTEND;VALUE=DATE:' + next]).concat(['SUMMARY:' + x.title, 'LOCATION:Co-op campus', 'DESCRIPTION:' + x.about, 'END:VEVENT']);
}
saveIcs(list, name) {
const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Co-op portal prototype//EN', 'X-WR-CALNAME:Co-op calendar 2026-27'].concat(...list.map(x => this.vevent(x))).concat(['END:VCALENDAR']).join('\r\n');
try { const url = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); const el = document.createElement('a'); el.href = url; el.download = name; document.body.appendChild(el); el.click(); el.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000); } catch (e) {}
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
const cells = [];
const total = Math.ceil((startDow + days) / 7) * 7;
for (let i = 0; i < total; i++) {
const dt = new Date(Date.UTC(y, m, 1 - startDow + i)), key = dt.toISOString().slice(0, 10), inMonth = dt.getUTCMonth() === m, wk = dt.getUTCDay() === 0 || dt.getUTCDay() === 6;
const evs = (byDay[key] || []);
const isOff = evs.some(e => e.cat === 'off');
const shown = evs.slice(0, 3);
cells.push({
num: dt.getUTCDate(), op: inMonth ? 1 : 0.45,
bg: isOff ? '#fbf6f5' : wk ? '#f7f8fa' : '#ffffff', line: key === TODAY ? '#5266eb' : '#eceef2',
numBg: key === TODAY ? '#5266eb' : 'transparent', numColor: key === TODAY ? '#ffffff' : '#374151',
events: shown.map(e => ({ label: e.cat === 'class' ? 'Classes' : e.cat === 'off' ? 'No school' : e.title, title: e.title + ' · ' + e.time, bg: C[e.cat][2], color: C[e.cat][3], weight: e.cat === 'class' ? 500 : 600, ring: s.pick === e.id ? 'inset 0 0 0 2px ' + C[e.cat][1] : 'none', pick: () => this.setState({ pick: e.id, add: false }) })).concat(evs.length > 3 ? [{ label: '+' + (evs.length - 3) + ' more', title: evs.slice(3).map(e => e.title).join(', '), bg: 'transparent', color: '#4d5564', weight: 500, ring: 'none', pick: () => this.setState({ pick: evs[3].id, add: false }) }] : [])
});
}
const p = s.pick !== null ? L[s.pick] : null;
const pd = p ? new Date(Date.UTC(+p.iso.slice(0, 4), +p.iso.slice(5, 7) - 1, +p.iso.slice(8, 10))) : null;
let pv = {};
if (p) {
const t = this.times(p), d = p.iso.replace(/-/g, '');
const nx = new Date(pd.getTime() + 864e5).toISOString().slice(0, 10).replace(/-/g, '');
pv = { title: p.title, about: p.about, catLabel: C[p.cat][0].replace(/s$/, '').replace('Clas', 'Class'), dot: C[p.cat][1], when: DW[pd.getUTCDay()] + ', ' + MN[pd.getUTCMonth()] + ' ' + pd.getUTCDate() + ', ' + pd.getUTCFullYear() + ' · ' + p.time, hasLink: !!p.href, href: p.href || '#', cta: p.cta || '',
gcal: 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(p.title) + '&dates=' + (t ? d + 'T' + t[0] + '00/' + d + 'T' + t[1] + '00' : d + '/' + nx) + '&ctz=America/Los_Angeles&details=' + encodeURIComponent(p.about) + '&location=' + encodeURIComponent('Co-op campus') };
pv.catLabel = { class: 'Class day', off: 'No school', event: 'Event', deadline: 'Deadline', shift: 'Your shift' }[p.cat];
}
const from = (y > 2026 || (y === 2026 && m > 11)) ? new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 10) : TODAY;
const seen = {};
const up = L.filter(x => x.iso >= from && x.cat !== 'class' && s.show[x.cat]).filter(x => { if (x.cat !== 'off') return true; if (seen[x.title]) return false; seen[x.title] = 1; return true; }).slice(0, 6);
const go = x => { const dt = new Date(Date.UTC(+x.iso.slice(0, 4), +x.iso.slice(5, 7) - 1, 1)); this.setState({ ym: [dt.getUTCFullYear(), dt.getUTCMonth()], pick: x.id, add: false }); };
const clampMove = (dir) => { let yy = y, mm = m + dir; if (mm < 0) { mm = 11; yy--; } if (mm > 11) { mm = 0; yy++; } if (yy * 12 + mm < 2026 * 12 + 7 || yy * 12 + mm > 2027 * 12 + 5) return; this.setState({ ym: [yy, mm], pick: null, add: false }); };
return {
monthLabel: MN[m] + ' ' + y,
dow: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
cells,
cats: Object.keys(C).map(k => ({ label: C[k][0], dot: C[k][1], on: s.show[k] ? 'true' : 'false', bg: s.show[k] ? '#ffffff' : 'transparent', line: s.show[k] ? '#d5d9e0' : '#e3e5eb', color: s.show[k] ? '#171a33' : '#8a909c', dotOp: s.show[k] ? 1 : 0.35, pick: () => this.setState({ show: { ...s.show, [k]: !s.show[k] } }) })),
prev: () => clampMove(-1), next: () => clampMove(1), today: () => this.setState({ ym: [2026, 11], pick: null, add: false }),
hasPicked: !!p, p: pv, closePick: () => this.setState({ pick: null, add: false }),
addOpen: s.add ? 'true' : 'false', addMenu: s.add, addLabel: s.add ? 'Close' : 'Add to calendar', addToggle: () => this.setState({ add: !s.add }), addDone: () => this.setState({ add: false }),
addIcs: () => { if (p) this.saveIcs([p], p.title.replace(/\W+/g, '-') + '.ics'); this.setState({ add: false }); },
subOpen: s.sub ? 'true' : 'false', subMenu: s.sub, subToggle: () => this.setState({ sub: !s.sub }), subClose: () => this.setState({ sub: false }),
subIcs: () => { this.saveIcs(L.filter(x => s.show[x.cat]), 'co-op-calendar-2026-27.ics'); this.setState({ sub: false }); },
upcoming: up.map(x => { const dt = new Date(Date.UTC(+x.iso.slice(0, 4), +x.iso.slice(5, 7) - 1, +x.iso.slice(8, 10))); return { mon: MS[dt.getUTCMonth()], day: dt.getUTCDate(), title: x.title, sub: { off: 'No school', event: 'Event', deadline: 'Deadline', shift: 'Your shift' }[x.cat] + ' · ' + x.time, dot: C[x.cat][1], pick: () => go(x) }; }),
glance: [['Fall semester', 'Sep 8 – Dec 17'], ['Thanksgiving break', 'Nov 23 – 27'], ['Winter break', 'Dec 18 – Jan 5'], ['Spring semester', 'Jan 6 – May 20'], ['Spring break', 'Mar 29 – Apr 2'], ['Class days', 'Monday – Thursday']].map(([label, when]) => ({ label, when }))
};
}
}

export default class Calendar extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { subToggle, subOpen, subMenu, subClose, subIcs, cats, monthLabel, today, prev, next, dow, cells, hasPicked, p, addToggle, addOpen, addLabel, addMenu, addDone, addIcs, closePick, upcoming, glance } = vals;
    return (
      <div className="b-Calendar" style={{ display: 'contents' }}>
      <div style={{ minHeight: "1640px", background: "#f3f4f7" }}>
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
                      <DcLink role="menuitem" className="mi" href={"https://calendar.google.com/calendar/r/settings/addbyurl"} target="_blank" rel="noopener" onClick={subClose}>{"Google Calendar ↗"}</DcLink>{" "}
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
                  <h2 style={{ fontSize: "22px", fontWeight: "600" }}>{T(monthLabel)}</h2>{" "}
                  <span style={{ display: "flex", gap: "6px" }}>
                    <button className="btn" onClick={today} style={{ minHeight: "36px", padding: "0 14px", fontSize: "13px" }}>{"Today"}</button>
                    <button className="btn" onClick={prev} aria-label="Previous month" style={{ minHeight: "36px", width: "36px", padding: "0" }}>{"‹"}</button>
                    <button className="btn" onClick={next} aria-label="Next month" style={{ minHeight: "36px", width: "36px", padding: "0" }}>{"›"}</button></span></div>{" "}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: "6px", marginTop: "16px" }}>
                  {L(dow).map((w, $index) => (
                    <React.Fragment key={$index}>
                      <span style={{ padding: "0 4px 4px", fontSize: "12px", fontWeight: "600", color: "#555b6c" }}>{T(w)}</span></React.Fragment>
                  ))}{" "}
                  {L(cells).map((c, $index) => (
                    <React.Fragment key={$index}>
                      <div style={{ minHeight: "104px", padding: "6px", borderRadius: "10px", background: `${T(c?.bg)}`, border: `1px solid ${T(c?.line)}`, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "4px", minWidth: "0", opacity: `${T(c?.op)}` }}>
                        <span style={{ alignSelf: "flex-start", minWidth: "22px", height: "22px", padding: "0 5px", boxSizing: "border-box", borderRadius: "999px", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: "600", background: `${T(c?.numBg)}`, color: `${T(c?.numColor)}` }}>{T(c?.num)}</span>{" "}
                        {L(c?.events).map((e, $index) => (
                          <React.Fragment key={$index}>
                            <button onClick={e?.pick} title={A(e?.title)} style={{ display: "block", width: "100%", padding: "3px 6px", borderRadius: "6px", border: "none", background: `${T(e?.bg)}`, color: `${T(e?.color)}`, font: `${T(e?.weight)} 11px/1.35 Inter, sans-serif`, textAlign: "left", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", cursor: "pointer", boxShadow: `${T(e?.ring)}` }}>{T(e?.label)}</button></React.Fragment>
                        ))}</div></React.Fragment>
                  ))}</div>{" "}
                {hasPicked ? (<>
                  <div aria-live="polite" style={{ display: "flex", flexWrap: "wrap", gap: "20px", alignItems: "flex-start", marginTop: "16px", padding: "20px", borderRadius: "12px", background: "#f6f7f9", borderLeft: `4px solid ${T(p?.dot)}` }}>
                    <div style={{ flex: "1 1 360px", minWidth: "0" }}>
                      <p style={{ fontSize: "12px", fontWeight: "600", color: `${T(p?.dot)}` }}>{T(p?.catLabel)}</p>{" "}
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
                            <DcLink role="menuitem" className="mi" href={R(p?.gcal)} target="_blank" rel="noopener" onClick={addDone}>{"Google Calendar ↗"}</DcLink>{" "}
                            <button role="menuitem" className="mi" onClick={addIcs}>{"Apple Calendar"}</button>{" "}
                            <button role="menuitem" className="mi" onClick={addIcs}>{"Outlook"}</button></span></>) : null}</span>{" "}
                      <button className="btn" onClick={closePick} aria-label="Close" style={{ minHeight: "40px", width: "40px", padding: "0" }}>{"✕"}</button></div></div></>) : null}</section>{" "}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "24px", alignItems: "flex-start", marginTop: "24px" }}>
                <section aria-label="Coming up" className="card" style={{ flex: "3 1 420px", padding: "20px 28px" }}>
                  <p className="eyebrow" style={{ marginBottom: "4px" }}>{"Coming up"}</p>{" "}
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
                <section aria-label="Key dates" className="card" style={{ flex: "2 1 280px", padding: "20px 28px" }}>
                  <p className="eyebrow" style={{ marginBottom: "4px" }}>{"2026–27 at a glance"}</p>{" "}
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
