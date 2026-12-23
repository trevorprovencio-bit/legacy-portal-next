'use client';
// Events. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';
import Sidebar from '@/components/shell/Sidebar';
import TopBar from './TopBar';

class Component extends DCLogic {
constructor(p) { super(p); this.state = { sel: 1, filter: 'all', going: {}, sub: false }; }
renderVals() {
const s = this.state;
const E = [
{ id: 0, mon: 'JAN', day: '6', name: 'Spring classes begin', when: 'Wed · all day', tag: 'Campus', group: 'campus', long: 'Wednesday, Jan 6', about: 'First day of the spring semester. Drop-off opens at 8:30 AM. Check your schedule for room changes.', reg: false },
{ id: 1, mon: 'JAN', day: '9', name: "Parent's Night Out", when: 'Sat · 4:00 – 7:00 PM · $25', tag: 'Featured event', group: 'family', long: 'Saturday, Jan 9 · 4:00 – 7:00 PM · Main hall', about: 'Drop the kids off for dinner, snacks, a movie and crafts on campus, run by our high school volunteers. Pizza and popcorn included. Pick-up is by 7:00 PM.', reg: true, cta: 'Register · $25', price: '$25 per student, added to your balance', done: '$25 was added to your balance. Pick-up is by 7:00 PM.', photo: true },
{ id: 2, mon: 'JAN', day: '12', name: 'Campus tour for new families', when: 'Tue · 10:00 AM', tag: 'Campus', group: 'campus', long: 'Tuesday, Jan 12 · 10:00 – 11:00 AM', about: 'Know a family thinking about Cedar Grove? Invite them to tour classrooms and meet teachers. Tours start at the front desk.', reg: true, cta: 'RSVP', price: 'Free', done: "We'll see you at the front desk at 10:00 AM." },
{ id: 3, mon: 'JAN', day: '15', name: 'Spring registration closes', when: 'Fri · 11:59 PM', tag: 'Deadline', group: 'deadline', long: 'Friday, Jan 15 · 11:59 PM', about: "Finish renewing your membership and choosing classes before registration closes. Classes with open seats stay open after that.", reg: false },
{ id: 4, mon: 'JAN', day: '25', name: 'Martial arts belt check', when: 'Mon · 2:00 PM', tag: 'Family event', group: 'family', long: 'Monday, Jan 25 · 2:00 – 3:00 PM · Gym', about: 'Families are welcome to watch Beginner Martial Arts students test for their first belt.', reg: false },
{ id: 5, mon: 'FEB', day: '11', name: 'Valentine craft day', when: 'Thu · during lunch', tag: 'Family event', group: 'family', long: 'Thursday, Feb 11 · 12:05 – 12:50 PM · Patio', about: 'Kids make cards for friends and family. All supplies provided. Parent helpers welcome.', reg: true, cta: 'Volunteer to help', price: 'Counts as 1 volunteer hour', done: "Thanks! It's on your volunteer list." },
{ id: 6, mon: 'FEB', day: '19', name: 'PPC hours check-in', when: 'Fri · deadline', tag: 'Deadline', group: 'deadline', long: 'Friday, Feb 19', about: 'Coordinators check that every family has at least 6 spring hours signed up. Sign up for shifts before then to avoid make-up fees.', reg: false }
];
const chips = [['all', 'All'], ['family', 'Family events'], ['campus', 'Campus'], ['deadline', 'Deadlines']];
const list = E.filter(e => s.filter === 'all' || e.group === s.filter);
const ev = E[s.sel];
const g = !!s.going[ev.id];
return {
chips: chips.map(([k, label]) => ({ label, on: s.filter === k ? 'true' : 'false', bg: s.filter === k ? '#171a33' : '#ffffff', line: s.filter === k ? '#171a33' : '#d5d9e0', color: s.filter === k ? '#ffffff' : '#171a33', pick: () => this.setState({ filter: k }) })),
list: list.map(e => ({ ...e, going: !!s.going[e.id], cur: e.id === s.sel ? 'true' : 'false', bg: e.id === s.sel ? '#f5f6fe' : '#ffffff', pick: () => this.setState({ sel: e.id }) })),
empty: list.length === 0,
ev, hasPhoto: !!ev.photo,
canRegister: ev.reg && !g, registered: ev.reg && g, infoOnly: !ev.reg,
register: () => this.setState({ going: { ...s.going, [ev.id]: true } }),
undo: () => this.setState({ going: { ...s.going, [ev.id]: false } }),
subLabel: s.sub ? 'Added to your calendar ✓' : 'Add all to my calendar', subscribe: () => this.setState({ sub: true })
};
}
}

