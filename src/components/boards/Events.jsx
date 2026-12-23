'use client';
// Events. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';
import { TODAY, coopDates, shortDay, timesOf, weekday } from '@/lib/co-op-dates';
import { kidsOf } from '@/lib/timetable';
import { NIGHT_OUT_PRICE } from '@/lib/family-bill';
import { saveIcs } from '@/lib/files';
import withQuery from '@/components/WithQuery';
import Sidebar from '@/components/shell/Sidebar';
import TopBar from './TopBar';

// What this page adds to the co-op's own dates (co-op-dates.ts), by date id. Links use the same id (?event=pno).
const MORE = {
spring: { tag: 'Campus', group: 'campus' },
pno: { tag: 'Featured event', group: 'family', where: 'Main hall', cost: '$' + NIGHT_OUT_PRICE, about: 'Drop the kids off for dinner, snacks, a movie and crafts on campus, run by our high school volunteers. Pizza and popcorn included. Pick-up is by 7:00 PM.', reg: true, price: '$' + NIGHT_OUT_PRICE + ' per student, added to your balance', photo: true },
tour: { tag: 'Campus', group: 'campus', about: 'Know a family thinking about Cedar Grove? Invite them to tour classrooms and meet teachers. Tours start at the front desk.', reg: true, cta: 'RSVP', price: 'Free', done: "We'll see you at the front desk." },
closes: { about: 'Finish renewing your membership and choosing classes before registration closes.' },
belt: { where: 'Gym', about: 'Families are welcome to watch Beginner Martial Arts students test for their first belt.' },
valentine: { where: 'Patio', about: 'Kids make cards for friends and family. All supplies provided. Parent helpers welcome.', reg: true, cta: 'Volunteer to help', price: 'Counts as 1 volunteer hour', done: "Thanks! It's on your volunteer list." },
hours: { about: 'Coordinators check that every family has at least 6 spring hours signed up. Sign up for shifts before then to avoid make-up fees.' }
};
const PARENTS = [['Daniel', 'Daniel'], ['Rachel', 'Rachel']];

class Component extends DCLogic {
constructor(p) { super(p); this.state = { sel: p.query.event || 'pno', filter: 'all', who: {}, sub: false }; }
renderVals() {
const s = this.state;
const E = coopDates(this.shared).filter(x => x.type !== 'off' && x.date > TODAY).map(x => {
const m = MORE[x.id] || {}, day = weekday(x.date), time = x.time || 'All day';
return { group: x.type === 'deadline' ? 'deadline' : 'family', tag: x.type === 'deadline' ? 'Deadline' : 'Family event', reg: false, about: x.about || 'Added by the co-op office. More details to come.', ...m, id: x.id, date: x, mon: shortDay(x.date).slice(0, 3).toUpperCase(), day: shortDay(x.date).slice(4), name: x.title, when: [day.slice(0, 3), time, m.cost].filter(Boolean).join(' · '), long: [day + ', ' + shortDay(x.date), time, m.where].filter(Boolean).join(' · ') };
});
const chips = [['all', 'All'], ['family', 'Family events'], ['campus', 'Campus'], ['deadline', 'Deadlines']];
const list = E.filter(e => s.filter === 'all' || e.group === s.filter);
const ev = E.find(e => e.id === s.sel) || E[0] || { id: '', reg: false, name: 'No events yet' };
const going = (i) => (this.shared.going || {})[i] || [];
const names = going(ev.id), g = names.length > 0;
const people = ev.id === 'pno' ? kidsOf(this.shared).map(k => [k.name, k.name + ' · ' + k.grade]) : PARENTS, chosen = people.map(([n], i) => n).filter((n, i) => (s.who[ev.id + n] === undefined ? i === 0 : s.who[ev.id + n]));
const rsvp = (list) => this.share(d => ({ going: { ...d.going, [ev.id]: list } }));
if (ev.id === 'pno') { ev.cta = 'Register · $' + NIGHT_OUT_PRICE * chosen.length; ev.done = '$' + NIGHT_OUT_PRICE * names.length + ' was added to your balance. Pick-up is by 7:00 PM.'; }
return {
chips: chips.map(([k, label]) => ({ label, on: s.filter === k ? 'true' : 'false', bg: s.filter === k ? '#171a33' : '#ffffff', line: s.filter === k ? '#171a33' : '#d5d9e0', color: s.filter === k ? '#ffffff' : '#171a33', pick: () => this.setState({ filter: k, sel: (E.find(e => k === 'all' || e.group === k) || ev).id }) })),
list: list.map(e => ({ ...e, going: going(e.id).length > 0, cur: e.id === s.sel ? 'true' : 'false', bg: e.id === s.sel ? '#f5f6fe' : '#ffffff', pick: () => this.setState({ sel: e.id }) })),
empty: list.length === 0,
ev, hasPhoto: !!ev.photo,
canRegister: ev.reg && !g, registered: ev.reg && g, infoOnly: !ev.reg,
people: people.map(([n, label]) => ({ label, on: chosen.includes(n), toggle: () => this.setState({ who: { ...s.who, [ev.id + n]: !chosen.includes(n) } }) })), noOne: chosen.length === 0,
signedUp: names.join(' and ') + (names.length === 1 ? ' is' : ' are') + ' signed up.', next: ev.id === 'pno' ? ['/payments', 'View balance'] : ev.id === 'valentine' ? ['/volunteering', 'See your shifts'] : null,
register: () => rsvp(chosen), undo: () => rsvp([]),
subLabel: s.sub ? 'Calendar file saved ✓' : 'Add all to my calendar', subscribe: () => { saveIcs(E.map(e => { const t = timesOf(e.date.time) || []; return { uid: 'co-op-' + e.id, title: e.name, date: e.date.date, start: t[0], end: t[1], about: e.about }; }), 'co-op-events.ics'); this.setState({ sub: true }); }
};
}
}

class Events extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { subscribe, subLabel, chips, list, empty, hasPhoto, ev, canRegister, register, registered, undo, infoOnly, people, noOne, signedUp, next } = vals;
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
                        {L(people).map((p) => (
                          <label key={p.label} style={{ display: "flex", alignItems: "center", gap: "12px", minHeight: "48px", fontSize: "15px" }}>
                            <input type="checkbox" checked={p.on} onChange={p.toggle} style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} />{p.label}</label>
                        ))}{" "}
                        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px", marginTop: "8px" }}>
                          <button className="btn btn-primary" onClick={register} disabled={noOne}>{T(ev?.cta)}</button>{" "}
                          <span className="muted" style={{ fontSize: "14px" }}>{T(ev?.price)}</span></div></div></>) : null}{" "}
                    {registered ? (<>
                      <div style={{ marginTop: "24px", padding: "20px", borderRadius: "12px", background: "#e7f6ec", color: "#1d4d2f" }}>
                        <p style={{ fontSize: "15px", fontWeight: "600" }}>{signedUp}</p>{" "}
                        <p style={{ marginTop: "4px", fontSize: "14px" }}>{T(ev?.done)}</p>{" "}
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "12px" }}>
                          {next ? <DcLink href={next[0]} className="btn" style={{ background: "#ffffff" }}>{next[1]}</DcLink> : null}
                          <button className="btn" style={{ background: "#ffffff" }} onClick={undo}>{"Cancel sign-up"}</button></div></div></>) : null}{" "}
                    {infoOnly ? (<>
                      <p className="muted" style={{ marginTop: "24px", fontSize: "14px" }}>{"No sign-up needed. It's on your calendar if you subscribed."}</p></>) : null}</div></section></div></main></div></div></div>
      </div>
    );
  }
}

export default withQuery(Events);
