'use client';
// Phone: Home. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';


class Component extends DCLogic {
constructor(p) { super(p); this.state = { cal: false, calMenu: false }; }
renderVals() {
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
return {
sh: (() => { const c = calFor('Lunch Monitor', '2027-01-06', '11:45 AM – 1:00 PM'); const st = this.state; return { calLabel: st.cal ? 'Added ✓' : 'Calendar', calOpen: st.calMenu ? 'true' : 'false', calMenu: !!st.calMenu, gcal: c.google, calToggle: () => this.setState({ calMenu: !st.calMenu }), calDone: () => this.setState({ calMenu: false, cal: true }), calIcs: () => { c.ics(); this.setState({ calMenu: false, cal: true }); } }; })(),
today: [
{ time: '8:45', name: 'Marine Biology' , href: 'ClassPage.dc.html' },
{ time: '9:55', name: 'Kidokinetics Sports Play' , href: 'Class-KidokineticsSportsPlay.dc.html' },
{ time: '11:05', name: 'Harmony Grove Ceramics' , href: 'Class-HarmonyGroveCeramics.dc.html' },
{ time: '12:05', name: 'Lunch' , href: 'LunchOrder.dc.html' },
{ time: '12:50', name: 'Wonderful World of Bugs' , href: 'Class-WonderfulWorldofBugs.dc.html' },
{ time: '2:00', name: 'Writing Lab' , href: 'Class-WritingLab.dc.html' }
]
};
}
}

