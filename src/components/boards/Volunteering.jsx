'use client';
// Volunteering. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';
import Sidebar from '@/components/shell/Sidebar';
import TopBar from './TopBar';

class Component extends DCLogic {
constructor(p) {
super(p);
this.state = { calMenu: null, calMonth: null, pickEv: null, term: 'spring', filter: 'all', ask: null, added: [], cal: {}, swapped: {}, took: false, showAll: false };
}
renderVals() {
const s = this.state;
const fall = [
{ id: 'f1', mon: 'SEP', day: '14', role: 'Campus Setup', when: 'Mon · 7:15 – 8:15 AM', who: 'Daniel', hrs: 1 },
{ id: 'f2', mon: 'OCT', day: '8', role: 'Front Desk', when: 'Thu · 11:45 AM – 3:45 PM', who: 'Rachel', hrs: 4 },
{ id: 'f3', mon: 'NOV', day: '4', role: 'Study Hall Monitor', when: 'Wed · 7:45 AM – 1:00 PM', who: 'Rachel', hrs: 5.25 },
{ id: 'f4', mon: 'DEC', day: '2', role: 'Hallway Monitor', when: 'Wed · 7:45 AM – 1:00 PM', who: 'Daniel', hrs: 5.25 },
{ id: 'f5', mon: 'DEC', day: '10', role: 'Lunch Monitor', when: 'Thu · 11:45 AM – 1:00 PM', who: 'Daniel', hrs: 1.25 },
{ id: 'f6', mon: 'DEC', day: '10', role: 'Campus Teardown', when: 'Thu · 2:30 – 4:00 PM', who: 'Daniel', hrs: 1.5 }
];
const spring = [
{ id: 's1', mon: 'JAN', day: '6', role: 'Lunch Monitor', when: 'Wed · 11:45 AM – 1:00 PM', who: 'Daniel', hrs: 1.25 },
{ id: 's2', mon: 'FEB', day: '4', role: 'Study Hall Monitor', when: 'Thu · 11:45 AM – 3:00 PM', who: 'Rachel', hrs: 3.25 },
{ id: 's3', mon: 'APR', day: '22', role: 'Campus Teardown', when: 'Thu · 2:30 – 4:00 PM', who: 'Daniel', hrs: 1.5 },
{ id: 's4', mon: 'APR', day: '29', role: 'Campus Teardown', when: 'Thu · 2:30 – 4:00 PM', who: 'Daniel', hrs: 1.5 }
];
const pool = [
{ id: 'o1', role: 'Front Desk', date: 'Tue, Mar 16', mon: 'MAR', day: '16', dow: 'Tue', time: '11:45 AM – 3:45 PM', hrs: 4, am: false },
{ id: 'o2', role: 'Study Hall Monitor', date: 'Thu, Mar 18', mon: 'MAR', day: '18', dow: 'Thu', time: '11:45 AM – 3:45 PM', hrs: 4, am: false },
{ id: 'o3', role: 'Campus Setup', date: 'Mon, Mar 22', mon: 'MAR', day: '22', dow: 'Mon', time: '7:15 – 8:15 AM', hrs: 1, am: true },
{ id: 'o4', role: 'Hallway Monitor', date: 'Mon, Mar 22', mon: 'MAR', day: '22', dow: 'Mon', time: '7:45 AM – 1:00 PM', hrs: 5.25, am: true },
{ id: 'o5', role: 'Study Hall Monitor', date: 'Wed, Mar 24', mon: 'MAR', day: '24', dow: 'Wed', time: '7:45 AM – 1:00 PM', hrs: 5.25, am: true },
{ id: 'o6', role: 'Lunch Monitor', date: 'Tue, Mar 30', mon: 'MAR', day: '30', dow: 'Tue', time: '11:45 AM – 1:00 PM', hrs: 1.25, am: false },
{ id: 'o7', role: 'Campus Teardown', date: 'Wed, Mar 31', mon: 'MAR', day: '31', dow: 'Wed', time: '2:30 – 4:00 PM', hrs: 1.5, am: false },
{ id: 'o8', role: 'Library Helper', date: 'Thu, Apr 1', mon: 'APR', day: '1', dow: 'Thu', time: '8:30 – 10:00 AM', hrs: 1.5, am: true },
{ id: 'o9', role: 'Front Desk', date: 'Mon, Apr 5', mon: 'APR', day: '5', dow: 'Mon', time: '7:45 – 11:45 AM', hrs: 4, am: true },
{ id: 'o10', role: 'Lunch Monitor', date: 'Thu, Apr 8', mon: 'APR', day: '8', dow: 'Thu', time: '11:45 AM – 1:00 PM', hrs: 1.25, am: false }
];
const MON = { JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5, JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11 };
const to24 = (t, mer) => { const m = /(\d+):(\d+)\s*(AM|PM)?/.exec(t); let h = +m[1]; const ap = m[3] || mer; if (ap === 'PM' && h !== 12) h += 12; if (ap === 'AM' && h === 12) h = 0; return String(h).padStart(2, '0') + m[2]; };
const span = (str) => { const parts = str.split('–').map(x => x.trim()); const endMer = (/(AM|PM)/.exec(parts[1]) || [])[1]; return [to24(parts[0], endMer), to24(parts[1], endMer)]; };
const isoOf = (mon, day) => { const m = MON[mon]; return (m >= 7 ? 2026 : 2027) + '-' + String(m + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0'); };
const calFor = (role, iso, timeStr) => {
const [a, b] = span(timeStr);
const d = iso.replace(/-/g, '');
const title = 'Volunteer shift: ' + role;
const note = 'Sign in at the coordinator desk to get credit.';
const google = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(title) + '&dates=' + d + 'T' + a + '00/' + d + 'T' + b + '00&ctz=America/Los_Angeles&details=' + encodeURIComponent(note) + '&location=' + encodeURIComponent('Co-op campus');
const ics = () => {
const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Co-op portal prototype//EN', 'BEGIN:VEVENT', 'UID:' + d + a + '-' + role.replace(/\W/g, '') + '@prototype', 'DTSTAMP:20261215T120000Z', 'DTSTART;TZID=America/Los_Angeles:' + d + 'T' + a + '00', 'DTEND;TZID=America/Los_Angeles:' + d + 'T' + b + '00', 'SUMMARY:' + title, 'LOCATION:Co-op campus', 'DESCRIPTION:' + note, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
try { const url = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); const el = document.createElement('a'); el.href = url; el.download = role.replace(/\W+/g, '-') + '-' + d + '.ics'; document.body.appendChild(el); el.click(); el.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000); } catch (e) {}
};
return { google, ics, start: a };
};
const fmt = (h) => (Math.round(h * 100) / 100).toString();
const isFall = s.term === 'fall';
let mine = isFall ? fall : spring.concat(s.added);
if (!isFall && s.took) mine = mine.concat([{ id: 'sw', mon: 'FEB', day: '10', role: 'Hallway Monitor', when: 'Wed · 7:45 AM – 1:00 PM', who: 'Daniel', hrs: 5.25 }]);
const sum = (who) => mine.filter(m => !who || m.who === who).reduce((a, m) => a + m.hrs, 0);
const total = sum();
const taken = s.added.map(a => a.src);
const match = (o) => s.filter === 'all' || (s.filter === 'mw' && (o.dow === 'Mon' || o.dow === 'Wed')) || (s.filter === 'tt' && (o.dow === 'Tue' || o.dow === 'Thu')) || (s.filter === 'short' && o.hrs < 2) || (s.filter === 'am' && o.am) || (s.filter === 'pm' && !o.am);
const list = pool.filter(o => !taken.includes(o.id) && match(o));
const shown = s.showAll ? list : list.slice(0, 5);
const add = (o, who) => this.setState({ ask: null, added: s.added.concat([{ id: 'a' + o.id, src: o.id, mon: o.mon, day: o.day, role: o.role, when: o.dow + ' · ' + o.time, who, hrs: o.hrs }]) });
const chips = [['all', 'All'], ['mw', 'Mon / Wed'], ['tt', 'Tue / Thu'], ['short', 'Under 2 hrs'], ['am', 'Mornings'], ['pm', 'Afternoons']];
const months = isFall ? [[2026, 8], [2026, 9], [2026, 10], [2026, 11]] : [[2027, 0], [2027, 1], [2027, 2], [2027, 3]];
const mi = s.calMonth == null ? 0 : Math.max(0, Math.min(3, s.calMonth));
const [cy, cm] = months[mi];
const evs = mine.map(m => ({ key: 'm' + m.id, iso: isoOf(m.mon, m.day), role: m.role, time: m.when.split('·')[1].trim(), mine: true, who: m.who })).concat(isFall ? [] : pool.filter(o => !taken.includes(o.id)).map(o => ({ key: 'o' + o.id, iso: isoOf(o.mon, o.day), role: o.role, time: o.time, mine: false, o })));
const first = new Date(cy, cm, 1), last = new Date(cy, cm + 1, 0).getDate();
const cells = [];
let lead = (first.getDay() + 6) % 7; if (lead > 4) lead = 0;
for (let k = 0; k < lead; k++) cells.push({ num: '', bg: 'transparent', numColor: '#555b6c', events: [] });
for (let dd = 1; dd <= last; dd++) {
const wd = new Date(cy, cm, dd).getDay(); if (wd === 0 || wd === 6) continue;
const iso = cy + '-' + String(cm + 1).padStart(2, '0') + '-' + String(dd).padStart(2, '0');
const list = evs.filter(e => e.iso === iso).sort((x, y) => (x.mine === y.mine ? 0 : x.mine ? -1 : 1));
cells.push({ num: String(dd), bg: '#ffffff', numColor: '#171a33', events: list.map(e => ({ label: (e.mine ? '' : 'Open · ') + e.role, title: e.role + ', ' + e.time, border: e.mine ? '1px solid #5266eb' : '1.5px dashed #c28a1f', bg: e.mine ? '#5266eb' : '#fff8ec', color: e.mine ? '#ffffff' : '#7a4f00', pick: () => this.setState({ pickEv: e.key, calMonth: mi }) })) });
}
const pe = evs.find(e => e.key === s.pickEv);
const MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
return {
monthLabel: MN[cm] + ' ' + cy, dow: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], cells,
prevMonth: () => this.setState({ calMonth: Math.max(0, mi - 1), pickEv: null }), nextMonth: () => this.setState({ calMonth: Math.min(3, mi + 1), pickEv: null }),
hasPicked: !!pe, closePick: () => this.setState({ pickEv: null }),
picked: pe ? { role: pe.role, time: pe.time, date: new Date(pe.iso + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }), status: pe.mine ? (isFall ? 'Completed by ' : 'You\'re signed up: ') + pe.who : 'Open', isOpen: !pe.mine, forA: () => pe.o && (add(pe.o, 'Daniel'), this.setState({ pickEv: 'ma' + pe.o.id })), forB: () => pe.o && (add(pe.o, 'Rachel'), this.setState({ pickEv: 'ma' + pe.o.id })) } : { role: '', time: '', date: '', status: '', isOpen: false },
terms: [['fall', 'Fall 2026'], ['spring', 'Spring 2027']].map(([k, label]) => ({ label, on: s.term === k ? 'true' : 'false', bg: s.term === k ? '#ffffff' : 'transparent', shadow: s.term === k ? '0 1px 2px rgba(23,26,51,0.08)' : 'none', pick: () => this.setState({ term: k, calMonth: null, pickEv: null }) })),
total: fmt(total), totalWord: isFall ? 'completed' : 'signed up',
donePct: isFall ? Math.min(100, total / 18 * 100) + '%' : '0%',
upPct: isFall ? '0%' : Math.min(100, total / 18 * 100) + '%',
parentAHrs: fmt(sum('Daniel')) + ' hrs', parentBHrs: fmt(sum('Rachel')) + ' hrs',
mine: mine.map(m => ({ ...m, canEdit: !isFall, done: isFall,
  ...(() => { const c = calFor(m.role, isoOf(m.mon, m.day), m.when.split('·')[1]); const open = s.calMenu === m.id; return { calLabel: s.cal[m.id] ? 'Added ✓' : 'Calendar', calOpen: open ? 'true' : 'false', calMenu: open, gcal: c.google, calToggle: () => this.setState({ calMenu: open ? null : m.id }), calDone: () => this.setState({ calMenu: null, cal: { ...s.cal, [m.id]: true } }), calIcs: () => { c.ics(); this.setState({ calMenu: null, cal: { ...s.cal, [m.id]: true } }); } }; })(),
  swapLabel: s.swapped[m.id] ? 'Offered' : 'Swap', swap: () => this.setState({ swapped: { ...s.swapped, [m.id]: !s.swapped[m.id] } }) })),
chips: chips.map(([k, label]) => ({ label, on: s.filter === k ? 'true' : 'false', bg: s.filter === k ? '#171a33' : '#ffffff', line: s.filter === k ? '#171a33' : '#d5d9e0', color: s.filter === k ? '#ffffff' : '#171a33', pick: () => this.setState({ filter: k, ask: null }) })),
open: shown.map(o => ({ role: o.role, when: o.date + ' · ' + o.time, len: fmt(o.hrs) + (o.hrs === 1 ? ' hr' : ' hrs'),
  asking: s.ask === o.id, idle: s.ask !== o.id,
  ask: () => this.setState({ ask: o.id }), cancel: () => this.setState({ ask: null }),
  forDaniel: () => add(o, 'Daniel'), forRachel: () => add(o, 'Rachel') })),
openCount: list.length + ' open this spring',
empty: list.length === 0, hasMore: !s.showAll && list.length > 5, more: () => this.setState({ showAll: true }),
swapOpen: !s.took, swapTaken: s.took, takeSwap: () => this.setState({ took: true, term: 'spring' })
};
}
}

