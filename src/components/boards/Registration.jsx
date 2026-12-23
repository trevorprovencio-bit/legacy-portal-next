'use client';
// Class registration. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';
import Sidebar from '@/components/shell/Sidebar';
import TopBar from './TopBar';

class Component extends DCLogic {
constructor(p) { super(p); this.state = { step: 2, track: 1, day: 'Tue', picks: { 'Tue-0': 0, 'Tue-1': 0, 'Tue-2': 0, 'Tue-3': 0, 'Tue-4': 0 } }; }
renderVals() {
const o = (name, teacher, spots, price) => ({ name, teacher, spots, price });
const data = {
Mon: [['Period 1–2', '8:45 – 10:55', [o('Second Grade', 'Mrs. Bennett', 4, 350), o('Kindergarten Prep', 'Mrs. Lyle', 6, 350)]], ['Period 3', '11:05 – 12:05', [o('Spanish K–2', 'Sra. Ruiz', 3, 175), o('Sign Language', 'Ms. Ford', 8, 175)]], ['Period 4', '12:50 – 1:50', [o('Math Games 1–3', 'Mrs. Patel', 5, 175), o('Lego Engineering', 'Mr. Shaw', 2, 195)]], ['Period 5', '2:00 – 3:00', [o('Beginner Martial Arts', 'Sensei Cole', 6, 185), o('Music & Movement', 'Ms. Park', 9, 175)]]],
Tue: [['Period 1', '8:45 – 9:45', [o('Marine Biology', 'Ms. Claire', 3, 175), o('Rock Hounds Geology', 'Mr. Dunn', 7, 175)]], ['Period 2', '9:55 – 10:55', [o('Kidokinetics Sports Play', 'Coach Dana', 5, 185), o('Little Chefs', 'Mrs. Harper', 1, 210)]], ['Period 3', '11:05 – 12:05', [o('Harmony Grove Ceramics', 'Mrs. Ortiz', 4, 225), o('Puppet Theater', 'Ms. Lane', 6, 175)]], ['Period 4', '12:50 – 1:50', [o('Wonderful World of Bugs', 'Mr. Hale', 6, 175), o('Space Explorers', 'Mr. Reyes', 3, 175)]], ['Period 5', '2:00 – 3:00', [o('Writing Lab', 'Mrs. Kim', 8, 175), o('Board Game Club', 'Mr. Lowe', 10, 150)]]],
Wed: [['Period 1–2', '8:45 – 10:55', [o('Second Grade', 'Mrs. Bennett', 4, 350), o('Kindergarten Prep', 'Mrs. Lyle', 6, 350)]], ['Period 3', '11:05 – 12:05', [o('Countries & Cultures', 'Mrs. Nguyen', 5, 175), o('Pioneer History', 'Mr. Webb', 7, 175)]], ['Period 4', '12:50 – 1:50', [o('Chess4Kidz', 'Mr. Lowe', 9, 175), o('Coding Basics', 'Ms. Ito', 2, 195)]], ['Period 5', '2:00 – 3:00', [o('Art: Drawing & Painting', 'Ms. Rivera', 3, 195), o('Choir', 'Mrs. Day', 12, 150)]]],
Thu: [['Period 2', '9:55 – 10:55', [o('Study Hall', 'Mr. Grant', 15, 125), o('Reading Buddies', 'Mrs. Cho', 6, 150)]], ['Period 3', '11:05 – 12:05', [o('Science Buddies', 'Mr. Hale', 4, 175), o('Nature Journaling', 'Ms. Bloom', 8, 175)]], ['Period 4', '12:50 – 1:50', [o('Homesteading & Gardening', 'Mrs. Avery', 5, 185), o('Sewing Circle', 'Mrs. Grey', 6, 195)]], ['Period 5', '2:00 – 3:00', [o('Creative Storytelling', 'Mrs. Kim', 7, 175), o('Drama Club', 'Ms. Lane', 4, 175)]]]
};
const s = this.state;
const set = (key, i) => this.setState({ picks: { ...s.picks, [key]: s.picks[key] === i ? undefined : i } });
const periods = data[s.day].map(([name, time, opts], pi) => {
const key = s.day + '-' + pi;
return { name, time, opts: opts.map((o, i) => { const sel = s.picks[key] === i; return { name: o.name, meta: o.teacher + ' · ' + o.spots + (o.spots === 1 ? ' spot' : ' spots') + ' left · $' + o.price, tag: sel ? 'Added ✓' : 'Add', sel: sel ? 'true' : 'false', border: sel ? '2px solid #5266eb' : '1px solid #e3e5eb', bg: sel ? '#f5f6fe' : '#ffffff', pick: () => set(key, i) }; }) };
});
const picked = [];
Object.keys(data).forEach(d => data[d].forEach(([n, t, opts], pi) => { const v = s.picks[d + '-' + pi]; if (v != null) picked.push({ name: opts[v].name, price: opts[v].price, when: d + ' · ' + t.split(' ')[0] }); }));
return {
days: ['Mon', 'Tue', 'Wed', 'Thu'].map(d => ({ label: d === 'Tue' ? 'Tuesday' : d === 'Mon' ? 'Monday' : d === 'Wed' ? 'Wednesday' : 'Thursday', sel: d === s.day ? 'true' : 'false', bg: d === s.day ? '#ffffff' : 'transparent', pick: () => this.setState({ day: d }) })),
periods, picked: picked.map(p => ({ ...p, priceLabel: '$' + p.price + '.00' })), count: picked.length,
...(() => {
const st = s.step, go = (n) => () => this.setState({ step: n });
const T = [['12-hour track', 'One parent, about 1 shift a month', '$0'], ['18-hour track', 'Both tracks; most families pick this', '$0'], ['Buy out of shifts', 'Pay instead of volunteering', '$540']];
const sel = (on) => ({ on: on ? 'true' : 'false', border: on ? '2px solid #5266eb' : '1px solid #e3e5eb', bg: on ? '#f5f6fe' : '#ffffff', dot: on ? '6px solid #5266eb' : '2px solid #c4c9d4' });
const classes = picked.reduce((a, p) => a + p.price, 0), extra = 150 + (s.track === 2 ? 540 : 0);
const m = (n) => '$' + n.toLocaleString('en-US') + '.00';
return {
s0: st === 0, s1: st === 1, s2: st === 2, s3: st === 3,
title: ['Renew your membership', 'Parent volunteer shifts', "Choose Lucy's classes", 'Review and pay'][st],
steps: ['Renew membership', 'Parent volunteer shifts', 'Choose classes', 'Review and pay'].map((l, i) => ({ label: (i < st ? '✓ ' : (i + 1) + ' ') + l, cur: i === st ? 'step' : 'false', bg: i === st ? '#5266eb' : i < st ? '#e8f5ee' : '#e6e8ee', color: i === st ? '#ffffff' : i < st ? '#1f6b45' : '#374151', go: go(i) })),
toStep0: go(0), toStep1: go(1), toStep2: go(2), toStep3: go(3),
tracks: T.map(([label, note, fee], i) => ({ label, note, fee, ...sel(i === s.track), pick: () => this.setState({ track: i }) })),
trackName: T[s.track][0], trackFee: T[s.track][2] === '$0' ? '$0.00' : '$540.00',
extras: m(extra), grand: m(classes + extra)
};
})(), total: '$' + picked.reduce((a, p) => a + p.price, 0).toLocaleString('en-US') + '.00'
};
}
}