export default class MobileHome extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { today, sh } = vals;
    return (
      <div className="b-MobileHome" style={{ display: 'contents' }}>
      <div style={{ position: "relative", width: "390px", height: "1260px", boxSizing: "border-box", background: "#f3f4f7", overflow: "hidden" }}>
        <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: "64px", padding: "0 20px", background: "#ffffff", borderBottom: "1px solid #eef0f3" }}>
          <span style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ width: "32px", height: "32px", borderRadius: "50%", background: "#171a33", color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: "700" }}>{"CG"}</span>
            <span style={{ fontSize: "15px", fontWeight: "700" }}>{"Cedar Grove Co-op"}</span></span>{" "}
          <DcLink href={"/m/more"} aria-label="Account" style={{ width: "40px", height: "40px", borderRadius: "50%", background: "#f1f3f6", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: "600", color: "#171a33", textDecoration: "none" }}>{"DC"}</DcLink></header>{" "}
        <div style={{ padding: "24px 20px 120px", display: "flex", flexDirection: "column", gap: "16px" }}>
          <div>
            <p className="muted" style={{ fontSize: "14px" }}>{"Tuesday, Dec 15"}</p>
            <h1 style={{ marginTop: "4px", fontSize: "28px", fontWeight: "500", letterSpacing: "-0.02em" }}>{"Hi, Daniel"}</h1></div>{" "}
          <DcLink href={"/m/pay"} className="card" style={{ display: "flex", alignItems: "center", gap: "14px", padding: "16px 18px", background: "#fff7e6", borderColor: "#f6e3b8", textDecoration: "none", color: "#171a33" }}>
            <span style={{ flex: "1" }}>
              <span style={{ display: "block", fontSize: "16px", fontWeight: "600" }}>{"$248.75 due"}</span>
              <span style={{ display: "block", marginTop: "2px", fontSize: "14px", color: "#6b4a00" }}>{"Includes 3 make-up fees"}</span></span>{" "}
            <span className="btn btn-primary" style={{ minHeight: "44px" }}>{"Pay"}</span></DcLink>{" "}
          <section className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <p className="eyebrow">{"Today · Lucy"}</p>
              <DcLink href={"/m/schedule"} style={{ fontSize: "14px", fontWeight: "600", textDecoration: "none" }}>{"Week"}</DcLink></div>{" "}
            <div style={{ marginTop: "8px" }}>
              {L(today).map((c, $index) => (
                <React.Fragment key={$index}>
                  <DcLink href={R(c?.href)} style={{ display: "flex", alignItems: "center", gap: "14px", minHeight: "52px", borderTop: "1px solid #eef0f3", textDecoration: "none", color: "#171a33" }}>
                    <span className="muted" style={{ width: "72px", fontSize: "14px" }}>{T(c?.time)}</span>
                    <span style={{ flex: "1", fontSize: "16px", fontWeight: "500" }}>{T(c?.name)}</span></DcLink></React.Fragment>
              ))}</div></section>{" "}
          <section className="card">
            <p className="eyebrow">{"Next volunteer shift"}</p>{" "}
            <p style={{ marginTop: "10px", fontSize: "20px", fontWeight: "700" }}>{"Lunch Monitor"}</p>{" "}
            <p className="muted" style={{ marginTop: "4px", fontSize: "15px" }}>{"Wed, Jan 6 · 11:45 AM – 1:00 PM"}</p>{" "}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "8px", marginTop: "16px" }}>
              <span style={{ position: "relative", display: "flex", minWidth: "0" }}>
                <button className="btn" onClick={sh?.calToggle} aria-haspopup="menu" aria-expanded={A(sh?.calOpen)} style={{ width: "100%", boxSizing: "border-box", padding: "0 12px" }}>{T(sh?.calLabel)}</button>{" "}
                {sh?.calMenu ? (<>
                  <span role="menu" style={{ position: "absolute", zIndex: "30", top: "calc(100% + 6px)", left: "0", width: "220px", padding: "6px", borderRadius: "14px", background: "#ffffff", border: "1px solid #e3e5eb", boxShadow: "0 12px 32px rgba(23,26,51,0.14)", display: "flex", flexDirection: "column" }}>
                    <span style={{ padding: "8px 10px 4px", fontSize: "12px", fontWeight: "600", color: "#555b6c" }}>{"Add to your calendar"}</span>{" "}
                    <DcLink role="menuitem" href={R(sh?.gcal)} target="_blank" rel="noopener" onClick={sh?.calDone} style={{ display: "flex", alignItems: "center", minHeight: "40px", padding: "0 10px", borderRadius: "10px", color: "#171a33", textDecoration: "none", fontSize: "14px" }}>{"Google Calendar ↗"}</DcLink>{" "}
                    <button role="menuitem" onClick={sh?.calIcs} style={{ display: "flex", alignItems: "center", minHeight: "40px", padding: "0 10px", border: "none", borderRadius: "10px", background: "transparent", color: "#171a33", font: "14px Inter, sans-serif", textAlign: "left", cursor: "pointer" }}>{"Apple Calendar"}</button>{" "}
                    <button role="menuitem" onClick={sh?.calIcs} style={{ display: "flex", alignItems: "center", minHeight: "40px", padding: "0 10px", border: "none", borderRadius: "10px", background: "transparent", color: "#171a33", font: "14px Inter, sans-serif", textAlign: "left", cursor: "pointer" }}>{"Outlook"}</button></span></>) : null}</span>{" "}
              <DcLink href={"/m/shift"} className="btn" style={{ flex: "1 1 0", boxSizing: "border-box", padding: "0 12px" }}>{"Swap"}</DcLink></div>{" "}
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: "20px", fontSize: "14px" }}>
              <span style={{ fontWeight: "600" }}>{"Spring hours"}</span>
              <span className="muted">{"7.5 of 18"}</span></div>{" "}
            <div role="img" aria-label="Volunteer hours progress" style={{ marginTop: "8px", height: "8px", borderRadius: "999px", background: "#eceef2", overflow: "hidden" }}>
              <div style={{ width: "60%", height: "100%", borderRadius: "999px", background: "#5266eb" }}></div></div>{" "}
            <DcLink href={"/m/shift"} className="btn btn-primary" style={{ width: "100%", boxSizing: "border-box", marginTop: "16px" }}>{"Find a shift"}</DcLink></section>{" "}
          <section className="card">
            <p className="eyebrow">{"From teachers"}</p>{" "}
            <p className="muted" style={{ marginTop: "10px", fontSize: "13px" }}>{"Marine Biology · Ms. Claire"}</p>{" "}
            <p style={{ marginTop: "4px", fontSize: "16px", fontWeight: "600" }}>{"Week 2 of our Penguin unit"}</p>{" "}
            <p className="muted" style={{ marginTop: "4px", fontSize: "15px", lineHeight: "1.5" }}>{"Weekly recaps and photos are on the class page."}</p></section></div>{" "}
        <nav aria-label="Main" style={{ position: "absolute", left: "0", right: "0", bottom: "0", height: "84px", boxSizing: "border-box", padding: "8px 8px 24px", background: "#ffffff", borderTop: "1px solid #eef0f3", display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))" }}>
          <DcLink href={"/m"} className="tab" aria-current="page" style={{ color: "#5266eb", fontWeight: "600" }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#5266eb" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" /></svg>{"Home"}</DcLink>{" "}
          <DcLink href={"/m/schedule"} className="tab">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#5b6472" strokeWidth="1.8" aria-hidden="true">
              <rect x="3" y="4" width="18" height="17" rx="3" />
              <path d="M3 9h18M8 2v4M16 2v4" /></svg>{"Schedule"}</DcLink>{" "}
          <DcLink href={"/m/shift"} className="tab">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#5b6472" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></svg>{"Volunteer"}</DcLink>{" "}
          <DcLink href={"/m/pay"} className="tab">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#5b6472" strokeWidth="1.8" aria-hidden="true">
              <rect x="2" y="5" width="20" height="14" rx="3" />
              <path d="M2 10h20" /></svg>{"Pay"}</DcLink>{" "}
          <DcLink href={"/m/more"} className="tab">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#5b6472" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" /></svg>{"More"}</DcLink></nav></div>
      </div>
    );
  }
}
