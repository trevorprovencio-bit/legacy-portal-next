'use client';
// Schedule. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';
import Sidebar from '@/components/shell/Sidebar';
import TopBar from './TopBar';

class Component extends DCLogic {
constructor(p) { super(p); this.state = { term: 0, cal: false, printed: false }; }
renderVals() {
const s = this.state;
const R = {"Marine Biology": "Ms. Claire · Room 3", "Kidokinetics Sports Play": "Coach Dana · Gym", "Harmony Grove Ceramics": "Mrs. Ortiz · Art studio", "Wonderful World of Bugs": "Mr. Hale · Room 6", "Writing Lab": "Mrs. Kim · Room 2", "Spanish K–2": "Sra. Ruiz · Room 1", "Math Games 1–3": "Mrs. Patel · Room 4", "Beginner Martial Arts": "Sensei Cole · Gym", "Study Hall": "Mr. Grant · Library", "Countries & Cultures": "Mrs. Nguyen · Room 7", "Science Buddies": "Mr. Hale · Room 6", "Chess4Kidz": "Mr. Lowe · Room 8", "Homesteading & Gardening": "Mrs. Avery · Garden", "Art: Drawing & Painting": "Ms. Rivera · Art studio", "Creative Storytelling": "Mrs. Kim · Room 2"};
const CLS = {"Marine Biology": "ClassPage.dc.html", "Spanish K–2": "Class-SpanishK2.dc.html", "Math Games 1–3": "Class-MathGames13.dc.html", "Beginner Martial Arts": "Class-BeginnerMartialArts.dc.html", "Kidokinetics Sports Play": "Class-KidokineticsSportsPlay.dc.html", "Harmony Grove Ceramics": "Class-HarmonyGroveCeramics.dc.html", "Wonderful World of Bugs": "Class-WonderfulWorldofBugs.dc.html", "Writing Lab": "Class-WritingLab.dc.html", "Second Grade": "Class-SecondGrade.dc.html", "Countries & Cultures": "Class-CountriesAndCultures.dc.html", "Chess4Kidz": "Class-Chess4Kidz.dc.html", "Art: Drawing & Painting": "Class-ArtDrawingAndPainting.dc.html", "Study Hall": "Class-StudyHall.dc.html", "Science Buddies": "Class-ScienceBuddies.dc.html", "Homesteading & Gardening": "Class-HomesteadingAndGardening.dc.html", "Creative Storytelling": "Class-CreativeStorytelling.dc.html"};
const k = (name, meta) => ({ name, href: CLS[name] || 'ClassPage.dc.html', meta: meta || R[name], isClass: true, free: false, isLunch: false, bg: 'transparent' });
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
return { rows,
terms: ['Fall 2026', 'Spring 2027'].map((label, i) => ({ label, on: s.term === i ? 'true' : 'false', bg: s.term === i ? '#ffffff' : 'transparent', shadow: s.term === i ? '0 1px 2px rgba(23,26,51,0.08)' : 'none', pick: () => this.setState({ term: i }) })),
isFall: s.term === 0, isSpring: s.term === 1,
calLabel: s.cal ? 'Added to calendar ✓' : 'Add to my calendar', addCal: () => this.setState({ cal: true }),
printLabel: s.printed ? 'Sent to printer ✓' : 'Print', print: () => this.setState({ printed: true })
};
}
}

export default class Schedule extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { terms, print, printLabel, addCal, calLabel, isSpring, isFall, rows } = vals;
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
                  <p className="eyebrow">{"Fall 2026 · Sep 8 – Jan 25"}</p>{" "}
                  <h1 style={{ marginTop: "8px", fontSize: "28px", fontWeight: "500", letterSpacing: "-0.015em" }}>{"Lucy's week"}</h1></div>{" "}
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
                  <div role="group" aria-label="Semester" style={{ display: "flex", padding: "4px", borderRadius: "14px", background: "#eceef2" }}>
                    {L(terms).map((tm, $index) => (
                      <React.Fragment key={$index}>
                        <button onClick={tm?.pick} aria-pressed={A(tm?.on)} style={{ minHeight: "40px", padding: "0 16px", border: "none", borderRadius: "10px", background: `${T(tm?.bg)}`, boxShadow: `${T(tm?.shadow)}`, font: "500 14px Inter, sans-serif", color: "#171a33", cursor: "pointer" }}>{T(tm?.label)}</button></React.Fragment>
                    ))}</div>{" "}
                  <button className="btn" onClick={print}>{T(printLabel)}</button>{" "}
                  <button className="btn" onClick={addCal}>{T(calLabel)}</button></div></div>{" "}
              {isSpring ? (<>
                <section className="card" style={{ marginTop: "28px", padding: "40px", textAlign: "center" }}>
                  <h2 style={{ fontSize: "20px" }}>{"Spring classes aren't picked yet"}</h2>{" "}
                  <p className="muted" style={{ marginTop: "8px", fontSize: "15px" }}>{"Spring 2027 registration is open. Renew your membership, then choose Lucy's classes."}</p>{" "}
                  <DcLink href={"/registration"} className="btn btn-primary" style={{ marginTop: "20px" }}>{"Choose spring classes"}</DcLink></section></>) : null}{" "}
              {isFall ? (<>
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px", margin: "28px 0 16px" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "8px", height: "32px", padding: "0 12px", borderRadius: "999px", background: "#eef0fd", color: "#5266eb", fontSize: "13px", fontWeight: "600" }}>{"Today is Tuesday"}</span>{" "}
                  <span className="muted" style={{ fontSize: "14px" }}>{"No volunteer shifts this week · next is Lunch Monitor, Wed Jan 6"}</span></div>{" "}
                <div className="card" style={{ padding: "0", overflowX: "auto" }}>
                  <div style={{ minWidth: "820px" }}>
                    <div style={{ display: "grid", gridTemplateColumns: "136px repeat(4, minmax(0, 1fr))", borderBottom: "1px solid #eef0f3" }}>
                      <div style={{ padding: "18px 20px" }} className="eyebrow">{"Period"}</div>{" "}
                      <div style={{ padding: "18px 16px", fontSize: "15px", fontWeight: "600" }}>{"Monday"}</div>{" "}
                      <div style={{ padding: "18px 16px", fontSize: "15px", fontWeight: "600", color: "#5266eb", background: "#f5f6fe" }}>{"Tuesday"}</div>{" "}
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
                                  <DcLink href={R(c?.href)} style={{ display: "block", minHeight: "60px", boxSizing: "border-box", padding: "12px 14px", borderRadius: "12px", background: "#ffffff", border: "1px solid #e3e5eb", textDecoration: "none", color: "#171a33" }}>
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
