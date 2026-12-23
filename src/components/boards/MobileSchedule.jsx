'use client';
// Phone: Schedule. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';
import { MENU } from '@/lib/family-bill';
import PhoneTabs from '@/components/shell/PhoneTabs';


class Component extends DCLogic {
constructor(p) { super(p); this.state = { day: 1 }; }
renderVals() {
const L = ['12:05', '12:50', 'Lunch'];
const R = {"Marine Biology": "Ms. Claire · Room 3", "Kidokinetics Sports Play": "Coach Dana · Gym", "Harmony Grove Ceramics": "Mrs. Ortiz · Art studio", "Wonderful World of Bugs": "Mr. Hale · Room 6", "Writing Lab": "Mrs. Kim · Room 2", "Spanish K–2": "Sra. Ruiz · Room 1", "Math Games 1–3": "Mrs. Patel · Room 4", "Beginner Martial Arts": "Sensei Cole · Gym", "Study Hall": "Mr. Grant · Library", "Countries & Cultures": "Mrs. Nguyen · Room 7", "Science Buddies": "Mr. Hale · Room 6", "Chess4Kidz": "Mr. Lowe · Room 8", "Homesteading & Gardening": "Mrs. Avery · Garden", "Art: Drawing & Painting": "Ms. Rivera · Art studio", "Creative Storytelling": "Mrs. Kim · Room 2", "Second Grade": "Mrs. Bennett · Room 5"};

const week = [
['Monday', [['11:05', '12:05', 'Spanish K–2'], L, ['12:50', '1:50', 'Math Games 1–3'], ['2:00', '3:00', 'Beginner Martial Arts']]],
['Tuesday', [['8:45', '9:45', 'Marine Biology'], ['9:55', '10:55', 'Kidokinetics Sports Play'], ['11:05', '12:05', 'Harmony Grove Ceramics'], L, ['12:50', '1:50', 'Wonderful World of Bugs'], ['2:00', '3:00', 'Writing Lab']]],
['Wednesday', [['8:45', '10:55', 'Second Grade'], ['11:05', '12:05', 'Countries & Cultures'], L, ['12:50', '1:50', 'Chess4Kidz'], ['2:00', '3:00', 'Art: Drawing & Painting']]],
['Thursday', [['9:55', '10:55', 'Study Hall'], ['11:05', '12:05', 'Science Buddies'], L, ['12:50', '1:50', 'Homesteading & Gardening'], ['2:00', '3:00', 'Creative Storytelling']]]
];
const d = this.state.day, order = this.shared.lunch, meal = order && order.pick[d] != null ? MENU[order.pick[d]][0] : null;
const CLS = {"Marine Biology": "ClassPage.dc.html", "Spanish K–2": "Class-SpanishK2.dc.html", "Math Games 1–3": "Class-MathGames13.dc.html", "Beginner Martial Arts": "Class-BeginnerMartialArts.dc.html", "Kidokinetics Sports Play": "Class-KidokineticsSportsPlay.dc.html", "Harmony Grove Ceramics": "Class-HarmonyGroveCeramics.dc.html", "Wonderful World of Bugs": "Class-WonderfulWorldofBugs.dc.html", "Writing Lab": "Class-WritingLab.dc.html", "Second Grade": "Class-SecondGrade.dc.html", "Countries & Cultures": "Class-CountriesAndCultures.dc.html", "Chess4Kidz": "Class-Chess4Kidz.dc.html", "Art: Drawing & Painting": "Class-ArtDrawingAndPainting.dc.html", "Study Hall": "Class-StudyHall.dc.html", "Science Buddies": "Class-ScienceBuddies.dc.html", "Homesteading & Gardening": "Class-HomesteadingAndGardening.dc.html", "Creative Storytelling": "Class-CreativeStorytelling.dc.html"};
return {
dayName: week[d][0] + (d === 1 ? ' · Today' : ''),
days: week.map((w, i) => ({ label: w[0].slice(0, 3), sel: i === d ? 'true' : 'false', bg: i === d ? '#ffffff' : 'transparent', pick: () => this.setState({ day: i }) })),
items: week[d][1].map(([start, end, name]) => ({ start, end, name, href: CLS[name] || 'LunchOrder.dc.html', meta: name === 'Lunch' ? (meal ? 'Ordered for Jan ' + (11 + d) + ': ' + meal : 'Order for the week of Jan 11') : R[name], bg: name === 'Lunch' ? '#f1f3f6' : '#ffffff', line: name === 'Lunch' ? '#f1f3f6' : '#ececf1' }))
};
}
}

export default class MobileSchedule extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { dayName, days, items } = vals;
    return (
      <div className="b-MobileSchedule" style={{ display: 'contents' }}>
      <div style={{ position: "relative", display: "flex", flexDirection: "column", boxSizing: "border-box", background: "#f3f4f7" }}>
        <header style={{ display: "flex", alignItems: "center", height: "64px", padding: "0 20px", background: "#ffffff", borderBottom: "1px solid #eef0f3" }}>
          <span style={{ fontSize: "17px", fontWeight: "600" }}>{"Schedule"}</span></header>{" "}
        <div style={{ padding: "24px 20px 32px" }}>
          <p className="eyebrow">{"Fall 2026 · Lucy"}</p>{" "}
          <h1 style={{ marginTop: "6px", fontSize: "26px", fontWeight: "500", letterSpacing: "-0.02em" }}>{T(dayName)}</h1>{" "}
          <div role="tablist" aria-label="Day" style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "4px", marginTop: "16px", padding: "4px", borderRadius: "14px", background: "#eceef2" }}>
            {L(days).map((d, $index) => (
              <React.Fragment key={$index}>
                <button role="tab" aria-selected={A(d?.sel)} onClick={d?.pick} style={{ minHeight: "44px", border: "none", borderRadius: "10px", background: `${T(d?.bg)}`, font: "600 15px Inter, sans-serif", color: "#171a33", cursor: "pointer" }}>{T(d?.label)}</button></React.Fragment>
            ))}</div>{" "}
          <div style={{ marginTop: "20px", display: "flex", flexDirection: "column", gap: "10px" }}>
            {L(items).map((c, $index) => (
              <React.Fragment key={$index}>
                <div style={{ display: "flex", gap: "14px", alignItems: "stretch" }}>
                  <div style={{ width: "56px", flex: "none", paddingTop: "16px", textAlign: "right" }}>
                    <p style={{ fontSize: "14px", fontWeight: "600" }}>{T(c?.start)}</p>
                    <p className="muted" style={{ fontSize: "12px" }}>{T(c?.end)}</p></div>{" "}
                  <DcLink href={R(c?.href)} style={{ display: "block", flex: "1", padding: "14px 16px", borderRadius: "16px", background: `${T(c?.bg)}`, border: `1px solid ${T(c?.line)}`, textDecoration: "none", color: "#171a33" }}>
                    <p style={{ fontSize: "16px", fontWeight: "600" }}>{T(c?.name)}</p>
                    <p className="muted" style={{ marginTop: "2px", fontSize: "13px" }}>{T(c?.meta)}</p></DcLink></div></React.Fragment>
            ))}</div></div>{" "}
        <PhoneTabs active="schedule" /></div>
      </div>
    );
  }
}
