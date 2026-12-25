'use client';
// Class registration. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';
import Explain from '@/components/Explain';
import KidSwitch from '@/components/KidSwitch';
import { dayText, dateById } from '@/lib/co-op-dates';
import { billSchool, catalogOf, fallAgain, gradeText, overlaps, paidBySchool, periodsOn, pickedClasses, regBill, regIsOpen, regOf, regSetup, schoolOf, seatsLeft, togglePick, trackOf, tracksOf } from '@/lib/spring-catalog';
import { heldBack } from '@/lib/approval';
import { inDemo } from '@/lib/demo';
import { DAYS, kidOf, kidsOf } from '@/lib/timetable';
import { bill, money } from '@/lib/family-bill';
import { coop } from '@/lib/data';
import { OFFICE } from '@/lib/routes';
import { StepTrail } from '@/lib/step-trail';
import { hoursOf, myShifts } from '@/lib/shifts';
import { listNames } from '@/lib/who';
import Sidebar from '@/components/shell/Sidebar';
import TopBar from './TopBar';
import { Icon, ICONS } from '@/components/ui';

class Component extends DCLogic {
constructor(p) { super(p); this.state = { day: 1, gradeOnly: true, swap: null, asking: {}, shown: [] }; }
title = React.createRef();
// The step and the child, so Back returns to the same child's classes.
componentDidMount() { super.componentDidMount(); this.trail = new StepTrail((v) => { const [n, ...name] = v.split('-'), kid = name.join('-'); this.share(d => ({ ...(kidsOf(d).some(k => k.name === kid) ? { kid } : {}), reg: { ...regOf(d), step: this.ready[+n] ? +n : 1 } })); this.top(); }); }
componentWillUnmount() { super.componentWillUnmount(); this.trail.stop(); }
top() { this.setState({ swap: null }); requestAnimationFrame(() => { this.title.current?.focus(); window.scrollTo(0, 0); }); }
// Choices are kept in the shared store, so "Save and finish later" and the payment page both see them.
change(patch) { this.share(d => ({ reg: { ...regOf(d), ...patch } })); }
renderVals() {
const s = this.state, d = this.shared, reg = regOf(d), setup = regSetup(d), kid = kidOf(d), tracks = tracksOf(d);
const picked = pickedClasses(d), b = regBill(d), st = reg.step, held = reg.done ? null : heldBack(d), closed = !reg.done && !held && !regIsOpen(d), going = !reg.done && !held && !closed;
const starts = dateById(d, 'spring');
const checked = reg.read && reg.contacts, hasClass = checked && picked.length > 0, ready = this.ready = [true, checked, hasClass, hasClass], here = st + '-' + kid.name;
// Every child gets one turn: the button goes to the next one with nothing picked, then on to the hours.
const has = (k) => picked.some(p => p.kid === k.name), others = kidsOf(d).filter(k => k.name !== kid.name && !has(k) && !s.shown.includes(k.name)), { again: usual, gone } = fallAgain(d, kid.name), track = trackOf(d);
const onDays = [...new Set(picked.map(p => p.day))].map(i => DAYS[i] + 's');
const go = (n) => () => { if (!ready[n]) return; if (n !== st) this.trail.push(here, n + '-' + kid.name); this.change({ step: n }); this.top(); };
const sel = (on) => ({ on: on ? 'true' : 'false', border: on ? '1px solid #5266eb' : '1px solid #e3e5eb', bg: on ? '#f5f6fe' : '#ffffff', dot: on ? '6px solid #5266eb' : '2px solid #c4c9d4' });
return {
done: reg.done, held, closed, s0: going && st === 0, s1: going && st === 1, s2: going && st === 2, s3: going && st === 3,
kid, starts: starts ? 'Spring classes begin ' + dayText(starts.date) + '.' : '', closes: dayText(setup.closes), membership: money(setup.membership), canCharter: setup.charter,
students: kidsOf(d).map(k => k.name + ' · ' + k.grade).join(', '),
groups: kidsOf(d).map(k => { const mine = picked.filter(p => p.kid === k.name).map(p => { const by = paidBySchool(d, p); return { ...p, by, priceLabel: money(p.price), bill: (e) => { const on = e.target.checked; this.share(x => billSchool(x, k.name, [p.id], on)); } }; }), school = schoolOf(d, k.name), all = mine.length > 0 && mine.every(p => p.by); return { name: k.name, mine, school, all, asking: !!s.asking[k.name] || (!!d.saved && ('school-' + k.name) in d.saved), typed: String((d.saved || {})['school-' + k.name] ?? ''), ask: () => this.setState({ asking: { ...s.asking, [k.name]: true } }), setSchool: (e) => { const v = e.target.value; this.share(x => ({ saved: { ...x.saved, ['school-' + k.name]: v } })); }, billAll: () => this.share(x => billSchool(x, k.name, mine.map(p => p.id), !all)), count: mine.length + (mine.length === 1 ? ' class' : ' classes') }; }),
title: reg.done ? "You're registered for spring" : held === 'waiting' ? 'Waiting for the office' : held ? 'Your family isn’t approved yet' : closed ? 'Registration is closed' : [d.isNew ? 'Start your membership' : 'Renew your membership', "Choose " + kid.name + "'s classes", 'Volunteer hours', 'Review and pay'][st],
swap: s.swap, owed: bill(d).since ? bill(d) : null, hasPicks: has(kid), clearKid: () => { const was = regOf(this.shared).picks; this.change({ picks: { ...was, [kid.name]: [] } }); this.setState({ swap: { text: kid.name + "'s classes are cleared.", undo: () => { this.change({ picks: was }); this.setState({ swap: null }); } } }); },
again: !has(kid) && usual.length ? { days: DAYS.map((day, i) => [day.slice(0, 3), usual.filter(x => x.day === i).map(x => x.name).join(', ')]).filter(x => x[1]), gone: listNames(gone), sum: usual.length + (usual.length === 1 ? ' class' : ' classes') + ' · ' + money(usual.reduce((a, x) => a + x.price, 0)).replace('.00', ''), add: () => { const was = regOf(this.shared).picks; this.change({ picks: { ...was, [kid.name]: usual.map(x => x.id) } }); this.setState({ day: usual[0].day, swap: { text: usual.length + ' classes added for ' + kid.name + '. Switch or remove any of them below.', undo: () => { this.change({ picks: was }); this.setState({ swap: null }); } } }); } } : null,
next: others.length ? { label: 'Next: ' + others[0].name + "'s classes", off: false, go: () => { this.setState({ shown: s.shown.concat(kid.name) }); this.trail.push(here, '1-' + others[0].name); this.share({ kid: others[0].name }); this.top(); } } : { label: has(kid) || !picked.length ? 'Continue' : 'Skip ' + kid.name + "'s classes", off: !hasClass, go: go(2) },
owes: tracks[track === 2 ? 0 : track][0], buyout: track === 2, onDays: listNames(onDays), oneTrack: !(picked.some(p => p.day % 2 === 0) && picked.some(p => p.day % 2 === 1)), signedUp: hoursOf(myShifts(d)), back: going && st > 0 ? () => { if (!this.trail.back()) go(st - 1)(); } : null, contacts: ['em1', 'em2'].map((id, i) => String((d.saved || {})[id] ?? (d.isNew ? '' : coop.family.contacts[i]))).filter(Boolean),
steps: !going ? [] : [d.isNew ? 'Membership' : 'Renew membership', 'Choose classes', 'Volunteer hours', 'Review and pay'].map((l, i) => ({ label: (i < st ? '' : (i + 1) + ' ') + l, off: !ready[i], done: i < st, cur: i === st ? 'step' : 'false', bg: i === st ? '#5266eb' : i < st ? '#e8f5ee' : ready[i] ? '#e6e8ee' : 'transparent', color: i === st ? '#ffffff' : i < st ? '#1f6b45' : '#4d5564', go: go(i) })),
toStep0: go(0), toStep1: go(1), toStep2: go(2), toStep3: go(3), isNew: !!d.isNew, reg, needsBoth: !checked,
set: (k) => (e) => this.change({ [k]: e.target.checked }),
gradeOnly: s.gradeOnly, toggleGrade: () => this.setState({ gradeOnly: !s.gradeOnly }),
tracks: [[false, 'Volunteer', 'Pick shifts that suit you, any time this spring', 0], [true, 'Buy out of shifts', 'Pay instead of volunteering', tracks[2][1]]].map(([out, label, note, fee]) => ({ label: out ? label : label + ' ' + tracks[trackOf({ ...d, reg: { ...reg, track: 1 } })][0], note, fee: money(fee).replace('.00', ''), ...sel(out === (track === 2)), pick: () => this.change({ track: out ? 2 : 1 }) })),
trackName: tracks[track][0], trackFee: money(b.track),
days: DAYS.map((label, i) => ({ label, sel: i === s.day ? 'true' : 'false', bg: i === s.day ? '#ffffff' : 'transparent', pick: () => this.setState({ day: i }) })),
periods: periodsOn(d, s.day).map(p => ({ name: p.label, time: p.time, opts: p.classes.map(x => {
const mine = reg.picks[kid.name] || [], on = mine.includes(x.id), clash = on ? [] : catalogOf(d).filter(o => mine.includes(o.id) && overlaps(o, x)), left = seatsLeft(d, x, kid.name) - (on ? 1 : 0), full = left <= 0 && !on;
return { hide: s.gradeOnly && !on && (kid.level < x.lo || kid.level > x.hi), full, name: x.name, meta: gradeText(x) + ' · ' + x.teacher + ' · ' + (full ? 'full' : left + (left === 1 ? ' spot' : ' spots') + ' left'), price: money(x.price).replace('.00', ''), tag: on ? 'Added' : full ? 'Full' : clash.length ? 'Switch' : 'Add', sel: on ? 'true' : 'false', border: sel(on).border, bg: sel(on).bg, pick: () => { this.share(now => togglePick(now, kid.name, x)); this.setState({ swap: clash.length ? { text: x.name + ' replaced ' + clash.map(o => o.name).join(' and ') + ' at that time.', undo: () => { this.change({ picks: { ...regOf(this.shared).picks, [kid.name]: mine } }); this.setState({ swap: null }); } } : null }); } };
}).filter(o => !o.hide) })).filter(p => p.opts.length),
countLabel: picked.length + (picked.length === 1 ? ' class' : ' classes'),
total: money(b.classes), extras: money(b.extras), toCharter: b.toCharter ? '−' + money(b.toCharter) : null, schools: [...new Set(picked.map(p => paidBySchool(d, p)).filter(Boolean))].join(' and '), stepCount: 'Step ' + (st + 1) + ' of 4', grand: money(b.total)
};
}
}

