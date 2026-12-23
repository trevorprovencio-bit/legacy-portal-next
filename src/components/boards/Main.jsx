'use client';
// Home. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';
import Sidebar from '@/components/shell/Sidebar';
import TopBar from './TopBar';

class Component extends DCLogic {
constructor(p) { super(p); this.state = { view: 0, promo: true, cal: false, calMenu: false }; }
renderVals() {
const s = this.state;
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
views: [['Lucy', '2nd grade', 'L', '#5266eb'], ['Owen', '6th grade', 'O', '#0f8a6a'], ['Whole family', '', 'C', '#171a33']].map(([n, g, ini, dot], i) => ({ label: g ? n + ' · ' + g : n, ini, dot, on: s.view === i ? 'true' : 'false', bg: s.view === i ? '#ffffff' : 'transparent', weight: s.view === i ? 600 : 500, shadow: s.view === i ? '0 1px 2px rgba(23,26,51,0.1)' : 'none', pick: () => this.setState({ view: i }) })),
todayTitle: ["Lucy's classes", "Owen's classes", "Today's classes"][s.view] || "Lucy's classes",
updates: (() => { const L = [{ ini: 'C', bg: '#e4e7fc', color: '#5266eb', meta: 'Lucy · Marine Biology · Ms. Claire · Dec 14', title: 'Week 2 of our Penguin unit', body: 'Weekly recaps and photos are now on the class page.', href: 'ClassPage.dc.html' }, { ini: 'K', bg: '#f1f3f6', color: '#374151', meta: 'Lucy · Writing Lab · Mrs. Kim · Dec 10', title: 'Poetry week starts Tuesday', body: 'Bring a favorite short poem to read aloud.', href: 'Class-WritingLab.dc.html' }]; const O = [{ ini: 'I', bg: '#dff3ec', color: '#0f6b52', meta: 'Owen · Robotics · Ms. Ito · Dec 12', title: 'Robot challenge next Tuesday', body: 'Teams finish their bots this week. Families are welcome to watch.', href: 'Class-Robotics.dc.html' }, { ini: 'G', bg: '#f1f3f6', color: '#374151', meta: 'Owen · Pre-Algebra · Mr. Grant · Dec 9', title: 'Unit 4 quiz on Thursday', body: 'Practice set is on the class page.', href: 'Class-PreAlgebra.dc.html' }]; const strip = (x) => x.map(u => ({ ...u, meta: u.meta.replace(/^\w+ · /, '') })); return s.view === 0 ? strip(L) : s.view === 1 ? strip(O) : [L[0], O[0], L[1]]; })(),
showPromo: s.promo, hidePromo: () => this.setState({ promo: false }),
sh: (() => { const c = calFor('Lunch Monitor', '2027-01-06', '11:45 AM – 1:00 PM'); const st = this.state; return { calLabel: st.cal ? 'Added ✓' : 'Calendar', calOpen: st.calMenu ? 'true' : 'false', calMenu: !!st.calMenu, gcal: c.google, calToggle: () => this.setState({ calMenu: !st.calMenu }), calDone: () => this.setState({ calMenu: false, cal: true }), calIcs: () => { c.ics(); this.setState({ calMenu: false, cal: true }); } }; })(),
today: (() => { const LU = [
{ time: '8:45 AM', name: 'Marine Biology', href: 'ClassPage.dc.html', where: 'Room 3' },
{ time: '9:55 AM', name: 'Kidokinetics Sports Play', href: 'Class-KidokineticsSportsPlay.dc.html', where: 'Gym' },
{ time: '11:05 AM', name: 'Harmony Grove Ceramics', href: 'Class-HarmonyGroveCeramics.dc.html', where: 'Art studio' },
{ time: '12:05 PM', name: 'Lunch', href: 'LunchOrder.dc.html', where: 'Patio' },
{ time: '12:50 PM', name: 'Wonderful World of Bugs', href: 'Class-WonderfulWorldofBugs.dc.html', where: 'Room 6' },
{ time: '2:00 PM', name: 'Writing Lab', href: 'Class-WritingLab.dc.html', where: 'Room 2' }
].map(c => ({ ...c, kid: 'Lucy', kidBg: '#eef0fd', kidColor: '#3a47b8' }));
const OW = [
{ time: '8:45 AM', name: 'Pre-Algebra', href: 'Class-PreAlgebra.dc.html', where: 'Room 8' },
{ time: '9:55 AM', name: 'Earth Science', href: 'Class-EarthScience.dc.html', where: 'Lab' },
{ time: '11:05 AM', name: 'Literature & Composition', href: 'Class-LiteratureAndComposition.dc.html', where: 'Room 2' },
{ time: '12:05 PM', name: 'Lunch', href: 'LunchOrder.dc.html', where: 'Patio' },
{ time: '12:50 PM', name: 'Robotics', href: 'Class-Robotics.dc.html', where: 'Room 9' },
{ time: '2:00 PM', name: 'PE', href: 'Class-PE.dc.html', where: 'Gym' }
].map(c => ({ ...c, kid: 'Owen', kidBg: '#dff3ec', kidColor: '#0f6b52' }));
const toMin = (x) => { const m = /(\d+):(\d+) (AM|PM)/.exec(x); let h = +m[1] % 12; if (m[3] === 'PM') h += 12; return h * 60 + +m[2]; };
if (s.view === 0) return LU.map(c => ({ ...c, showKid: false }));
if (s.view === 1) return OW.map(c => ({ ...c, showKid: false }));
return LU.concat(OW).filter(c => !(c.name === 'Lunch' && c.kid === 'Owen')).map(c => ({ ...c, showKid: c.name !== 'Lunch', kid: c.name === 'Lunch' ? '' : c.kid })).sort((a, b) => toMin(a.time) - toMin(b.time));
})(),
links: [
{ label: 'Order lunch', kind: 'Page', href: 'LunchOrder.dc.html' },
{ label: 'Academic calendar', kind: 'View', href: 'Events.dc.html' },
{ label: 'Campus map', kind: 'PDF', href: 'DocViewer.dc.html' },
{ label: 'Membership handbook', kind: 'PDF', href: 'DocViewer.dc.html' }
]
};
}
}

