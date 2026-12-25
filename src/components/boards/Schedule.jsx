'use client';
// Schedule. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';
import { saveIcs } from '@/lib/files';
import { OFFICE, classPath } from '@/lib/routes';
import { regOf, springSlots } from '@/lib/spring-catalog';
import { CLASS_DATA } from '@/lib/class-data';
import { TERMS, TODAY, daysOf, daysOff } from '@/lib/co-op-dates';
import { heldBack } from '@/lib/approval';
import { DAYS, LUNCH, PERIODS, fallClasses, kidOf } from '@/lib/timetable';
import KidSwitch from '@/components/KidSwitch';
import { isoOf, myShifts } from '@/lib/shifts';
import withQuery from '@/components/WithQuery';
import Sidebar from '@/components/shell/Sidebar';
import TopBar from './TopBar';
import { SegmentedToggle } from '@/components/ui';

class Component extends DCLogic {
constructor(p) { super(p); this.state = { term: p.query.term === 'spring' ? 1 : null, cal: false, day: null }; }
renderVals() {
const isNew = !!this.shared.isNew, s = { ...this.state, term: this.state.term ?? (isNew ? 1 : 0) }; // a new family has no fall classes
const kid = kidOf(this.shared), spring = s.term === 1;
const slots = spring ? springSlots(this.shared, kid.name) : fallClasses(kid.name);
const cell = (period, day) => { const c = slots.find(x => x.day === day && x.periods.includes(period)); return { free: !c, isClass: !!c, isLunch: false, bg: !spring && day === 1 ? '#f5f6fe' : 'transparent', ...(c ? { name: c.name, href: isNew ? '/classes' : CLASS_DATA[c.name] ? classPath(c.name) : null, meta: [c.teacher, c.room].filter(Boolean).join(' · ') } : {}) }; };
const row = ([n, from, to]) => ({ period: 'Period ' + n, time: from + ' – ' + to, cells: [0, 1, 2, 3].map(day => cell(n, day)) });
const rows = PERIODS.map(row);
rows.splice(3, 0, { period: 'Lunch', time: LUNCH.join(' – '), cells: [0, 1, 2, 3].map(day => ({ free: false, isClass: false, isLunch: true, bg: !spring && day === 1 ? '#f5f6fe' : 'transparent' })) });
const at = (t) => { const [h, m] = t.split(':'); return String(+h < 7 ? +h + 12 : +h).padStart(2, '0') + m; };
// One repeating entry per class, from its first day to the last week, leaving out days off.
const addCal = () => {
const [from, to] = spring ? TERMS.spring : TERMS.fall, off = daysOff(this.shared), days = daysOf({ date: from, end: to });
saveIcs(slots.map(c => {
const mine = days.filter(day => new Date(day + 'T00:00:00Z').getUTCDay() === c.day + 1), first = mine.find(day => !off[day]);
const start = PERIODS.find(([n]) => n === c.periods[0])[1], end = PERIODS.find(([n]) => n === c.periods[c.periods.length - 1])[2];
return { uid: 'class-' + kid.name.toLowerCase() + (spring ? '-s' : '-f') + c.day + at(start), title: c.name, about: [kid.name, c.teacher, c.room].filter(Boolean).join(' · '), date: first, start: at(start), end: at(end), rrule: 'FREQ=WEEKLY;UNTIL=' + to.replace(/-/g, '') + 'T235959Z', exdates: mine.filter(day => day > first && off[day]) };
}), kid.name.toLowerCase() + '-' + (spring ? 'spring-2027' : 'fall-2026') + '.ics');
this.setState({ cal: true });
};
const nextShift = myShifts(this.shared).find(m => isoOf(m.mon, m.day) > TODAY);
const day = s.day ?? (spring ? 0 : 1);
return { rows, day, dayTabs: DAYS.map((name, i) => ({ name, on: i === day, pick: () => this.setState({ day: i }) })), kid: kid.name, hasGrid: slots.length > 0, eyebrow: spring ? 'Spring 2027 · Jan 6 – May 20' : 'Fall 2026 · Sep 8 – Dec 17', today: !spring,
shiftNote: !nextShift ? 'No volunteer shifts this week' : 'No volunteer shifts this week · next is ' + nextShift.role + ', ' + nextShift.when.slice(0, 3) + ' ' + nextShift.mon[0] + nextShift.mon.slice(1).toLowerCase() + ' ' + nextShift.day,
terms: ['Fall 2026', 'Spring 2027'].map((label, i) => ({ label, on: s.term === i ? 'true' : 'false', bg: s.term === i ? '#ffffff' : 'transparent', shadow: s.term === i ? '0 1px 2px rgba(23,26,51,0.08)' : 'none', pick: () => this.setState({ term: i, cal: false, day: null }) })),
isNew, held: heldBack(this.shared), left: spring && regOf(this.shared).done, noClasses: !slots.length, isSpring: spring,
calLabel: s.cal ? 'Calendar file saved' : 'Add to my calendar', addCal,
print: () => window.print()
};
}
}