export default class Registration extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { held, title, steps, s0, toStep1, s1, tracks, toStep2, s2, days, periods, countLabel, total, closed, kid, starts, closes, membership, canCharter, students, groups, toStep3, s3, trackName, trackFee, extras, grand, done, reg, set, needsBoth, gradeOnly, toggleGrade, toCharter, isNew, swap, owed, clearKid, hasPicks, again, next, owes, onDays, oneTrack, signedUp, back, schools, stepCount, contacts } = vals;
    return (
      <div className="b-Registration" style={{ display: 'contents' }}>
      <div style={{ minHeight: "100vh", background: "#f3f4f7" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "stretch", minHeight: "inherit" }}>
          <Sidebar active={"registration"} />{" "}
          <div style={{ flex: "999 1 640px", minWidth: "0" }}>
            <TopBar />{" "}
            <main style={{ maxWidth: "1040px", margin: "0 auto", padding: "40px 40px 64px" }}>
              {back ? <button type="button" className="link reg-back" onClick={back}><Icon d={ICONS.left} size={16} className="ic-back" />{"Back"}</button> : null}
              <h1 ref={this.title} tabIndex={-1} style={{ outline: "none", fontSize: "28px", fontWeight: "500", letterSpacing: "-0.015em" }}>{T(title)}</h1>{" "}
              <p className="muted" style={{ marginTop: "8px", fontSize: "16px" }}>{"Spring 2027 registration"}</p>{" "}
              {steps.length ? <p className="reg-count muted">{stepCount}</p> : null}
              <ol aria-label="Steps" className="reg-steps" style={{ listStyle: "none", margin: "28px 0 0", padding: "0", display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {L(steps).map((st, $index) => (
                  <React.Fragment key={$index}>
                    <li>
                      <button onClick={st?.go} className="reg-step" data-done={st.done || undefined} disabled={st?.off} aria-current={A(st?.cur)} style={{ display: "flex", alignItems: "center", gap: "8px", height: "40px", padding: "0 14px", border: "none", borderRadius: "999px", background: `${T(st?.bg)}`, color: `${T(st?.color)}`, font: "600 14px Inter, sans-serif", cursor: "pointer" }}>{st.done ? <Icon d={ICONS.tick} size={14} strokeWidth={2.6} /> : null}{T(st?.label)}</button></li></React.Fragment>
                ))}</ol>{" "}
              {held ? (
                <section className="card" style={{ maxWidth: "640px", marginTop: "28px" }}>
                  <h2 style={{ fontSize: "18px" }}>{held === "waiting" ? "The office is looking over your details" : "The office couldn't approve your family yet"}</h2>{" "}
                  <p className="muted" style={{ marginTop: "6px", fontSize: "15px" }}>{held === "waiting" ? "They approve new families before registration. You'll get a notification here when you can choose classes. Until then, you can pick a volunteer shift." : "Send them a message and they'll help you sort it out."}</p>{" "}
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "20px" }}>
                    {held === "waiting" ? <DcLink href={"/volunteering"} className="btn btn-primary">{"Find a volunteer shift"}</DcLink> : null}
                    <DcLink href={OFFICE} className={held === "waiting" ? "btn" : "btn btn-primary"}>{"Message the office"}</DcLink></div>
                  {inDemo ? null : <p className="muted" style={{ marginTop: "20px", fontSize: "14px" }}>{"Trying the prototype? "}<DcLink href={"/admin?view=families"} className="link">{"Approve this family in Admin"}</DcLink></p>}</section>) : null}{" "}
              {closed ? (
                <section className="card" style={{ maxWidth: "640px", marginTop: "28px" }}>
                  <h2 style={{ fontSize: "18px" }}>{"Spring registration isn't open right now"}</h2>{" "}
                  <p className="muted" style={{ marginTop: "6px", fontSize: "15px" }}>{"Anything you picked is saved. Message the office if you still need a place in a class."}</p>{" "}
                  <DcLink href={OFFICE} className="btn btn-primary" style={{ marginTop: "20px" }}>{"Message the office"}</DcLink></section>) : null}{" "}
              {done ? (
                <section className="card" style={{ maxWidth: "640px", marginTop: "28px" }}>
                  <p className="muted" style={{ fontSize: "15px" }}>{"Your payment is in and every class below has a place saved. "}{starts}</p>{" "}
                  {L(groups).filter((g) => g.mine.length).map((g) => (
                    <div key={g.name} style={{ marginTop: "20px" }}>
                      <h2 style={{ fontSize: "18px", marginBottom: "8px" }}>{g.name + "'s spring 2027"}</h2>
                      {g.mine.map((p) => (
                        <div className="line" key={p.id}>
                          <span>{p.name}</span>
                          <span className="muted">{p.when + (p.by ? " · paid by " + p.by : "")}</span></div>
                      ))}</div>
                  ))}{" "}
                  <DcLink href={"/schedule?term=spring"} className="btn btn-primary" style={{ marginTop: "20px" }}>{"See the spring schedule"}</DcLink></section>) : null}{" "}
              {owed && (s0 || s3) ? <p style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px 12px", boxSizing: "border-box", maxWidth: s0 ? "698px" : "none", marginTop: "28px", padding: "14px 18px", borderRadius: "12px", background: "#fff7e6", border: "1px solid #f6e3b8", color: "#6b4a00", fontSize: "15px" }}><span style={{ flex: "1 1 240px" }}>{"You also have " + money(owed.due) + " due from fall. It isn't part of this total."}</span><DcLink href={"/payments"} style={{ display: "inline-flex", alignItems: "center", minHeight: "44px", fontWeight: "600", color: "#6b4a00" }}>{"See and pay"}</DcLink></p> : null}{" "}
              {s0 ? (<>
                <section className="card" style={{ maxWidth: "640px", marginTop: "28px" }}>
                  <h2 style={{ fontSize: "18px" }}>{"Family membership, 2026–27"}</h2>{" "}
                  <p className="muted" style={{ marginTop: "6px", fontSize: "15px" }}>{"One membership covers every student in the family for the school year. Registration closes " + closes + "."}</p>{" "}
                  <div className="line" style={{ marginTop: "20px" }}>
                    <span>{"Membership fee"}</span>
                    <span>{membership}</span></div>{" "}
                  <div className="line">
                    <span>{"Students"}</span>
                    <span style={{ textAlign: "right", textWrap: "balance" }}>{students}</span></div>{" "}
                  <label style={{ display: "flex", alignItems: "center", gap: "12px", minHeight: "52px", marginTop: "8px", fontSize: "15px" }}>
                    <input type="checkbox" checked={reg.read} onChange={set("read")} style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} />{"I've read the 2026–27 membership handbook"}</label>
                  <DcLink href={"/resources/handbook"} className="link reg-under">{"Read the handbook"}</DcLink>{" "}
                  <label style={{ display: "flex", alignItems: "center", gap: "12px", minHeight: "52px", fontSize: "15px" }}>
                    <input type="checkbox" checked={reg.contacts} onChange={set("contacts")} style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} />{"Our emergency contacts are up to date"}</label>
                  <div className="reg-under muted" style={{ fontSize: "14px", lineHeight: "1.6" }}>{contacts.map((c) => <p key={c}>{c}</p>)}<DcLink href={"/account"} className="link">{"Change contacts"}</DcLink></div>
                  {needsBoth ? <p className="muted" style={{ marginTop: "20px", fontSize: "14px" }}>{isNew && reg.contacts ? "Check the handbook box to continue." : "Check both boxes to continue."}</p> : null}
                  <div className="phone-bar" style={{ marginTop: needsBoth ? "10px" : "20px" }}><button className="btn btn-primary" onClick={toStep1} disabled={needsBoth} style={{ minHeight: "52px", fontSize: "16px" }}>{"Continue"}</button></div></section></>) : null}{" "}
              {s1 ? (<>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "24px", alignItems: "flex-start", marginTop: "28px" }}>
                  <div style={{ flex: "2 1 560px", minWidth: "0" }}>
                    <div style={{ marginBottom: "16px" }}><KidSwitch /></div>
{again ? <div className="card" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px 20px", marginBottom: "16px", padding: "18px 20px" }}><div style={{ flex: "1 1 260px" }}><p style={{ fontSize: "16px", fontWeight: "600" }}>{"Same classes as this fall?"}</p><p className="muted" style={{ marginTop: "2px", fontSize: "14px" }}>{again.sum}</p><dl className="reg-again">{again.days.map(([day, names]) => <div key={day}><dt>{day}</dt><dd>{names}</dd></div>)}</dl>{again.gone ? <p className="muted" style={{ marginTop: "6px", fontSize: "14px" }}>{"Not offered or full this spring: " + again.gone + "."}</p> : null}</div><button className="btn" onClick={again.add}>{"Add them for " + kid.name}</button></div> : null}
                    <div role="status">{swap ? <p style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 16px", marginBottom: "16px", padding: "10px 16px", borderRadius: "12px", background: "#e8f5ee", color: "#14532d", fontSize: "15px" }}><span style={{ flex: "1 1 200px" }}>{swap.text}</span><button className="btn" onClick={swap.undo}>{"Undo"}</button></p> : null}</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
                      <div role="group" aria-label="Day" className="reg-days" style={{ display: "flex", padding: "4px", borderRadius: "14px", background: "#eceef2" }}>
                        {L(days).map((d, $index) => (
                          <button key={$index} aria-pressed={A(d?.sel)} aria-label={d.label} onClick={d?.pick} style={{ minHeight: "40px", padding: "0 11px", border: "none", borderRadius: "10px", background: `${T(d?.bg)}`, font: "600 14px Inter, sans-serif", color: "#171a33", cursor: "pointer" }}>{d.label.slice(0, 3)}<span className="reg-day-rest">{d.label.slice(3)}</span></button>
                        ))}</div>{" "}
                      <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", color: "#374151" }}>
                        <input type="checkbox" checked={gradeOnly} onChange={toggleGrade} style={{ width: "18px", height: "18px", accentColor: "#5266eb" }} />{"Only classes for " + kid.grade}</label></div>{" "}
                    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                      {L(periods).map((p, $index) => (
                        <React.Fragment key={$index}>
                          <section className="card" style={{ padding: "20px" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "12px" }}>
                              <h2 style={{ fontSize: "16px", fontWeight: "600" }}>{T(p?.name)}</h2>
                              <span className="muted" style={{ fontSize: "13px" }}>{T(p?.time)}</span></div>{" "}
                            <div className="stack" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "10px" }}>
                              {L(p?.opts).map((o, $index) => (
                                <React.Fragment key={$index}>
                                  <button className="opt" onClick={o?.pick} disabled={o.full} aria-pressed={A(o?.sel)} style={{ border: `${T(o?.border)}`, background: `${T(o?.bg)}` }}>
                                    <span style={{ display: "flex", justifyContent: "space-between", gap: "8px" }}>
                                      <span style={{ fontSize: "15px", fontWeight: "600" }}>{T(o?.name)}</span>
                                      <span style={{ flex: "none", whiteSpace: "nowrap", fontSize: "13px", fontWeight: "600", color: "#3a47b8" }}><span className="muted" style={{ fontWeight: "400" }}>{o.price}</span>{" · "}{T(o?.tag)}</span></span>{" "}
                                    <span style={{ display: "block", marginTop: "4px", fontSize: "13px", color: "#5b6472" }}>{T(o?.meta)}</span></button></React.Fragment>
                              ))}</div></section></React.Fragment>
                      ))}</div></div>{" "}
                  <aside aria-label="Summary" className="card" style={{ flex: "1 1 300px", minWidth: "0", position: "sticky", top: "88px" }}>
                    <h2 style={{ fontSize: "18px", fontWeight: "600" }}>{"Spring classes"}</h2>{" "}
                    <p className="muted" style={{ marginTop: "4px", fontSize: "14px" }}>{T(countLabel)}{" for the family"}</p>{" "}
                    <div style={{ marginTop: "16px" }}>
                      {L(groups).map((g) => (
                        <div key={g.name} style={{ marginBottom: "12px" }}>
                          <p style={{ paddingBottom: "8px", fontSize: "14px", fontWeight: "600" }}>{g.name + " · " + g.count}</p>
                          {g.mine.map((s) => (
                            <div key={s.id} style={{ display: "flex", justifyContent: "space-between", gap: "12px", padding: "10px 0", borderTop: "1px solid #eef0f3", fontSize: "14px" }}>
                              <span>{s.name}</span>
                              <span className="muted" style={{ flex: "none" }}>{s.when}</span></div>
                          ))}</div>
                      ))}</div>{" "}
                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: "16px", paddingTop: "16px", borderTop: "1px solid #e3e5eb", fontSize: "16px", fontWeight: "600" }}>
                      <span>{"Classes so far"}</span>
                      <span>{T(total)}</span></div>{" "}
                    <p className="muted" style={{ marginTop: "6px", fontSize: "13px" }}>{canCharter ? "If a charter school pays for any of these, you choose which ones before you pay." : "You can check everything before you pay."}</p>{" "}
                    <div className="phone-bar" style={{ marginTop: "20px" }}><span className="phone-bar-sum"><small>{countLabel}</small><b>{total}</b></span><button className="btn btn-primary" onClick={next.go} disabled={next.off} style={{ width: "100%", boxSizing: "border-box", minHeight: "52px", fontSize: "16px" }}>{next.label}</button></div>{" "}
                    {hasPicks ? <button type="button" className="btn" onClick={clearKid} style={{ width: "100%", boxSizing: "border-box", marginTop: "8px" }}>{"Clear " + kid.name + "'s classes"}</button> : null}
                    <DcLink href={"/"} className="btn" style={{ width: "100%", boxSizing: "border-box", marginTop: "8px", textDecoration: "none" }}>{"Save and finish later"}</DcLink></aside></div></>) : null}{" "}
              {s2 ? (<>
                <section className="card" style={{ maxWidth: "640px", marginTop: "28px" }}>
                  <h2 style={{ fontSize: "18px" }}>{"Your family owes " + owes + " this spring"}</h2>{" "}
                  <p className="muted" style={{ marginTop: "6px", fontSize: "15px" }}>{"You picked classes on " + onDays + ". " + (oneTrack ? "That's one track, so you owe the lower number of hours." : "That's both tracks, so you owe the hours for both.")}{signedUp ? " You already have " + signedUp + " signed up." : ""}</p>{" "}
                  <Explain ask="What's a track?" topic="tracks"><p>{"The pair of days your students come: Monday and Wednesday, or Tuesday and Thursday. If you change classes, the hours change with them."}</p></Explain>
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "20px" }} role="radiogroup" aria-label="Volunteer hours">
                    {L(tracks).map((k, $index) => (
                      <React.Fragment key={$index}>
                        <button className="opt" onClick={k?.pick} role="radio" tabIndex={B(k?.on) ? 0 : -1} aria-checked={A(k?.on)} style={{ display: "flex", alignItems: "center", gap: "14px", padding: "16px 18px", border: `${T(k?.border)}`, background: `${T(k?.bg)}` }}>
                          <span style={{ width: "18px", height: "18px", flex: "none", borderRadius: "50%", border: `${T(k?.dot)}`, boxSizing: "border-box" }}></span>
                          <span style={{ flex: "1" }}>
                            <span style={{ display: "block", fontWeight: "600" }}>{T(k?.label)}</span>
                            <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{T(k?.note)}</span></span>
                          <span style={{ fontWeight: "600" }}>{T(k?.fee)}</span></button></React.Fragment>
                    ))}</div>{" "}
                  <div className="phone-bar" style={{ marginTop: "20px" }}><button className="btn btn-primary" onClick={toStep3} style={{ minHeight: "52px", fontSize: "16px" }}>{"Continue"}</button></div></section></>) : null}{" "}
              {s3 ? (<>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "24px", alignItems: "flex-start", marginTop: "28px" }}>
                  <section className="card" style={{ flex: "2 1 480px", minWidth: "0" }}>
                    {L(groups).filter((g) => g.mine.length).map((g) => (
                      <div key={g.name} style={{ marginBottom: "20px" }}>
                        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "4px 16px", marginBottom: "8px" }}>
                          <h2 style={{ fontSize: "18px" }}>{g.name + "'s spring 2027"}</h2>
                          {canCharter && g.school && g.mine.length > 1 ? <button className="btn" onClick={g.billAll} style={{ minHeight: "36px", padding: "0 14px", fontSize: "13px" }}>{g.all ? "I'll pay for them all" : "Bill all to " + g.school}</button> : null}</div>
                        {g.mine.map((s) => (
                          <div className="line" key={s.id}>
                            <span style={{ minWidth: "0" }}>{s.name}{" "}
                              <span className="muted" style={{ fontSize: "13px" }}>{"· " + s.when}</span>
                              {canCharter && g.school ? <label style={{ display: "flex", alignItems: "center", gap: "10px", minHeight: "36px", fontSize: "14px", color: "#4d5564" }}>
                                <input type="checkbox" checked={!!s.by} onChange={s.bill} aria-label={"Bill " + s.name + " for " + g.name + " to " + g.school} style={{ width: "18px", height: "18px", flex: "none", accentColor: "#5266eb" }} />{"Bill to " + g.school}</label> : null}</span>
                            <span style={{ flex: "none", textAlign: "right" }}>{s.by ? <><span className="sr-only">{"You pay "}</span>{"$0.00"}<span className="muted" style={{ display: "block", fontSize: "13px" }}>{"School pays " + s.priceLabel}</span></> : s.priceLabel}</span></div>
                        ))}
                        {canCharter && isNew ? (g.asking
                          ? <label className="field" style={{ marginTop: "8px", maxWidth: "360px" }}>{g.name + "'s charter school"}<input className="input" value={g.typed} onChange={g.setSchool} placeholder="Name of the school" autoComplete="off" /></label>
                          : <button className="btn" onClick={g.ask} style={{ minHeight: "40px", marginTop: "8px" }}>{"A charter school pays for some of these"}</button>) : null}</div>
                    ))}{" "}
                    {canCharter ? <Explain ask="How does charter billing work?" topic="charter-billing"><p>{"Tick the classes your charter teacher has approved. The co-op bills the school for those, and they come off your total. You pay for the rest, and for membership."}</p></Explain> : null}
                    <div className="line">
                      <span>{"Family membership"}</span>
                      <span>{membership}</span></div>{" "}
                    <div className="line">
                      <span>{"Volunteer hours · "}{T(trackName)}</span>
                      <span>{T(trackFee)}</span></div>{" "}
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "16px" }}><button className="btn" onClick={toStep1}>{"Change classes"}</button><button className="btn" onClick={toStep2}>{"Change volunteer hours"}</button></div></section>{" "}
                  <aside className="card" style={{ flex: "1 1 300px", minWidth: "0" }}>
                    <h2 style={{ fontSize: "18px" }}>{"Due today"}</h2>{" "}
                    <div className="line" style={{ marginTop: "12px" }}>
                      <span>{"Classes"}</span>
                      <span>{T(total)}</span></div>{" "}
                    {toCharter ? <div className="line">
                      <span>{"Paid by " + schools}</span>
                      <span>{toCharter}</span></div> : null}{" "}
                    <div className="line">
                      <span>{"Membership and volunteer hours"}</span>
                      <span>{T(extras)}</span></div>{" "}
                    <div className="line" style={{ fontSize: "17px", fontWeight: "600" }}>
                      <span>{"Total"}</span>
                      <span>{T(grand)}</span></div>{" "}
                    <div className="phone-bar" style={{ marginTop: "16px" }}><span className="phone-bar-sum"><small>{"Due today"}</small><b>{grand}</b></span><DcLink href={"/payments/checkout?for=registration"} className="btn btn-primary" style={{ boxSizing: "border-box", width: "100%", minHeight: "52px", fontSize: "16px", textDecoration: "none" }}>{"Continue to payment"}</DcLink></div></aside></div></>) : null}</main></div></div></div>
      </div>
    );
  }
}
