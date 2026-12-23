'use client';
// Class registration. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';
import { CATALOG, REG_START, TRACKS, pickedClasses, regBill } from '@/lib/spring-catalog';
import { money } from '@/lib/family-bill';
import Sidebar from '@/components/shell/Sidebar';
import TopBar from './TopBar';

class Component extends DCLogic {
constructor(p) { super(p); this.state = { day: 'Tue', gradeOnly: true }; }
// Choices are kept in the shared store, so "Save and finish later" and the payment page both see them.
change(patch) { this.share(d => ({ reg: { ...REG_START, ...d.reg, ...patch } })); }
renderVals() {
const s = this.state, reg = { ...REG_START, ...this.shared.reg };
const picked = pickedClasses(reg), b = regBill(reg), st = reg.step;
const ready = [true, reg.read && reg.contacts, reg.read && reg.contacts, reg.read && reg.contacts && picked.length > 0];
const go = (n) => () => { if (ready[n]) this.change({ step: n }); };
const sel = (on) => ({ on: on ? 'true' : 'false', border: on ? '2px solid #5266eb' : '1px solid #e3e5eb', bg: on ? '#f5f6fe' : '#ffffff', dot: on ? '6px solid #5266eb' : '2px solid #c4c9d4' });
return {
done: reg.done, s0: !reg.done && st === 0, s1: !reg.done && st === 1, s2: !reg.done && st === 2, s3: !reg.done && st === 3,
title: reg.done ? "You're registered for spring" : ['Renew your membership', 'Parent volunteer shifts', "Choose Lucy's classes", 'Review and pay'][st],
steps: reg.done ? [] : ['Renew membership', 'Parent volunteer shifts', 'Choose classes', 'Review and pay'].map((l, i) => ({ label: (i < st ? '✓ ' : (i + 1) + ' ') + l, off: !ready[i], cur: i === st ? 'step' : 'false', bg: i === st ? '#5266eb' : i < st ? '#e8f5ee' : '#e6e8ee', color: i === st ? '#ffffff' : i < st ? '#1f6b45' : '#374151', go: go(i) })),
toStep0: go(0), toStep1: go(1), toStep2: go(2), toStep3: go(3), reg, needsBoth: !ready[1], needsClass: !ready[3],
set: (k) => (e) => this.change({ [k]: e.target.checked }),
gradeOnly: s.gradeOnly, toggleGrade: () => this.setState({ gradeOnly: !s.gradeOnly }),
tracks: TRACKS.map(([label, note, fee], i) => ({ label, note, fee: '$' + fee, ...sel(i === reg.track), pick: () => this.change({ track: i }) })),
trackName: TRACKS[reg.track][0], trackFee: money(b.track),
days: [['Mon', 'Monday'], ['Tue', 'Tuesday'], ['Wed', 'Wednesday'], ['Thu', 'Thursday']].map(([d, label]) => ({ label, sel: d === s.day ? 'true' : 'false', bg: d === s.day ? '#ffffff' : 'transparent', pick: () => this.setState({ day: d }) })),
periods: CATALOG[s.day].map(([name, time, opts], pi) => { const key = s.day + '-' + pi; return { name, time, opts: opts.map((o, i) => { const on = reg.picks[key] === i; return { hide: s.gradeOnly && o.only && !on, name: o.name, meta: (o.only ? o.only + ' · ' : '') + o.teacher + ' · ' + o.spots + (o.spots === 1 ? ' spot' : ' spots') + ' left · $' + o.price, tag: on ? 'Added ✓' : 'Add', sel: on ? 'true' : 'false', border: sel(on).border, bg: sel(on).bg, pick: () => this.change({ picks: { ...reg.picks, [key]: on ? null : i } }) }; }).filter(o => !o.hide) }; }),
picked: picked.map(p => ({ ...p, priceLabel: money(p.price) })), countLabel: picked.length + (picked.length === 1 ? ' class' : ' classes'),
total: money(b.classes), extras: money(b.extras), toCharter: b.toCharter ? '−' + money(b.toCharter) : null, grand: money(b.total)
};
}
}