export default class Events extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { subscribe, subLabel, chips, list, empty, hasPhoto, ev, canRegister, register, registered, undo, infoOnly } = vals;
    return (
      <div className="b-Events" style={{ display: 'contents' }}>
      <div style={{ minHeight: "1040px", background: "#f3f4f7" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "stretch", minHeight: "inherit" }}>
          <Sidebar active={"home"} />{" "}
          <div style={{ flex: "999 1 640px", minWidth: "0" }}>
            <TopBar />{" "}
            <main style={{ maxWidth: "1040px", margin: "0 auto", padding: "40px 40px 64px" }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "16px" }}>
                <div>
                  <p className="eyebrow">{"Winter 2027"}</p>
                  <h1 style={{ marginTop: "8px", fontSize: "28px", fontWeight: "500", letterSpacing: "-0.015em" }}>{"Events"}</h1></div>{" "}
                <button className="btn" onClick={subscribe}>{T(subLabel)}</button></div>{" "}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "24px" }}>
                {L(chips).map((c, $index) => (
                  <React.Fragment key={$index}>
                    <button className="chip" onClick={c?.pick} aria-pressed={A(c?.on)} style={{ background: `${T(c?.bg)}`, borderColor: `${T(c?.line)}`, color: `${T(c?.color)}` }}>{T(c?.label)}</button></React.Fragment>
                ))}</div>{" "}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "24px", alignItems: "flex-start", marginTop: "24px" }}>
                <section aria-label="Upcoming" className="card" style={{ flex: "1 1 340px", minWidth: "0", padding: "8px 0" }}>
                  {L(list).map((e, $index) => (
                    <React.Fragment key={$index}>
                      <button onClick={e?.pick} aria-current={A(e?.cur)} style={{ display: "flex", alignItems: "center", gap: "16px", width: "100%", padding: "14px 24px", border: "none", background: `${T(e?.bg)}`, font: "inherit", color: "#171a33", textAlign: "left", cursor: "pointer" }}>
                        <span style={{ width: "52px", flex: "none", textAlign: "center", padding: "6px 0", borderRadius: "12px", background: "#ffffff", border: "1px solid #e3e5eb" }}>
                          <span className="muted" style={{ display: "block", fontSize: "11px", fontWeight: "600" }}>{T(e?.mon)}</span>
                          <span style={{ display: "block", fontSize: "20px", fontWeight: "600" }}>{T(e?.day)}</span></span>{" "}
                        <span style={{ flex: "1", minWidth: "0" }}>
                          <span style={{ display: "block", fontSize: "15px", fontWeight: "600" }}>{T(e?.name)}</span>
                          <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{T(e?.when)}</span></span>{" "}
                        {e?.going ? (<>
                          <span style={{ fontSize: "12px", fontWeight: "600", color: "#1d6b3a" }}>{"Going"}</span></>) : null}</button></React.Fragment>
                  ))}{" "}
                  {empty ? (<>
                    <p className="muted" style={{ padding: "24px" }}>{"Nothing in this group yet."}</p></>) : null}</section>{" "}
                <section aria-label="Event details" className="card" style={{ flex: "2 1 460px", minWidth: "0", padding: "0", overflow: "hidden" }}>
                  {hasPhoto ? (<>
                    <img src={P("img/popcorn.jpg")} alt="Cups of popcorn" style={{ display: "block", width: "100%", height: "220px", objectFit: "cover" }} /></>) : null}{" "}
                  <div style={{ padding: "28px 32px 32px" }}>
                    <p className="eyebrow">{T(ev?.tag)}</p>{" "}
                    <h2 style={{ marginTop: "8px", fontSize: "26px", letterSpacing: "-0.015em" }}>{T(ev?.name)}</h2>{" "}
                    <p style={{ marginTop: "8px", fontSize: "16px", color: "#374151" }}>{T(ev?.long)}</p>{" "}
                    <p style={{ marginTop: "16px", maxWidth: "560px", fontSize: "15px", lineHeight: "1.6", color: "#374151" }}>{T(ev?.about)}</p>{" "}
                    {canRegister ? (<>
                      <div style={{ marginTop: "24px", padding: "20px", borderRadius: "12px", background: "#f3f4f7" }}>
                        <p style={{ fontSize: "15px", fontWeight: "600" }}>{"Who's coming?"}</p>{" "}
                        <label style={{ display: "flex", alignItems: "center", gap: "12px", minHeight: "48px", fontSize: "15px" }}>
                          <input type="checkbox" defaultChecked={true} style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} />{"Lucy · 2nd grade"}</label>{" "}
                        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px", marginTop: "8px" }}>
                          <button className="btn btn-primary" onClick={register}>{T(ev?.cta)}</button>{" "}
                          <span className="muted" style={{ fontSize: "14px" }}>{T(ev?.price)}</span></div></div></>) : null}{" "}
                    {registered ? (<>
                      <div style={{ marginTop: "24px", padding: "20px", borderRadius: "12px", background: "#e7f6ec", color: "#1d4d2f" }}>
                        <p style={{ fontSize: "15px", fontWeight: "600" }}>{"You're signed up."}</p>{" "}
                        <p style={{ marginTop: "4px", fontSize: "14px" }}>{T(ev?.done)}</p>{" "}
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "12px" }}>
                          <DcLink href={"/payments"} className="btn" style={{ background: "#ffffff" }}>{"View balance"}</DcLink>
                          <button className="btn" style={{ background: "#ffffff" }} onClick={undo}>{"Cancel sign-up"}</button></div></div></>) : null}{" "}
                    {infoOnly ? (<>
                      <p className="muted" style={{ marginTop: "24px", fontSize: "14px" }}>{"No sign-up needed. It's on your calendar if you subscribed."}</p></>) : null}</div></section></div></main></div></div></div>
      </div>
    );
  }
}
