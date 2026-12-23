'use client';
// Schedule. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';
import { saveIcs } from '@/lib/files';
import { classPath } from '@/lib/routes';
import { REG_START, pickedClasses } from '@/lib/spring-catalog';
import { CLASS_DATA } from '@/lib/class-data';
import { isoOf, myShifts } from '@/lib/shifts';
import withQuery from '@/components/WithQuery';
import Sidebar from '@/components/shell/Sidebar';
import TopBar from './TopBar';

class Component extends DCLogic {
constructor(p) { super(p); this.state = { term: p.query.term === 'spring' ? 1 : 0, cal: false }; }
renderVals() {
const s = this.state;
const R = {"Marine Biology": "Ms. Claire · Room 3", "Kidokinetics Sports Play": "Coach Dana · Gym", "Harmony Grove Ceramics": "Mrs. Ortiz · Art studio", "Wonderful World of Bugs": "Mr. Hale · Room 6", "Writing Lab": "Mrs. Kim · Room 2", "Spanish K–2": "Sra. Ruiz · Room 1", "Math Games 1–3": "Mrs. Patel · Room 4", "Beginner Martial Arts": "Sensei Cole · Gym", "Study Hall": "Mr. Grant · Library", "Countries & Cultures": "Mrs. Nguyen · Room 7", "Science Buddies": "Mr. Hale · Room 6", "Chess4Kidz": "Mr. Lowe · Room 8", "Homesteading & Gardening": "Mrs. Avery · Garden", "Art: Drawing & Painting": "Ms. Rivera · Art studio", "Creative Storytelling": "Mrs. Kim · Room 2"};
const k = (name, meta) => ({ name, href: CLASS_DATA[name] ? classPath(name) : null, meta: meta || R[name], isClass: true, free: false, isLunch: false, bg: 'transparent' });
const f = () => ({ free: true, isClass: false, isLunch: false, bg: 'transparent' });
const l = () => ({ free: false, isClass: false, isLunch: true, bg: 'transparent' });
const rows = [
{ period: 'Period 1', time: '8:45 – 9:45', cells: [f(), k('Marine Biology'), k('Second Grade', 'Mrs. Bennett · Room 5'), f()] },
{ period: 'Period 2', time: '9:55 – 10:55', cells: [f(), k('Kidokinetics Sports Play'), k('Second Grade', 'Mrs. Bennett · Room 5'), k('Study Hall')] },
{ period: 'Period 3', time: '11:05 – 12:05', cells: [k('Spanish K–2'), k('Harmony Grove Ceramics'), k('Countries & Cultures'), k('Science Buddies')] },
{ period: 'Lunch', time: '12:05 – 12:50', cells: [l(), l(), l(), l()] },
{ period: 'Period 4', time: '12:50 – 1:50', cells: [k('Math Games 1–3'), k('Wonderful World of Bugs'), k('Chess4Kidz'), k('Homesteading & Gardening')] },
{ period: 'Period 5', time: '2:00 – 3:00', cells: [k('Beginner Martial Arts'), k('Writing Lab'), k('Art: Drawing & Painting'), k('Creative Storytelling')] }
];
rows.forEach(r => { r.cells[1].bg = '#f5f6fe'; });
const reg = { ...REG_START, ...this.shared.reg }, spring = s.term === 1, picked = reg.done ? pickedClasses(reg) : [];
const springRows = rows.map(r => ({ period: r.period, time: r.time, cells: ['Mon', 'Tue', 'Wed', 'Thu'].map(d => { if (r.period === 'Lunch') return l(); const c = picked.find(p => p.day === d && p.period.includes(r.period.slice(-1))); return c ? k(c.name, c.teacher) : f(); }) }));
// First class day, last day and days off for each weekday, for the calendar file.
const DAYS = spring
? { until: '20270521', first: ['2027-01-11', '2027-01-12', '2027-01-06', '2027-01-07'], off: [['2027-01-18', '2027-02-15', '2027-03-29'], ['2027-03-30'], ['2027-03-31'], ['2027-04-01']] }
: { until: '20261218', first: ['2026-09-14', '2026-09-08', '2026-09-09', '2026-09-10'], off: [['2026-11-23'], ['2026-11-24'], ['2026-11-11', '2026-11-25'], ['2026-11-26']] };
const show = spring ? springRows : rows;
const at = (t) => { const [h, m] = t.trim().split(':'); return String(+h < 7 ? +h + 12 : +h).padStart(2, '0') + m; };
const addCal = () => {
saveIcs([].concat(...show.map(r => r.cells.map((c, i) => c.isClass && { uid: 'class-' + (spring ? 's' : 'f') + i + at(r.time.split('–')[0]), title: c.name, about: c.meta, date: DAYS.first[i], start: at(r.time.split('–')[0]), end: at(r.time.split('–')[1]), rrule: 'FREQ=WEEKLY;UNTIL=' + DAYS.until + 'T075959Z', exdates: DAYS.off[i] }).filter(Boolean))), 'lucy-' + (spring ? 'spring-2027' : 'fall-2026') + '.ics');
this.setState({ cal: true });
};
const nextShift = myShifts(this.shared).find(m => isoOf(m.mon, m.day) > '2026-12-15');
return { rows: show, hasGrid: !spring || picked.length > 0, eyebrow: spring ? 'Spring 2027 · Jan 6 – May 20' : 'Fall 2026 · Sep 8 – Dec 17', today: !spring,
shiftNote: 'No volunteer shifts this week · next is ' + nextShift.role + ', ' + nextShift.when.slice(0, 3) + ' ' + nextShift.mon[0] + nextShift.mon.slice(1).toLowerCase() + ' ' + nextShift.day,
terms: ['Fall 2026', 'Spring 2027'].map((label, i) => ({ label, on: s.term === i ? 'true' : 'false', bg: s.term === i ? '#ffffff' : 'transparent', shadow: s.term === i ? '0 1px 2px rgba(23,26,51,0.08)' : 'none', pick: () => this.setState({ term: i, cal: false }) })),
isSpring: spring && !picked.length,
calLabel: s.cal ? 'Calendar file saved ✓' : 'Add to my calendar', addCal,
print: () => window.print()
};
}
}