export default class Registration extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { title, steps, s0, toStep1, s1, tracks, toStep0, toStep2, s2, days, periods, countLabel, picked, total, toStep3, s3, trackName, trackFee, extras, grand, done, reg, set, needsBoth, needsClass, gradeOnly, toggleGrade, toCharter } = vals;
    return (
      <div className="b-Registration" style={{ display: 'contents' }}>
      <div style={{ minHeight: "1280px", background: "#f3f4f7" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "stretch", minHeight: "inherit" }}>
          <Sidebar active={"registration"} />{" "}
          <div style={{ flex: "999 1 640px", minWidth: "0" }}>
            <TopBar />{" "}
            <main style={{ maxWidth: "1040px", margin: "0 auto", padding: "40px 40px 64px" }}>
              <p className="eyebrow">{"Spring 2027 registration"}</p>{" "}
              <h1 style={{ marginTop: "8px", fontSize: "28px", fontWeight: "500", letterSpacing: "-0.015em" }}>{T(title)}</h1>{" "}
              <ol aria-label="Steps" style={{ listStyle: "none", margin: "28px 0 0", padding: "0", display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {L(steps).map((st, $index) => (
                  <React.Fragment key={$index}>
                    <li>
                      <button onClick={st?.go} disabled={st?.off} aria-current={A(st?.cur)} style={{ display: "flex", alignItems: "center", gap: "8px", height: "40px", padding: "0 14px", border: "none", borderRadius: "999px", background: `${T(st?.bg)}`, color: `${T(st?.color)}`, font: "600 14px Inter, sans-serif", cursor: "pointer" }}>{T(st?.label)}</button></li></React.Fragment>
                ))}</ol>{" "}
              {done ? (<>
                <section className="card" style={{ maxWidth: "640px", marginTop: "28px" }}>
                  <h2 style={{ fontSize: "20px" }}>{"Lucy's spring 2027"}</h2>{" "}
                  <p className="muted" style={{ marginTop: "6px", fontSize: "15px" }}>{"Your payment is in and Lucy has a place in each class. Spring classes begin Wed, Jan 6."}</p>{" "}
                  {L(picked).map((p, i) => (
                    <div className="line" key={i}>
                      <span>{p.name}</span>
                      <span className="muted">{p.when}</span></div>
                  ))}{" "}
                  <DcLink href={"/schedule?term=spring"} className="btn btn-primary" style={{ marginTop: "20px" }}>{"See the spring schedule"}</DcLink></section></>) : null}{" "}
              {s0 ? (<>
                <section className="card" style={{ maxWidth: "640px", marginTop: "28px" }}>
                  <h2 style={{ fontSize: "20px" }}>{"Family membership, 2026–27"}</h2>{" "}
                  <p className="muted" style={{ marginTop: "6px", fontSize: "15px" }}>{"One membership covers every student in the family for the school year."}</p>{" "}
                  <div className="line" style={{ marginTop: "20px" }}>
                    <span>{"Membership fee"}</span>
                    <span>{"$150.00"}</span></div>{" "}
                  <div className="line">
                    <span>{"Students"}</span>
                    <span>{"Lucy · 2nd grade"}</span></div>{" "}
                  <label style={{ display: "flex", alignItems: "center", gap: "12px", minHeight: "52px", marginTop: "8px", fontSize: "15px" }}>
                    <input type="checkbox" checked={reg.read} onChange={set("read")} style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} />{"I've read the 2026–27 membership handbook"}</label>{" "}
                  <label style={{ display: "flex", alignItems: "center", gap: "12px", minHeight: "52px", fontSize: "15px" }}>
                    <input type="checkbox" checked={reg.contacts} onChange={set("contacts")} style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} />{"Our emergency contacts are up to date"}</label>{" "}
                  <button className="btn btn-primary" onClick={toStep1} disabled={needsBoth} style={{ marginTop: "20px", minHeight: "52px", fontSize: "16px" }}>{"Renew and continue"}</button>{needsBoth ? <p className="muted" style={{ marginTop: "10px", fontSize: "14px" }}>{"Check both boxes to continue."}</p> : null}</section></>) : null}{" "}
              {s1 ? (<>
                <section className="card" style={{ maxWidth: "640px", marginTop: "28px" }}>
                  <h2 style={{ fontSize: "20px" }}>{"How will your family volunteer?"}</h2>{" "}
                  <p className="muted" style={{ marginTop: "6px", fontSize: "15px" }}>{"Every family helps run the co-op. Pick the commitment that fits your spring."}</p>{" "}
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "20px" }}>
                    {L(tracks).map((k, $index) => (
                      <React.Fragment key={$index}>
                        <button className="opt" onClick={k?.pick} aria-pressed={A(k?.on)} style={{ display: "flex", alignItems: "center", gap: "14px", padding: "16px 18px", border: `${T(k?.border)}`, background: `${T(k?.bg)}` }}>
                          <span style={{ width: "18px", height: "18px", flex: "none", borderRadius: "50%", border: `${T(k?.dot)}`, boxSizing: "border-box" }}></span>
                          <span style={{ flex: "1" }}>
                            <span style={{ display: "block", fontWeight: "600" }}>{T(k?.label)}</span>
                            <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{T(k?.note)}</span></span>
                          <span style={{ fontWeight: "600" }}>{T(k?.fee)}</span></button></React.Fragment>
                    ))}</div>{" "}
                  <div style={{ display: "flex", gap: "8px", marginTop: "20px" }}>
                    <button className="btn" onClick={toStep0}>{"Back"}</button>
                    <button className="btn btn-primary" onClick={toStep2} style={{ minHeight: "52px", fontSize: "16px" }}>{"Continue to classes"}</button></div></section></>) : null}{" "}
              {s2 ? (<>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "24px", alignItems: "flex-start", marginTop: "28px" }}>
                  <div style={{ flex: "2 1 560px", minWidth: "0" }}>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
                      <div role="tablist" aria-label="Day" style={{ display: "flex", padding: "4px", borderRadius: "14px", background: "#eceef2" }}>
                        {L(days).map((d, $index) => (
                          <React.Fragment key={$index}>
                            <button role="tab" aria-selected={A(d?.sel)} onClick={d?.pick} style={{ minHeight: "40px", padding: "0 16px", border: "none", borderRadius: "10px", background: `${T(d?.bg)}`, font: "600 14px Inter, sans-serif", color: "#171a33", cursor: "pointer" }}>{T(d?.label)}</button></React.Fragment>
                        ))}</div>{" "}
                      <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", color: "#374151" }}>
                        <input type="checkbox" checked={gradeOnly} onChange={toggleGrade} style={{ width: "18px", height: "18px", accentColor: "#5266eb" }} />{"Only classes for 2nd grade"}</label></div>{" "}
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
                                  <button className="opt" onClick={o?.pick} aria-pressed={A(o?.sel)} style={{ border: `${T(o?.border)}`, background: `${T(o?.bg)}` }}>
                                    <span style={{ display: "flex", justifyContent: "space-between", gap: "8px" }}>
                                      <span style={{ fontSize: "15px", fontWeight: "600" }}>{T(o?.name)}</span>
                                      <span style={{ flex: "none", whiteSpace: "nowrap", fontSize: "13px", fontWeight: "600", color: "#5266eb" }}>{T(o?.tag)}</span></span>{" "}
                                    <span style={{ display: "block", marginTop: "4px", fontSize: "13px", color: "#5b6472" }}>{T(o?.meta)}</span></button></React.Fragment>
                              ))}</div></section></React.Fragment>
                      ))}</div></div>{" "}
                  <aside aria-label="Summary" className="card" style={{ flex: "1 1 300px", minWidth: "0", position: "sticky", top: "24px" }}>
                    <h2 style={{ fontSize: "18px", fontWeight: "600" }}>{"Lucy's spring classes"}</h2>{" "}
                    <p className="muted" style={{ marginTop: "4px", fontSize: "14px" }}>{T(countLabel)}{" · no time conflicts"}</p>{" "}
                    <div style={{ marginTop: "16px" }}>
                      {L(picked).map((s, $index) => (
                        <React.Fragment key={$index}>
                          <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", padding: "10px 0", borderTop: "1px solid #eef0f3", fontSize: "14px" }}>
                            <span>{T(s?.name)}</span>
                            <span className="muted">{T(s?.when)}</span></div></React.Fragment>
                      ))}</div>{" "}
                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: "16px", paddingTop: "16px", borderTop: "1px solid #e3e5eb", fontSize: "16px", fontWeight: "600" }}>
                      <span>{"Estimated total"}</span>
                      <span>{T(total)}</span></div>{" "}
                    <p className="muted" style={{ marginTop: "6px", fontSize: "13px" }}>{"Charter-funded classes are billed to your school."}</p>{" "}
                    <button className="btn btn-primary" onClick={toStep3} disabled={needsClass} style={{ width: "100%", boxSizing: "border-box", minHeight: "52px", marginTop: "20px", fontSize: "16px" }}>{"Review and pay"}</button>{" "}
                    <DcLink href={"/"} className="btn" style={{ width: "100%", boxSizing: "border-box", marginTop: "8px", textDecoration: "none" }}>{"Save and finish later"}</DcLink></aside></div></>) : null}{" "}
              {s3 ? (<>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "24px", alignItems: "flex-start", marginTop: "28px" }}>
                  <section className="card" style={{ flex: "2 1 480px", minWidth: "0" }}>
                    <h2 style={{ fontSize: "20px" }}>{"Lucy's spring 2027"}</h2>{" "}
                    {L(picked).map((s, $index) => (
                      <React.Fragment key={$index}>
                        <div className="line">
                          <span>{T(s?.name)}{" "}
                            <span className="muted" style={{ fontSize: "13px" }}>{"· "}{T(s?.when)}</span></span>
                          <span>{T(s?.priceLabel)}</span></div></React.Fragment>
                    ))}{" "}
                    <div className="line">
                      <span>{"Family membership"}</span>
                      <span>{"$150.00"}</span></div>{" "}
                    <div className="line">
                      <span>{"Volunteer track · "}{T(trackName)}</span>
                      <span>{T(trackFee)}</span></div>{" "}
                    <button className="btn" onClick={toStep2} style={{ marginTop: "16px" }}>{"Change classes"}</button></section>{" "}
                  <aside className="card" style={{ flex: "1 1 300px", minWidth: "0" }}>
                    <h2 style={{ fontSize: "18px" }}>{"Due today"}</h2>{" "}
                    <div className="line" style={{ marginTop: "12px" }}>
                      <span>{"Classes"}</span>
                      <span>{T(total)}</span></div>{" "}
                    <div className="line">
                      <span>{"Membership and track"}</span>
                      <span>{T(extras)}</span></div>{" "}
                    {toCharter ? <div className="line">
                      <span>{"Billed to your charter school"}</span>
                      <span>{toCharter}</span></div> : null}{" "}
                    <div className="line" style={{ fontSize: "17px", fontWeight: "600" }}>
                      <span>{"Total"}</span>
                      <span>{T(grand)}</span></div>{" "}
                    <label style={{ display: "flex", alignItems: "center", gap: "10px", minHeight: "48px", fontSize: "14px" }}>
                      <input type="checkbox" checked={reg.charter} onChange={set("charter")} style={{ width: "18px", height: "18px", accentColor: "#5266eb" }} />{"Bill charter-funded classes to our school"}</label>{" "}
                    <DcLink href={"/payments/checkout?for=registration"} className="btn btn-primary" style={{ boxSizing: "border-box", width: "100%", minHeight: "52px", marginTop: "8px", fontSize: "16px", textDecoration: "none" }}>{"Continue to payment"}</DcLink></aside></div></>) : null}</main></div></div></div>
      </div>
    );
  }
}