class Schedule extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { isNew, held, left, terms, print, addCal, calLabel, isSpring, noClasses, kid, hasGrid, eyebrow, today, shiftNote, rows, day, dayTabs } = vals;
    return (
      <div className="b-Schedule" style={{ display: 'contents' }}>
      <div style={{ minHeight: "100vh", background: "#f3f4f7" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "stretch", minHeight: "inherit" }}>
          <Sidebar active={"schedule"} />{" "}
          <div style={{ flex: "999 1 640px", minWidth: "0" }}>
            <TopBar />{" "}
            <main style={{ maxWidth: "1040px", margin: "0 auto", padding: "40px 40px 64px" }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "24px" }}>
                <div>
                  <h1 style={{ fontSize: "28px", fontWeight: "500", letterSpacing: "-0.015em" }}>{kid + "'s week"}</h1>
                  <p className="muted" style={{ marginTop: "8px", fontSize: "16px" }}>{eyebrow}</p></div>{" "}
                <div className="week-tools" style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
                  <KidSwitch />{" "}
                  {isNew ? null : <SegmentedToggle label="Semester" value={(L(terms).find((tm) => tm.on === "true") || {}).label} onChange={(v) => terms.find((tm) => tm.label === v).pick()} options={L(terms).map((tm) => ({ value: tm.label, label: tm.label }))} />}{" "}
                  {today && !isNew ? <DcLink href="/absence" className="btn">{"Report an absence"}</DcLink> : null}{" "}
                  {hasGrid ? <><button className="btn week-print" onClick={print}>{"Print"}</button>{" "}
                  <button className="btn" onClick={addCal}>{T(calLabel)}</button></> : null}</div></div>{" "}
              {noClasses ? (<>
                <section className="card" style={{ marginTop: "28px", padding: "40px", textAlign: "center" }}>
                  <h2 style={{ fontSize: "18px" }}>{left ? "No spring classes" : isSpring ? "Spring classes aren't picked yet" : "No fall classes"}</h2>{" "}
                  <p className="muted" style={{ marginTop: "8px", fontSize: "15px" }}>{held ? "You can choose " + kid + "'s classes once the office approves your family." : left ? kid + " isn't in any spring classes. Your registration is paid, so ask the office if you'd like to add one." : isSpring ? isNew ? "Register to fill " + kid + "'s week." : "Renew your membership, then choose " + kid + "'s classes." : kid + " joined after fall classes were picked. Choose spring classes to fill this week."}</p>{" "}
                  <DcLink href={held ? "/" : left ? OFFICE : "/registration"} className="btn btn-primary" style={{ marginTop: "20px" }}>{held ? "See what’s next" : left ? "Message the office" : "Choose spring classes"}</DcLink></section></>) : null}{" "}
              {hasGrid ? (<>
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 12px", margin: "24px 0 16px" }}>
                  {today ? <><span style={{ display: "inline-flex", alignItems: "center", gap: "8px", height: "32px", padding: "0 12px", borderRadius: "999px", background: "#eef0fd", color: "#3a47b8", fontSize: "13px", fontWeight: "600" }}>{"Today is Tuesday"}</span>{" "}
                  <span className="muted" style={{ fontSize: "14px" }}>{shiftNote}</span></> : null}</div>{" "}
                <div className="day-view">
                  <div role="group" aria-label="Day" className="day-tabs">
                    {dayTabs.map((t) => <button key={t.name} type="button" aria-pressed={t.on} onClick={t.pick}>{t.name.slice(0, 3)}</button>)}</div>
                  <div className="card" style={{ marginTop: "12px", padding: "4px 20px" }}>
                    {rows.map((r) => { const c = r.cells[day]; return (
                      <div key={r.period} className="day-row">
                        <div style={{ width: "92px", flex: "none" }}>
                          <p style={{ fontSize: "14px", fontWeight: "600" }}>{r.period}</p>
                          <p className="muted" style={{ marginTop: "2px", fontSize: "13px" }}>{r.time}</p></div>
                        {c.isClass ? <DcLink href={R(c.href) || "/registration"} style={{ flex: "1", minWidth: "0", color: "#171a33", textDecoration: "none" }}>
                          <span style={{ display: "block", fontSize: "16px", fontWeight: "600" }}>{c.name}</span>
                          <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "14px" }}>{c.meta}</span></DcLink>
                        : c.isLunch ? <DcLink href={"/lunch"} className="link">{"Order lunch"}</DcLink>
                        : <span className="muted" style={{ fontSize: "14px" }}>{"Free period"}</span>}</div>); })}</div></div>{" "}
                <div className="card week-view" style={{ padding: "0", overflowX: "auto" }}>
                  <div style={{ minWidth: "820px" }}>
                    <div style={{ display: "grid", gridTemplateColumns: "136px repeat(4, minmax(0, 1fr))", borderBottom: "1px solid #eef0f3" }}>
                      <div style={{ padding: "18px 20px" }} className="eyebrow">{"Period"}</div>{" "}
                      <div style={{ padding: "18px 16px", fontSize: "15px", fontWeight: "600" }}>{"Monday"}</div>{" "}
                      <div style={{ padding: "18px 16px", fontSize: "15px", fontWeight: "600", color: today ? "#3a47b8" : "#171a33", background: today ? "#f5f6fe" : "transparent" }}>{"Tuesday"}</div>{" "}
                      <div style={{ padding: "18px 16px", fontSize: "15px", fontWeight: "600" }}>{"Wednesday"}</div>{" "}
                      <div style={{ padding: "18px 16px", fontSize: "15px", fontWeight: "600" }}>{"Thursday"}</div></div>{" "}
                    {L(rows).map((r, $index) => (
                      <React.Fragment key={$index}>
                        <div style={{ display: "grid", gridTemplateColumns: "136px repeat(4, minmax(0, 1fr))", borderBottom: "1px solid #f1f3f6" }}>
                          <div style={{ padding: "16px 20px" }}>
                            <p style={{ fontSize: "14px", fontWeight: "600" }}>{T(r?.period)}</p>
                            <p className="muted" style={{ marginTop: "2px", fontSize: "13px" }}>{T(r?.time)}</p></div>{" "}
                          {L(r?.cells).map((c, $index) => (
                            <React.Fragment key={$index}>
                              <div style={{ padding: "8px", background: `${T(c?.bg)}` }}>
                                {c?.free ? (<>
                                  <div style={{ minHeight: "60px", borderRadius: "12px", border: "1px dashed #e0e3e8", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", color: "#5f6474" }}>{"Free period"}</div></>) : null}{" "}
                                {c?.isClass ? (<>
                                  <DcLink href={R(c?.href) || "/registration"} style={{ display: "block", minHeight: "60px", boxSizing: "border-box", padding: "12px 14px", borderRadius: "12px", background: "#ffffff", border: "1px solid #e3e5eb", textDecoration: "none", color: "#171a33" }}>
                                    <span style={{ display: "block", fontSize: "15px", fontWeight: "600" }}>{T(c?.name)}</span>
                                    <span style={{ display: "block", marginTop: "3px", fontSize: "13px", color: "#5b6472" }}>{T(c?.meta)}</span></DcLink></>) : null}{" "}
                                {c?.isLunch ? (<>
                                  <div style={{ minHeight: "44px", boxSizing: "border-box", padding: "12px 14px", borderRadius: "12px", background: "#f7f7f9", fontSize: "14px", color: "#374151" }}>{"Lunch · "}
                                    <DcLink href={"/lunch"} className="link">{"order"}</DcLink></div></>) : null}</div></React.Fragment>
                          ))}</div></React.Fragment>
                    ))}</div></div>{" "}
                <p className="muted" style={{ marginTop: "16px", fontSize: "14px" }}>{"Select a class for updates, assignments and the teacher's contact."}</p></>) : null}</main></div></div></div>
      </div>
    );
  }
}

export default withQuery(Schedule);