class Schedule extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { terms, print, addCal, calLabel, isSpring, hasGrid, eyebrow, today, shiftNote, rows } = vals;
    return (
      <div className="b-Schedule" style={{ display: 'contents' }}>
      <div style={{ minHeight: "950px", background: "#f3f4f7" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "stretch", minHeight: "inherit" }}>
          <Sidebar active={"schedule"} />{" "}
          <div style={{ flex: "999 1 640px", minWidth: "0" }}>
            <TopBar />{" "}
            <main style={{ maxWidth: "1040px", margin: "0 auto", padding: "40px 40px 64px" }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "24px" }}>
                <div>
                  <p className="eyebrow">{eyebrow}</p>{" "}
                  <h1 style={{ marginTop: "8px", fontSize: "28px", fontWeight: "500", letterSpacing: "-0.015em" }}>{"Lucy's week"}</h1></div>{" "}
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
                  <div role="group" aria-label="Semester" style={{ display: "flex", padding: "4px", borderRadius: "14px", background: "#eceef2" }}>
                    {L(terms).map((tm, $index) => (
                      <React.Fragment key={$index}>
                        <button onClick={tm?.pick} aria-pressed={A(tm?.on)} style={{ minHeight: "40px", padding: "0 16px", border: "none", borderRadius: "10px", background: `${T(tm?.bg)}`, boxShadow: `${T(tm?.shadow)}`, font: "500 14px Inter, sans-serif", color: "#171a33", cursor: "pointer" }}>{T(tm?.label)}</button></React.Fragment>
                    ))}</div>{" "}
                  {hasGrid ? <><button className="btn" onClick={print}>{"Print"}</button>{" "}
                  <button className="btn" onClick={addCal}>{T(calLabel)}</button></> : null}</div></div>{" "}
              {isSpring ? (<>
                <section className="card" style={{ marginTop: "28px", padding: "40px", textAlign: "center" }}>
                  <h2 style={{ fontSize: "20px" }}>{"Spring classes aren't picked yet"}</h2>{" "}
                  <p className="muted" style={{ marginTop: "8px", fontSize: "15px" }}>{"Spring 2027 registration is open. Renew your membership, then choose Lucy's classes."}</p>{" "}
                  <DcLink href={"/registration"} className="btn btn-primary" style={{ marginTop: "20px" }}>{"Choose spring classes"}</DcLink></section></>) : null}{" "}
              {hasGrid ? (<>
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px", margin: "28px 0 16px" }}>
                  {today ? <><span style={{ display: "inline-flex", alignItems: "center", gap: "8px", height: "32px", padding: "0 12px", borderRadius: "999px", background: "#eef0fd", color: "#5266eb", fontSize: "13px", fontWeight: "600" }}>{"Today is Tuesday"}</span>{" "}
                  <span className="muted" style={{ fontSize: "14px" }}>{shiftNote}</span></> : null}</div>{" "}
                <div className="card" style={{ padding: "0", overflowX: "auto" }}>
                  <div style={{ minWidth: "820px" }}>
                    <div style={{ display: "grid", gridTemplateColumns: "136px repeat(4, minmax(0, 1fr))", borderBottom: "1px solid #eef0f3" }}>
                      <div style={{ padding: "18px 20px" }} className="eyebrow">{"Period"}</div>{" "}
                      <div style={{ padding: "18px 16px", fontSize: "15px", fontWeight: "600" }}>{"Monday"}</div>{" "}
                      <div style={{ padding: "18px 16px", fontSize: "15px", fontWeight: "600", color: today ? "#5266eb" : "#171a33", background: today ? "#f5f6fe" : "transparent" }}>{"Tuesday"}</div>{" "}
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
                                  <div style={{ minHeight: "60px", borderRadius: "12px", border: "1px dashed #e0e3e8", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", color: "#6b7280" }}>{"Free period"}</div></>) : null}{" "}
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