export default class Volunteering extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { terms, total, totalWord, donePct, upPct, parentAHrs, parentBHrs, monthLabel, prevMonth, nextMonth, dow, cells, hasPicked, picked, closePick, mine, openCount, chips, open, empty, hasMore, more, swapOpen, takeSwap, swapTaken } = vals;
    return (
      <div className="b-Volunteering" style={{ display: 'contents' }}>
      <div style={{ minHeight: "2180px", background: "#f3f4f7" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "stretch", minHeight: "inherit" }}>
          <Sidebar active={"volunteering"} />{" "}
          <div style={{ flex: "999 1 640px", minWidth: "0" }}>
            <TopBar />{" "}
            <main style={{ maxWidth: "1040px", margin: "0 auto", padding: "40px 40px 64px" }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "24px" }}>
                <div>
                  <p className="eyebrow">{"Parent Participation Commitment"}</p>
                  <h1 style={{ marginTop: "8px", fontSize: "28px", fontWeight: "500", letterSpacing: "-0.015em" }}>{"Volunteering"}</h1></div>{" "}
                <div role="group" aria-label="Semester" style={{ display: "flex", padding: "4px", borderRadius: "14px", background: "#eceef2" }}>
                  {L(terms).map((tm, $index) => (
                    <React.Fragment key={$index}>
                      <button onClick={tm?.pick} aria-pressed={A(tm?.on)} style={{ minHeight: "40px", padding: "0 16px", border: "none", borderRadius: "10px", background: `${T(tm?.bg)}`, boxShadow: `${T(tm?.shadow)}`, font: "500 14px Inter, sans-serif", color: "#171a33", cursor: "pointer" }}>{T(tm?.label)}</button></React.Fragment>
                  ))}</div></div>{" "}
              <section aria-label="Hours" className="card" style={{ marginTop: "32px", display: "flex", flexWrap: "wrap", gap: "32px", alignItems: "center", padding: "32px" }}>
                <div style={{ flex: "2 1 420px" }}>
                  <p style={{ fontSize: "15px", color: "#374151" }}>
                    <span style={{ fontSize: "40px", fontWeight: "500", letterSpacing: "-0.02em", color: "#171a33" }}>{T(total)}</span>{" of 18 hours "}{T(totalWord)}</p>{" "}
                  <div role="img" aria-label="Hours completed and signed up" style={{ marginTop: "16px", height: "10px", borderRadius: "999px", background: "#eceef2", overflow: "hidden", display: "flex" }}>
                    <div style={{ width: `${T(donePct)}`, background: "#5266eb" }}></div>
                    <div style={{ width: `${T(upPct)}`, background: "#b9c1f6" }}></div></div>{" "}
                  <div style={{ display: "flex", gap: "20px", marginTop: "12px", fontSize: "13px", color: "#5b6472" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <span style={{ width: "10px", height: "10px", borderRadius: "3px", background: "#5266eb" }}></span>{"Completed"}</span>{" "}
                    <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <span style={{ width: "10px", height: "10px", borderRadius: "3px", background: "#b9c1f6" }}></span>{"Signed up"}</span>{" "}
                    <span>{"12 hrs per track · 18 for both"}</span></div></div>{" "}
                <div style={{ flex: "1 1 220px", display: "flex", gap: "32px" }}>
                  <div>
                    <p className="muted" style={{ fontSize: "13px" }}>{"Daniel"}</p>
                    <p style={{ marginTop: "4px", fontSize: "22px", fontWeight: "700" }}>{T(parentAHrs)}</p></div>{" "}
                  <div>
                    <p className="muted" style={{ fontSize: "13px" }}>{"Rachel"}</p>
                    <p style={{ marginTop: "4px", fontSize: "22px", fontWeight: "700" }}>{T(parentBHrs)}</p></div></div></section>{" "}
              <section aria-label="Shift calendar" className="card" style={{ marginTop: "24px" }}>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
                  <h2 style={{ fontSize: "20px", fontWeight: "600" }}>{T(monthLabel)}</h2>{" "}
                  <div style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "#4d5564" }}>
                      <span style={{ width: "12px", height: "12px", borderRadius: "4px", background: "#5266eb" }}></span>{"Your shifts"}</span>{" "}
                    <span style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "#4d5564" }}>
                      <span style={{ width: "12px", height: "12px", borderRadius: "4px", border: "1.5px dashed #c28a1f", boxSizing: "border-box" }}></span>{"Open shifts"}</span>{" "}
                    <span style={{ display: "flex", gap: "6px" }}>
                      <button className="btn" onClick={prevMonth} aria-label="Previous month" style={{ minHeight: "36px", width: "36px", padding: "0" }}>{"‹"}</button>
                      <button className="btn" onClick={nextMonth} aria-label="Next month" style={{ minHeight: "36px", width: "36px", padding: "0" }}>{"›"}</button></span></div></div>{" "}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: "6px", marginTop: "16px" }}>
                  {L(dow).map((w, $index) => (
                    <React.Fragment key={$index}>
                      <span style={{ padding: "0 4px 4px", fontSize: "12px", fontWeight: "600", color: "#555b6c" }}>{T(w)}</span></React.Fragment>
                  ))}{" "}
                  {L(cells).map((c, $index) => (
                    <React.Fragment key={$index}>
                      <div style={{ minHeight: "84px", padding: "6px", borderRadius: "10px", background: `${T(c?.bg)}`, border: "1px solid #eceef2", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "4px", minWidth: "0" }}>
                        <span style={{ fontSize: "12px", fontWeight: "600", color: `${T(c?.numColor)}` }}>{T(c?.num)}</span>{" "}
                        {L(c?.events).map((e, $index) => (
                          <React.Fragment key={$index}>
                            <button onClick={e?.pick} title={A(e?.title)} style={{ display: "block", width: "100%", padding: "3px 6px", borderRadius: "6px", border: `${T(e?.border)}`, background: `${T(e?.bg)}`, color: `${T(e?.color)}`, font: "600 11px/1.3 Inter, sans-serif", textAlign: "left", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", cursor: "pointer" }}>{T(e?.label)}</button></React.Fragment>
                        ))}</div></React.Fragment>
                  ))}</div>{" "}
                {hasPicked ? (<>
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px", marginTop: "14px", padding: "14px 16px", borderRadius: "12px", background: "#f3f4f7" }}>
                    <span style={{ flex: "1 1 260px", fontSize: "14px" }}>
                      <strong>{T(picked?.role)}</strong>{" · "}{T(picked?.date)}{" · "}{T(picked?.time)}
                      <span className="muted">{" · "}{T(picked?.status)}</span></span>{" "}
                    {picked?.isOpen ? (<>
                      <span style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                        <span className="muted" style={{ fontSize: "14px" }}>{"Sign up:"}</span>
                        <button className="btn btn-primary" onClick={picked?.forA} style={{ minHeight: "38px" }}>{"Daniel"}</button>
                        <button className="btn btn-primary" onClick={picked?.forB} style={{ minHeight: "38px" }}>{"Rachel"}</button></span></>) : null}{" "}
                    <button className="btn" onClick={closePick} aria-label="Close" style={{ minHeight: "38px" }}>{"✕"}</button></div></>) : null}</section>{" "}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "24px", alignItems: "flex-start", marginTop: "24px" }}>
                <div style={{ flex: "2 1 560px", minWidth: "0", display: "flex", flexDirection: "column", gap: "24px" }}>
                  <section aria-label="Your shifts" className="card">
                    <h2 style={{ fontSize: "20px", fontWeight: "600" }}>{"Your shifts"}</h2>{" "}
                    <div style={{ marginTop: "12px" }}>
                      {L(mine).map((s, $index) => (
                        <React.Fragment key={$index}>
                          <div className="row">
                            <div style={{ width: "56px", flex: "none", textAlign: "center", padding: "8px 0", borderRadius: "12px", background: "#f3f4f7" }}>
                              <p className="muted" style={{ fontSize: "11px", fontWeight: "600" }}>{T(s?.mon)}</p>
                              <p style={{ fontSize: "20px", fontWeight: "700" }}>{T(s?.day)}</p></div>{" "}
                            <div style={{ flex: "1 1 200px" }}>
                              <p style={{ fontSize: "16px", fontWeight: "600" }}>{T(s?.role)}</p>
                              <p className="muted" style={{ marginTop: "3px", fontSize: "14px" }}>{T(s?.when)}{" · "}{T(s?.who)}</p></div>{" "}
                            {s?.canEdit ? (<>
                              <span style={{ position: "relative", display: "inline-flex" }}>
                                <button className="btn" onClick={s?.calToggle} aria-haspopup="menu" aria-expanded={A(s?.calOpen)}>{T(s?.calLabel)}</button>{" "}
                                {s?.calMenu ? (<>
                                  <span role="menu" style={{ position: "absolute", zIndex: "30", top: "calc(100% + 6px)", left: "0", width: "220px", padding: "6px", borderRadius: "14px", background: "#ffffff", border: "1px solid #e3e5eb", boxShadow: "0 12px 32px rgba(23,26,51,0.14)", display: "flex", flexDirection: "column" }}>
                                    <span style={{ padding: "8px 10px 4px", fontSize: "12px", fontWeight: "600", color: "#555b6c" }}>{"Add to your calendar"}</span>{" "}
                                    <DcLink role="menuitem" href={R(s?.gcal)} target="_blank" rel="noopener" onClick={s?.calDone} style={{ display: "flex", alignItems: "center", minHeight: "40px", padding: "0 10px", borderRadius: "10px", color: "#171a33", textDecoration: "none", fontSize: "14px" }}>{"Google Calendar ↗"}</DcLink>{" "}
                                    <button role="menuitem" onClick={s?.calIcs} style={{ display: "flex", alignItems: "center", minHeight: "40px", padding: "0 10px", border: "none", borderRadius: "10px", background: "transparent", color: "#171a33", font: "14px Inter, sans-serif", textAlign: "left", cursor: "pointer" }}>{"Apple Calendar"}</button>{" "}
                                    <button role="menuitem" onClick={s?.calIcs} style={{ display: "flex", alignItems: "center", minHeight: "40px", padding: "0 10px", border: "none", borderRadius: "10px", background: "transparent", color: "#171a33", font: "14px Inter, sans-serif", textAlign: "left", cursor: "pointer" }}>{"Outlook"}</button></span></>) : null}</span>{" "}
                              <button className="btn" onClick={s?.swap}>{T(s?.swapLabel)}</button></>) : null}{" "}
                            {s?.done ? (<>
                              <span style={{ height: "28px", padding: "0 12px", display: "inline-flex", alignItems: "center", borderRadius: "999px", background: "#e7f6ec", fontSize: "13px", color: "#1d6b3a" }}>{"Completed"}</span></>) : null}</div></React.Fragment>
                      ))}</div></section>{" "}
                  <section aria-label="Open shifts" className="card">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: "8px" }}>
                      <h2 style={{ fontSize: "20px", fontWeight: "600" }}>{"Open shifts"}</h2>{" "}
                      <span className="muted" style={{ fontSize: "14px" }}>{T(openCount)}</span></div>{" "}
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", margin: "20px 0 8px" }}>
                      {L(chips).map((c, $index) => (
                        <React.Fragment key={$index}>
                          <button className="chip" onClick={c?.pick} aria-pressed={A(c?.on)} style={{ background: `${T(c?.bg)}`, borderColor: `${T(c?.line)}`, color: `${T(c?.color)}` }}>{T(c?.label)}</button></React.Fragment>
                      ))}</div>{" "}
                    {L(open).map((o, $index) => (
                      <React.Fragment key={$index}>
                        <div className="row">
                          <div style={{ flex: "1 1 260px" }}>
                            <p style={{ fontSize: "16px", fontWeight: "600" }}>{T(o?.role)}</p>
                            <p className="muted" style={{ marginTop: "3px", fontSize: "14px" }}>{T(o?.when)}</p></div>{" "}
                          <span style={{ height: "28px", padding: "0 12px", display: "inline-flex", alignItems: "center", borderRadius: "999px", background: "#f1f3f6", fontSize: "13px", color: "#374151" }}>{T(o?.len)}</span>{" "}
                          {o?.asking ? (<>
                            <span style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px" }}>
                              <span className="muted" style={{ fontSize: "14px" }}>{"Who's going?"}</span>
                              <button className="btn btn-primary" onClick={o?.forDaniel}>{"Daniel"}</button>
                              <button className="btn btn-primary" onClick={o?.forRachel}>{"Rachel"}</button>
                              <button className="btn" onClick={o?.cancel} aria-label="Cancel">{"✕"}</button></span></>) : null}{" "}
                          {o?.idle ? (<>
                            <button className="btn btn-primary" onClick={o?.ask}>{"Sign up"}</button></>) : null}</div></React.Fragment>
                    ))}{" "}
                    {empty ? (<>
                      <p className="muted" style={{ padding: "24px 0", fontSize: "15px" }}>{"No open shifts match. Try another filter."}</p></>) : null}{" "}
                    {hasMore ? (<>
                      <button className="btn" onClick={more} style={{ width: "100%", marginTop: "12px" }}>{"Show more"}</button></>) : null}</section></div>{" "}
                <div style={{ flex: "1 1 300px", minWidth: "0", display: "flex", flexDirection: "column", gap: "24px" }}>
                  <section aria-label="Swap board" className="card">
                    <h2 style={{ fontSize: "18px", fontWeight: "600" }}>{"Swap board"}</h2>{" "}
                    <p className="muted" style={{ marginTop: "8px", fontSize: "14px", lineHeight: "1.5" }}>{"Pick up a shift another parent can't make. Coordinators are notified for you."}</p>{" "}
                    <div style={{ marginTop: "16px", padding: "16px", borderRadius: "12px", background: "#f3f4f7" }}>
                      <p style={{ fontSize: "15px", fontWeight: "600" }}>{"Hallway Monitor · Wed, Feb 10"}</p>{" "}
                      <p className="muted" style={{ marginTop: "2px", fontSize: "13px" }}>{"7:45 AM – 1:00 PM · offered by Amanda R."}</p>{" "}
                      {swapOpen ? (<>
                        <button className="btn" onClick={takeSwap} style={{ marginTop: "12px", width: "100%" }}>{"Take this shift"}</button></>) : null}{" "}
                      {swapTaken ? (<>
                        <p style={{ marginTop: "12px", fontSize: "14px", color: "#1d6b3a" }}>{"Yours now. Amanda and the coordinators were notified."}</p></>) : null}</div></section>{" "}
                  <section aria-label="Reminders" className="card">
                    <h2 style={{ fontSize: "18px", fontWeight: "600" }}>{"Reminders"}</h2>{" "}
                    <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: "48px", marginTop: "8px", fontSize: "15px" }}>{"Email 3 days before"}
                      <input type="checkbox" defaultChecked={true} style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} /></label>{" "}
                    <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: "48px", borderTop: "1px solid #eef0f3", fontSize: "15px" }}>{"Text the day before"}
                      <input type="checkbox" defaultChecked={true} style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} /></label></section>{" "}
                  <section aria-label="Good to know" className="card" style={{ background: "#f7f7f9", borderColor: "#eceef2" }}>
                    <h2 style={{ fontSize: "18px", fontWeight: "600" }}>{"Good to know"}</h2>{" "}
                    <ul style={{ margin: "12px 0 0", paddingLeft: "18px", fontSize: "14px", lineHeight: "1.7", color: "#374151" }}>
                      <li>{"Sign in at the coordinator desk to get credit."}</li>{" "}
                      <li>{"15+ min late: make up one equal shift."}</li>{" "}
                      <li>{"Missed: make it up, plus one extra shift."}</li></ul>{" "}
                    <DcLink href={"/payments"} className="link" style={{ display: "inline-block", marginTop: "12px" }}>{"3 make-up fees on your account →"}</DcLink></section></div></div></main></div></div></div>
      </div>
    );
  }
}