export default class Main extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { views, showPromo, hidePromo, todayTitle, today, updates, sh, links } = vals;
    return (
      <div className="b-Main" style={{ display: 'contents' }}>
      <div style={{ minHeight: "2580px", background: "#f3f4f7" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "stretch", minHeight: "inherit" }}>
          <Sidebar active={"home"} />{" "}
          <div style={{ flex: "999 1 640px", minWidth: "0" }}>
            <TopBar />{" "}
            <main style={{ maxWidth: "1040px", margin: "0 auto", padding: "40px 40px 64px" }}>
              <DcLink href={"/registration"} style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "44px", padding: "12px 18px", borderRadius: "999px", background: "#2e2466", textDecoration: "none", color: "#ffffff", fontSize: "14px", boxShadow: "0 6px 20px rgba(46, 36, 102, 0.25)" }}>
                <span style={{ flex: "none", height: "24px", padding: "0 10px", display: "inline-flex", alignItems: "center", borderRadius: "999px", background: "rgba(255, 255, 255, 0.16)", color: "#ffffff", fontSize: "12px", fontWeight: "600" }}>{"New"}</span>{" "}
                <span style={{ flex: "1" }}>{"Spring 2027 registration is open · Next campus tour Tue, Jan 12 at 10:00 AM"}</span>{" "}
                <span style={{ flex: "none", color: "#ffffff", fontWeight: "600" }}>{"Register →"}</span></DcLink>{" "}
              <header>
                <p className="eyebrow">{"Tuesday, December 15"}</p>{" "}
                <h1 style={{ marginTop: "6px", fontSize: "32px", fontWeight: "500", letterSpacing: "-0.02em" }}>{"Welcome back, Daniel"}</h1>{" "}
                <p className="muted" style={{ marginTop: "8px", fontSize: "16px" }}>{"Here's what's coming up for the Carter family."}</p></header>{" "}
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "14px", marginTop: "28px", paddingTop: "24px", borderTop: "1px solid #e3e5eb" }}>
                <span className="eyebrow">{"Showing"}</span>{" "}
                <div role="group" aria-label="Viewing" style={{ display: "flex", padding: "3px", borderRadius: "999px", background: "#e6e8ee" }}>
                  {L(views).map((v, $index) => (
                    <React.Fragment key={$index}>
                      <button onClick={v?.pick} aria-pressed={A(v?.on)} style={{ display: "inline-flex", alignItems: "center", gap: "8px", minHeight: "38px", padding: "0 14px 0 6px", border: "none", borderRadius: "999px", background: `${T(v?.bg)}`, boxShadow: `${T(v?.shadow)}`, font: `${T(v?.weight)} 13px Inter, sans-serif`, color: "#171a33", cursor: "pointer" }}>
                        <span aria-hidden="true" style={{ width: "26px", height: "26px", borderRadius: "50%", background: `${T(v?.dot)}`, color: "#ffffff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: "700" }}>{T(v?.ini)}</span>{T(v?.label)}</button></React.Fragment>
                  ))}</div></div>{" "}
              <p className="eyebrow" style={{ margin: "40px 0 12px" }}>{"Shortcuts"}</p>{" "}
              <nav aria-label="Shortcuts" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(148px, 1fr))", gap: "12px", marginBottom: "48px" }}>
                <DcLink href={"/payments"} className="tile">
                  <span className="tile-ic">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#4555d9" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="2" y="5" width="20" height="14" rx="3" />
                      <path d="M2 10h20" /></svg></span>
                  <span style={{ display: "block", marginTop: "14px", fontSize: "14px", fontWeight: "600", lineHeight: "1.3" }}>{"Pay balance"}</span>
                  <span className="muted" style={{ display: "block", marginTop: "4px", fontSize: "12px" }}>{"$248.75 due"}</span></DcLink>{" "}
                <DcLink href={"/volunteering"} className="tile">
                  <span className="tile-ic">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#4555d9" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></svg></span>
                  <span style={{ display: "block", marginTop: "14px", fontSize: "14px", fontWeight: "600", lineHeight: "1.3" }}>{"Sign up for a shift"}</span>
                  <span className="muted" style={{ display: "block", marginTop: "4px", fontSize: "12px" }}>{"2 open this week"}</span></DcLink>{" "}
                <DcLink href={"/lunch"} className="tile">
                  <span className="tile-ic">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#4555d9" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M7 3v8a3 3 0 0 0 3 3v7M7 3v5m3-5v5m7-5c-2 0-3 2-3 5s1 4 3 4v9" /></svg></span>
                  <span style={{ display: "block", marginTop: "14px", fontSize: "14px", fontWeight: "600", lineHeight: "1.3" }}>{"Order lunch"}</span>
                  <span className="muted" style={{ display: "block", marginTop: "4px", fontSize: "12px" }}>{"Closes Fri at noon"}</span></DcLink>{" "}
                <DcLink href={"/messages"} className="tile">
                  <span className="tile-ic">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#4555d9" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" /></svg></span>
                  <span style={{ display: "block", marginTop: "14px", fontSize: "14px", fontWeight: "600", lineHeight: "1.3" }}>{"Message a teacher"}</span>
                  <span className="muted" style={{ display: "block", marginTop: "4px", fontSize: "12px" }}>{"2 new"}</span></DcLink>{" "}
                <DcLink href={"/registration"} className="tile">
                  <span className="tile-ic">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#4555d9" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M9 11l3 3 8-8" />
                      <path d="M20 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg></span>
                  <span style={{ display: "block", marginTop: "14px", fontSize: "14px", fontWeight: "600", lineHeight: "1.3" }}>{"Register for spring"}</span>
                  <span className="muted" style={{ display: "block", marginTop: "4px", fontSize: "12px" }}>{"Open now"}</span></DcLink>{" "}
                <DcLink href={"/resources/charter-packet"} className="tile">
                  <span className="tile-ic">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#4555d9" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 4v11m-5-5 5 5 5-5M5 20h14" /></svg></span>
                  <span style={{ display: "block", marginTop: "14px", fontSize: "14px", fontWeight: "600", lineHeight: "1.3" }}>{"Charter packet"}</span>
                  <span className="muted" style={{ display: "block", marginTop: "4px", fontSize: "12px" }}>{"For your charter teacher"}</span></DcLink></nav>{" "}
              <h2 style={{ margin: "0 0 14px", fontSize: "18px" }}>{"Needs your attention"}</h2>{" "}
              <section aria-label="To do" className="card" style={{ display: "flex", flexWrap: "wrap", gap: "16px", padding: "20px", marginBottom: "40px" }}>
                <div style={{ flex: "1 1 340px", display: "flex", alignItems: "center", gap: "16px", padding: "16px 18px", borderRadius: "12px", background: "#fff7e6" }}>
                  <div style={{ flex: "1" }}>
                    <p style={{ fontSize: "16px", fontWeight: "600" }}>{"$248.75 due"}</p>
                    <p style={{ marginTop: "4px", fontSize: "14px", color: "#6b4a00" }}>{"Includes 3 make-up shift fees · past due"}</p></div>{" "}
                  <DcLink href={"/payments"} className="btn btn-primary">{"Pay now"}</DcLink></div>{" "}
                <div style={{ flex: "1 1 340px", display: "flex", alignItems: "center", gap: "16px", padding: "16px 18px", borderRadius: "12px", background: "#f3f4f7" }}>
                  <div style={{ flex: "1" }}>
                    <p style={{ fontSize: "16px", fontWeight: "600" }}>{"Spring 2027 registration is open"}</p>
                    <p className="muted" style={{ marginTop: "4px", fontSize: "14px" }}>{"Renew membership, then pick classes"}</p></div>{" "}
                  <DcLink href={"/registration"} className="btn">{"Start"}</DcLink></div></section>{" "}
              {showPromo ? (<>
                <section aria-label="Featured" style={{ position: "relative", overflow: "hidden", marginBottom: "40px", borderRadius: "16px", minHeight: "300px", display: "flex", alignItems: "flex-end", background: "#171a33" }}>
                  <img src={P("img/popcorn.jpg")} alt="Cups of popcorn" style={{ position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover" }} />{" "}
                  <div aria-hidden="true" style={{ position: "absolute", inset: "0", background: "linear-gradient(90deg, rgba(14,16,34,0.88) 0%, rgba(14,16,34,0.7) 45%, rgba(14,16,34,0.15) 100%)" }}></div>{" "}
                  <div style={{ position: "relative", maxWidth: "460px", padding: "40px 40px 32px", color: "#ffffff" }}>
                    <p style={{ fontSize: "13px", fontWeight: "500", color: "#c9cff7" }}>{"Featured event"}</p>{" "}
                    <h2 style={{ marginTop: "8px", fontSize: "32px", letterSpacing: "-0.02em", color: "#ffffff" }}>{"Parent's Night Out"}</h2>{" "}
                    <p style={{ marginTop: "10px", fontSize: "16px", lineHeight: "1.55", color: "#e7e8f2" }}>{"Drop the kids off for dinner, snacks and treats on campus."}</p>{" "}
                    <p style={{ marginTop: "6px", fontSize: "14px", color: "#d3d5e4" }}>{"Sat, Jan 9 · 4:00 – 7:00 PM · $25 per student"}</p>{" "}
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "22px" }}>
                      <DcLink href={"/events"} className="btn" style={{ background: "#ffffff", borderColor: "#ffffff", color: "#171a33" }}>{"Register"}</DcLink>
                      <DcLink href={"/events"} className="btn" style={{ background: "transparent", borderColor: "rgba(255,255,255,0.5)", color: "#ffffff" }}>{"All events"}</DcLink></div>{" "}
                    <div aria-hidden="true" style={{ display: "flex", gap: "6px", marginTop: "24px" }}>
                      <span style={{ width: "18px", height: "6px", borderRadius: "999px", background: "#ffffff" }}></span>
                      <span style={{ width: "6px", height: "6px", borderRadius: "999px", background: "rgba(255,255,255,0.45)" }}></span>
                      <span style={{ width: "6px", height: "6px", borderRadius: "999px", background: "rgba(255,255,255,0.45)" }}></span></div></div>{" "}
                  <button aria-label="Hide this promo" onClick={hidePromo} style={{ position: "absolute", top: "14px", right: "14px", width: "36px", height: "36px", borderRadius: "999px", border: "none", background: "rgba(255,255,255,0.85)", font: "500 18px Inter, sans-serif", color: "#3d4256", cursor: "pointer" }}>{"×"}</button></section></>) : null}{" "}
              <h2 style={{ margin: "0 0 14px", fontSize: "18px" }}>{"This week"}</h2>{" "}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "24px", alignItems: "flex-start" }}>
                <div style={{ flex: "2 1 560px", minWidth: "0", display: "flex", flexDirection: "column", gap: "24px" }}>
                  <section aria-label="Today" className="card">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "8px" }}>
                      <div>
                        <p className="eyebrow">{"Today"}</p>
                        <h2 style={{ marginTop: "4px", fontSize: "18px", fontWeight: "500" }}>{T(todayTitle)}</h2></div>{" "}
                      <DcLink href={"/schedule"} className="link">{"Full week →"}</DcLink></div>{" "}
                    {L(today).map((c, $index) => (
                      <React.Fragment key={$index}>
                        <DcLink href={R(c?.href)} className="row" style={{ textDecoration: "none", color: "#171a33" }}>
                          <span className="muted" style={{ width: "112px", flex: "none", fontSize: "14px" }}>{T(c?.time)}</span>{" "}
                          <span style={{ flex: "1", fontSize: "16px", fontWeight: "500" }}>{T(c?.name)}
                            {c?.showKid ? (<>
                              <span style={{ marginLeft: "8px", padding: "2px 8px", borderRadius: "999px", background: `${T(c?.kidBg)}`, color: `${T(c?.kidColor)}`, fontSize: "12px", fontWeight: "600" }}>{T(c?.kid)}</span></>) : null}</span>{" "}
                          <span className="muted" style={{ fontSize: "14px" }}>{T(c?.where)}</span></DcLink></React.Fragment>
                    ))}</section>{" "}
                  <section aria-label="Latest from teachers" className="card">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "8px" }}>
                      <div>
                        <p className="eyebrow">{"Latest from teachers"}</p>
                        <h2 style={{ marginTop: "4px", fontSize: "18px", fontWeight: "500" }}>{"Class updates"}</h2></div>{" "}
                      <DcLink href={"/classes"} className="link">{"All updates →"}</DcLink></div>{" "}
                    {L(updates).map((u, $index) => (
                      <React.Fragment key={$index}>
                        <DcLink href={R(u?.href)} style={{ display: "flex", gap: "16px", padding: "16px 0", borderTop: "1px solid #eef0f3", textDecoration: "none", color: "#171a33" }}>
                          <span style={{ width: "40px", height: "40px", flex: "none", borderRadius: "50%", background: `${T(u?.bg)}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: "600", color: `${T(u?.color)}` }}>{T(u?.ini)}</span>{" "}
                          <span style={{ flex: "1" }}>
                            <span className="muted" style={{ display: "block", fontSize: "13px" }}>{T(u?.meta)}</span>
                            <span style={{ display: "block", marginTop: "4px", fontSize: "16px", fontWeight: "600" }}>{T(u?.title)}</span>
                            <span className="muted" style={{ display: "block", marginTop: "4px", fontSize: "15px" }}>{T(u?.body)}</span></span></DcLink></React.Fragment>
                    ))}</section></div>{" "}
                <div style={{ flex: "1 1 300px", minWidth: "0", display: "flex", flexDirection: "column", gap: "24px" }}>
                  <section aria-label="Next shift" className="card">
                    <p className="eyebrow">{"Your next volunteer shift"}</p>{" "}
                    <p style={{ marginTop: "12px", fontSize: "22px", fontWeight: "700", letterSpacing: "-0.01em" }}>{"Lunch Monitor"}</p>{" "}
                    <p style={{ marginTop: "6px", fontSize: "15px", color: "#374151" }}>{"Wed, Jan 6 · 11:45 AM – 1:00 PM"}</p>{" "}
                    <p className="muted" style={{ marginTop: "4px", fontSize: "14px" }}>{"Daniel · reminder set for Jan 3"}</p>{" "}
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "8px", marginTop: "20px" }}>
                      <span style={{ position: "relative", display: "flex", minWidth: "0" }}>
                        <button className="btn" onClick={sh?.calToggle} aria-haspopup="menu" aria-expanded={A(sh?.calOpen)} style={{ width: "100%", boxSizing: "border-box", padding: "0 12px" }}>{T(sh?.calLabel)}</button>{" "}
                        {sh?.calMenu ? (<>
                          <span role="menu" style={{ position: "absolute", zIndex: "30", top: "calc(100% + 6px)", left: "0", width: "220px", padding: "6px", borderRadius: "14px", background: "#ffffff", border: "1px solid #e3e5eb", boxShadow: "0 12px 32px rgba(23,26,51,0.14)", display: "flex", flexDirection: "column" }}>
                            <span style={{ padding: "8px 10px 4px", fontSize: "12px", fontWeight: "600", color: "#555b6c" }}>{"Add to your calendar"}</span>{" "}
                            <DcLink role="menuitem" href={R(sh?.gcal)} target="_blank" rel="noopener" onClick={sh?.calDone} style={{ display: "flex", alignItems: "center", minHeight: "40px", padding: "0 10px", borderRadius: "10px", color: "#171a33", textDecoration: "none", fontSize: "14px" }}>{"Google Calendar ↗"}</DcLink>{" "}
                            <button role="menuitem" onClick={sh?.calIcs} style={{ display: "flex", alignItems: "center", minHeight: "40px", padding: "0 10px", border: "none", borderRadius: "10px", background: "transparent", color: "#171a33", font: "14px Inter, sans-serif", textAlign: "left", cursor: "pointer" }}>{"Apple Calendar"}</button>{" "}
                            <button role="menuitem" onClick={sh?.calIcs} style={{ display: "flex", alignItems: "center", minHeight: "40px", padding: "0 10px", border: "none", borderRadius: "10px", background: "transparent", color: "#171a33", font: "14px Inter, sans-serif", textAlign: "left", cursor: "pointer" }}>{"Outlook"}</button></span></>) : null}</span>{" "}
                      <DcLink href={"/volunteering"} className="btn" style={{ flex: "1 1 0", boxSizing: "border-box", padding: "0 12px" }}>{"Swap"}</DcLink></div>{" "}
                    <div style={{ marginTop: "24px", paddingTop: "20px", borderTop: "1px solid #eef0f3" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}>
                        <span style={{ fontWeight: "600" }}>{"Spring hours"}</span>
                        <span className="muted">{"7.5 of 18"}</span></div>{" "}
                      <div role="img" aria-label="Volunteer hours progress" style={{ marginTop: "10px", height: "8px", borderRadius: "999px", background: "#eceef2", overflow: "hidden" }}>
                        <div style={{ width: "60%", height: "100%", borderRadius: "999px", background: "#5266eb" }}></div></div>{" "}
                      <DcLink href={"/volunteering"} className="link" style={{ display: "inline-block", marginTop: "14px" }}>{"Find a shift →"}</DcLink></div></section>{" "}
                  <section aria-label="Events" className="card">
                    <p className="eyebrow">{"Coming up"}</p>{" "}
                    <div style={{ display: "flex", gap: "14px", marginTop: "16px" }}>
                      <div style={{ width: "52px", flex: "none", textAlign: "center", padding: "8px 0", borderRadius: "12px", background: "#f3f4f7" }}>
                        <p className="muted" style={{ fontSize: "11px", fontWeight: "600" }}>{"JAN"}</p>
                        <p style={{ fontSize: "20px", fontWeight: "700" }}>{"9"}</p></div>{" "}
                      <div>
                        <p style={{ fontSize: "16px", fontWeight: "600" }}>{"Parent's Night Out"}</p>
                        <p className="muted" style={{ marginTop: "2px", fontSize: "14px" }}>{"Sat · 4:00 – 7:00 PM · $25 per student"}</p>
                        <DcLink href={"/events"} className="link" style={{ display: "inline-block", marginTop: "6px" }}>{"Register →"}</DcLink></div></div>{" "}
                    <div style={{ display: "flex", gap: "14px", marginTop: "20px" }}>
                      <div style={{ width: "52px", flex: "none", textAlign: "center", padding: "8px 0", borderRadius: "12px", background: "#f3f4f7" }}>
                        <p className="muted" style={{ fontSize: "11px", fontWeight: "600" }}>{"JAN"}</p>
                        <p style={{ fontSize: "20px", fontWeight: "700" }}>{"12"}</p></div>{" "}
                      <div>
                        <p style={{ fontSize: "16px", fontWeight: "600" }}>{"Campus tour"}</p>
                        <p className="muted" style={{ marginTop: "2px", fontSize: "14px" }}>{"Tue · 10:00 AM"}</p></div></div></section>{" "}
                  <section aria-label="Quick links" className="card" style={{ padding: "20px 28px" }}>
                    <p className="eyebrow" style={{ marginBottom: "4px" }}>{"Quick links"}</p>{" "}
                    {L(links).map((l, $index) => (
                      <React.Fragment key={$index}>
                        <DcLink href={R(l?.href)} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", minHeight: "48px", borderTop: "1px solid #eef0f3", textDecoration: "none", color: "#171a33", fontSize: "15px", fontWeight: "500" }}>{T(l?.label)}
                          <span className="muted" style={{ fontSize: "13px" }}>{T(l?.kind)}</span></DcLink></React.Fragment>
                    ))}</section></div></div>{" "}
              <section aria-label="Get involved" style={{ marginTop: "48px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "14px" }}>
                  <h2 style={{ fontSize: "18px" }}>{"Get involved"}</h2>
                  <DcLink href={"/resources"} className="link">{"See all →"}</DcLink></div>{" "}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "20px" }}>
                  <article style={{ background: "#ffffff", border: "1px solid #e3e5eb", borderRadius: "14px", overflow: "hidden", display: "flex", flexDirection: "column" }}>
                    <img src={P("img/plant.jpg")} alt="Hands holding a young plant" style={{ aspectRatio: "16 / 9", display: "block", width: "100%", objectFit: "cover" }} />
                    <div style={{ flex: "1", display: "flex", flexDirection: "column", alignItems: "flex-start", padding: "18px 20px 20px" }}>
                      <p style={{ fontSize: "16px", fontWeight: "500" }}>{"Parent Participation"}</p>
                      <p className="muted" style={{ marginTop: "4px", fontSize: "14px" }}>{"18 hours a semester, your way"}</p>
                      <DcLink href={"/volunteering"} className="btn" style={{ marginTop: "16px", minHeight: "40px", padding: "0 16px", fontSize: "14px", textDecoration: "none" }}>{"Sign up for a shift →"}</DcLink></div></article>{" "}
                  <article style={{ background: "#ffffff", border: "1px solid #e3e5eb", borderRadius: "14px", overflow: "hidden", display: "flex", flexDirection: "column" }}>
                    <img src={P("img/drawing.jpg")} alt="A student drawing at her desk in class" style={{ aspectRatio: "16 / 9", display: "block", width: "100%", objectFit: "cover" }} />
                    <div style={{ flex: "1", display: "flex", flexDirection: "column", alignItems: "flex-start", padding: "18px 20px 20px" }}>
                      <p style={{ fontSize: "16px", fontWeight: "500" }}>{"Class Registration"}</p>
                      <p className="muted" style={{ marginTop: "4px", fontSize: "14px" }}>{"Spring 2027 is open"}</p>
                      <DcLink href={"/registration"} className="btn" style={{ marginTop: "16px", minHeight: "40px", padding: "0 16px", fontSize: "14px", textDecoration: "none" }}>{"Register for spring →"}</DcLink></div></article>{" "}
                  <article style={{ background: "#ffffff", border: "1px solid #e3e5eb", borderRadius: "14px", overflow: "hidden", display: "flex", flexDirection: "column" }}>
                    <img src={P("img/balloons.jpg")} alt="Colorful balloons" style={{ aspectRatio: "16 / 9", display: "block", width: "100%", objectFit: "cover" }} />
                    <div style={{ flex: "1", display: "flex", flexDirection: "column", alignItems: "flex-start", padding: "18px 20px 20px" }}>
                      <p style={{ fontSize: "16px", fontWeight: "500" }}>{"Events"}</p>
                      <p className="muted" style={{ marginTop: "4px", fontSize: "14px" }}>{"Parent’s Night Out, tours and more"}</p>
                      <DcLink href={"/events"} className="btn" style={{ marginTop: "16px", minHeight: "40px", padding: "0 16px", fontSize: "14px", textDecoration: "none" }}>{"See events →"}</DcLink></div></article></div></section></main></div></div></div>
      </div>
    );
  }
}