export default class Registration extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { title, steps, s0, toStep1, s1, tracks, toStep0, toStep2, s2, days, periods, count, picked, total, toStep3, s3, trackName, trackFee, extras, grand } = vals;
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
                      <button onClick={st?.go} aria-current={A(st?.cur)} style={{ display: "flex", alignItems: "center", gap: "8px", height: "40px", padding: "0 14px", border: "none", borderRadius: "999px", background: `${T(st?.bg)}`, color: `${T(st?.color)}`, font: "600 14px Inter, sans-serif", cursor: "pointer" }}>{T(st?.label)}</button></li></React.Fragment>
                ))}</ol>{" "}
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
                    <input type="checkbox" defaultChecked={true} style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} />{"I've read the 2026–27 membership handbook"}</label>{" "}
                  <label style={{ display: "flex", alignItems: "center", gap: "12px", minHeight: "52px", fontSize: "15px" }}>
                    <input type="checkbox" defaultChecked={true} style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} />{"Our emergency contacts are up to date"}</label>{" "}
                  <button className="btn btn-primary" onClick={toStep1} style={{ marginTop: "20px", minHeight: "52px", fontSize: "16px" }}>{"Renew and continue"}</button></section></>) : null}{" "}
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
                        <input type="checkbox" defaultChecked={true} style={{ width: "18px", height: "18px", accentColor: "#5266eb" }} />{"Only classes for 2nd grade"}</label></div>{" "}
                    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                      {L(periods).map((p, $index) => (
                        <React.Fragment key={$index}>
                          <section className="card" style={{ padding: "20px" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "12px" }}>
                              <h2 style={{ fontSize: "16px", fontWeight: "600" }}>{T(p?.name)}</h2>
                              <span className="muted" style={{ fontSize: "13px" }}>{T(p?.time)}</span></div>{" "}
                            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "10px" }}>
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
                    <p className="muted" style={{ marginTop: "4px", fontSize: "14px" }}>{T(count)}{" classes · no time conflicts"}</p>{" "}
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
                    <button className="btn btn-primary" onClick={toStep3} style={{ width: "100%", boxSizing: "border-box", minHeight: "52px", marginTop: "20px", fontSize: "16px" }}>{"Review and pay"}</button>{" "}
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
                    <div className="line" style={{ fontSize: "17px", fontWeight: "600" }}>
                      <span>{"Total"}</span>
                      <span>{T(grand)}</span></div>{" "}
                    <label style={{ display: "flex", alignItems: "center", gap: "10px", minHeight: "48px", fontSize: "14px" }}>
                      <input type="checkbox" style={{ width: "18px", height: "18px", accentColor: "#5266eb" }} />{"Bill charter-funded classes to our school"}</label>{" "}
                    <DcLink href={"/payments/checkout"} className="btn btn-primary" style={{ width: "100%", minHeight: "52px", marginTop: "8px", fontSize: "16px", textDecoration: "none" }}>{"Continue to payment"}</DcLink></aside></div></>) : null}</main></div></div></div>
      </div>
    );
  }
}
