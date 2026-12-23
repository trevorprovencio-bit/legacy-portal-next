'use client';
// Account. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';
import { EditRow, SavedCheck, SavedSelect } from '@/components/Saved';
import Sidebar from '@/components/shell/Sidebar';
import TopBar from './TopBar';

const PARENTS = [{ role: 'Primary', name: 'Daniel Carter', email: 'daniel.c@example.com', phone: '(760) 555-0142' }, { role: 'Secondary', name: 'Rachel Carter', email: 'rachel.c@example.com', phone: '(760) 555-0187' }];
const GRADES = ['TK', 'Kindergarten', '1st grade', '2nd grade', '3rd grade', '4th grade', '5th grade', '6th grade', '7th grade', '8th grade'];
const INPUT = { width: '100%', boxSizing: 'border-box', minHeight: '44px', marginTop: '6px', padding: '0 12px', borderRadius: '10px', border: '1px solid #d5d9e0', background: '#ffffff', font: '15px Inter, sans-serif' };

class Component extends DCLogic {
constructor(p) { super(p); this.state = { fam: null, adding: false, sent: false, tab: 0, kid: '', grade: GRADES[0], pw: null, pwNote: '' }; }
renderVals() {
const s = this.state, family = this.shared.family || PARENTS, saved = this.shared.saved || {};
return {
tabs: ['Family', 'Students', 'Notifications', 'Privacy', 'Sign-in and security'].map((label, i) => ({ label, cur: s.tab === i ? 'true' : 'false', bg: s.tab === i ? '#eef0fd' : 'transparent', color: s.tab === i ? '#4555d9' : '#374151', weight: s.tab === i ? 600 : 500, pick: () => this.setState({ tab: i }) })),
t0: s.tab === 0, t1: s.tab === 1, t2: s.tab === 2, t3: s.tab === 3, t4: s.tab === 4,
family, fam: s.fam, famBtn: s.fam ? 'Save' : 'Edit', famBad: !!s.fam && s.fam.some(p => !p.name.trim() || !/^\S+@\S+\.\S+$/.test(p.email.trim())),
toggleFam: () => { if (s.fam) this.share({ family: s.fam }); this.setState({ fam: s.fam ? null : family }); }, cancelFam: () => this.setState({ fam: null }),
setFam: (i, k) => (e) => this.setState({ fam: s.fam.map((p, j) => (j === i ? { ...p, [k]: e.target.value } : p)) }),
adding: s.adding, sentKid: s.sent, addKid: () => this.setState({ adding: true, sent: false }), kid: s.kid, grade: s.grade, setKid: (e) => this.setState({ kid: e.target.value }), setGrade: (e) => this.setState({ grade: e.target.value }),
newKids: this.shared.newKids || [], sendKid: () => { this.share(d => ({ newKids: (d.newKids || []).concat({ name: s.kid.trim(), grade: s.grade }) })); this.setState({ adding: false, sent: true, kid: '', grade: GRADES[0] }); },
pw: s.pw, pwNote: s.pwNote, pwChanged: !!this.shared.pwChanged, startPw: () => this.setState({ pw: s.pw ? null : { now: '', next: '', again: '' }, pwNote: '' }), setPw: (k) => (e) => this.setState({ pw: { ...s.pw, [k]: e.target.value }, pwNote: '' }),
savePw: (e) => { e.preventDefault(); const p = s.pw; const bad = !p.now ? 'Enter your current password.' : p.next.length < 8 ? 'Use at least 8 characters.' : p.next !== p.again ? 'The new passwords do not match.' : ''; if (bad) { this.setState({ pwNote: bad }); return; } this.share({ pwChanged: true }); this.setState({ pw: null }); },
twoStep: !!saved.twoStep, toggleTwoStep: () => this.share(d => ({ saved: { ...d.saved, twoStep: !(d.saved || {}).twoStep } }))
};
}
}

export default class Account extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { tabs, t0, family, fam, famBtn, famBad, toggleFam, cancelFam, setFam, t1, addKid, adding, sendKid, sentKid, kid, grade, setKid, setGrade, newKids, t2, t3, t4, pw, pwNote, pwChanged, startPw, setPw, savePw, twoStep, toggleTwoStep } = vals;
    return (
      <div className="b-Account" style={{ display: 'contents' }}>
      <div style={{ minHeight: "1000px", background: "#f3f4f7" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "stretch", minHeight: "inherit" }}>
          <Sidebar active={"account"} />{" "}
          <div style={{ flex: "999 1 640px", minWidth: "0" }}>
            <TopBar />{" "}
            <main style={{ maxWidth: "1040px", margin: "0 auto", padding: "40px 40px 64px" }}>
              <h1 style={{ fontSize: "28px", fontWeight: "500", letterSpacing: "-0.015em" }}>{"Account"}</h1>{" "}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "32px", alignItems: "flex-start", marginTop: "32px" }}>
                <nav aria-label="Account sections" style={{ flex: "1 1 200px", maxWidth: "220px", display: "flex", flexDirection: "column", gap: "2px" }}>
                  {L(tabs).map((tb, $index) => (
                    <React.Fragment key={$index}>
                      <button className="side" onClick={tb?.pick} aria-current={A(tb?.cur)} style={{ border: "none", width: "100%", textAlign: "left", cursor: "pointer", fontFamily: "inherit", background: `${T(tb?.bg)}`, color: `${T(tb?.color)}`, fontWeight: `${T(tb?.weight)}` }}>{T(tb?.label)}</button></React.Fragment>
                  ))}</nav>{" "}
                <div style={{ flex: "999 1 560px", minWidth: "0", display: "flex", flexDirection: "column", gap: "24px" }}>
                  {t0 ? (<>
                    <section id="family" className="card">
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <h2 style={{ fontSize: "20px", fontWeight: "600" }}>{"Family"}</h2>
                        <span style={{ display: "flex", gap: "8px" }}>{fam ? <button className="btn" onClick={cancelFam}>{"Cancel"}</button> : null}<button className="btn" onClick={toggleFam} disabled={famBad}>{T(famBtn)}</button></span></div>{" "}
                      <div className="stack" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "16px", marginTop: "20px" }}>
                        {(fam || family).map((p, i) => (
                          <div key={p.role} style={{ padding: "16px", borderRadius: "12px", background: "#f3f4f7", overflowWrap: "anywhere" }}>
                            {fam ? [["name", "Name"], ["email", "Email"], ["phone", "Phone"]].map(([k, label]) => (
                              <label key={k} style={{ display: "block", marginTop: k === "name" ? "0" : "10px", fontSize: "13px", color: "#5b6472" }}>{label}
                                <input value={p[k]} onChange={setFam(i, k)} style={INPUT} /></label>
                            )) : <>
                              <p style={{ fontSize: "15px", fontWeight: "600" }}>{p.name}</p>
                              <p className="muted" style={{ marginTop: "4px", fontSize: "14px" }}>{p.role}{" · "}{p.email}</p>
                              <p className="muted" style={{ fontSize: "14px" }}>{p.phone}</p></>}</div>
                        ))}</div>{" "}
                      {famBad ? <p style={{ marginTop: "10px", fontSize: "14px", color: "#b3261e" }}>{"Each parent needs a name and an email."}</p> : null}{" "}
                      <h3 style={{ marginTop: "28px", fontSize: "15px", fontWeight: "600" }}>{"Home and emergency contacts"}</h3>{" "}
                      <EditRow id="address" label="Home address" value="1234 Sample Lane, Anytown, CA 90000" />
                      <EditRow id="em1" label="Emergency contact" value="Grandma Rose · (760) 555-0110" />
                      <EditRow id="em2" label="Second emergency contact" value="Uncle Dave · (760) 555-0133" /></section></>) : null}{" "}
                  {t1 ? (<>
                    <section id="students" className="card">
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <h2 style={{ fontSize: "20px", fontWeight: "600" }}>{"Students"}</h2>
                        <button className="btn" onClick={addKid}>{"Add a student"}</button></div>{" "}
                      <div style={{ display: "flex", alignItems: "center", gap: "14px", marginTop: "20px", padding: "16px", borderRadius: "12px", border: "1px solid #e3e5eb" }}>
                        <span style={{ width: "44px", height: "44px", borderRadius: "50%", background: "#e4e7fc", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "600", color: "#5266eb" }}>{"L"}</span>{" "}
                        <div style={{ flex: "1" }}>
                          <p style={{ fontSize: "15px", fontWeight: "600" }}>{"Lucy"}</p>
                          <p className="muted" style={{ marginTop: "2px", fontSize: "14px" }}>{"2nd grade · Fall 2026"}</p></div>{" "}
                        <DcLink href={"/classes"} style={{ fontSize: "14px", fontWeight: "600", textDecoration: "none" }}>{"Classes"}</DcLink></div>{" "}
                      <div style={{ display: "flex", alignItems: "center", gap: "14px", marginTop: "10px", padding: "16px", borderRadius: "12px", border: "1px solid #e3e5eb" }}>
                        <span style={{ width: "44px", height: "44px", borderRadius: "50%", background: "#dff3ec", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "600", color: "#0f6b52" }}>{"O"}</span>{" "}
                        <div style={{ flex: "1" }}>
                          <p style={{ fontSize: "15px", fontWeight: "600" }}>{"Owen"}</p>
                          <p className="muted" style={{ marginTop: "2px", fontSize: "14px" }}>{"6th grade · Fall 2026"}</p></div>{" "}
                        <DcLink href={"/classes/pre-algebra"} style={{ fontSize: "14px", fontWeight: "600", textDecoration: "none" }}>{"Classes"}</DcLink></div>{" "}
                      {newKids.map((k, i) => (
                        <div key={i} style={{ marginTop: "10px", padding: "16px", borderRadius: "12px", border: "1px dashed #c9cff5" }}>
                          <p style={{ fontSize: "15px", fontWeight: "600" }}>{k.name}</p>
                          <p className="muted" style={{ marginTop: "2px", fontSize: "14px" }}>{k.grade}{" · waiting for approval"}</p></div>
                      ))}{" "}
                      {adding ? (<>
                        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", gap: "12px", marginTop: "12px", padding: "16px", borderRadius: "12px", border: "1px dashed #c9cff5", fontSize: "13px", color: "#5b6472" }}>
                          <label style={{ flex: "1 1 200px" }}>{"First name"}
                            <input placeholder="e.g. Theo" value={kid} onChange={setKid} style={{ width: "100%", boxSizing: "border-box", minHeight: "44px", marginTop: "6px", padding: "0 12px", borderRadius: "10px", border: "1px solid #d5d9e0", font: "15px Inter, sans-serif" }} /></label>{" "}
                          <label style={{ flex: "1 1 140px" }}>{"Grade"}
                            <span style={{ position: "relative", display: "block", marginTop: "6px" }}>
                              <select value={grade} onChange={setGrade} style={{ width: "100%", boxSizing: "border-box", minHeight: "44px", padding: "0 40px 0 12px", appearance: "none", WebkitAppearance: "none", background: "#ffffff", borderRadius: "10px", border: "1px solid #d5d9e0", font: "15px Inter, sans-serif" }}>
                                {GRADES.map((g) => <option key={g}>{g}</option>)}</select>
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#555b6c" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true" style={{ position: "absolute", right: "14px", top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}>
                                <path d="m6 9 6 6 6-6" /></svg></span></label>{" "}
                          <button className="btn btn-primary" onClick={sendKid} disabled={!kid.trim()}>{"Send for approval"}</button></div></>) : null}{" "}
                      {sentKid ? (<>
                        <p style={{ marginTop: "12px", fontSize: "14px", color: "#1d6b3a" }}>{"Sent. An admin will approve the new student and email you."}</p></>) : null}{" "}
                      <p className="muted" style={{ marginTop: "12px", fontSize: "13px" }}>{"New students are approved by an admin. You'll get an email when they're added."}</p>{" "}
                      <h3 style={{ marginTop: "28px", fontSize: "15px", fontWeight: "600" }}>{"Lucy’s details"}</h3>{" "}
                      <EditRow id="allergies" label="Allergies and medical notes" value="None on file" cta="Add" />
                      <EditRow id="pickup" label="Allowed to pick up" value="Daniel, Rachel, Grandma Rose" />
                      <EditRow id="photo" label="Photo permission" value="OK to appear in class photos" cta="Change" options={["OK to appear in class photos", "Do not include in class photos"]} />
                      <EditRow id="charter" label="Charter teacher" value="Ms. Hart · hart@example.com" />
                      <EditRow id="lunchPref" label="Lunch preferences" value="No pork" /></section></>) : null}{" "}
                  {t2 ? (<>
                    <section id="notifications" className="card">
                      <h2 style={{ fontSize: "20px", fontWeight: "600" }}>{"Notifications"}</h2>{" "}
                      <div style={{ marginTop: "12px" }}>
                        <label className="set">
                          <span>
                            <span style={{ display: "block", fontWeight: "500" }}>{"Volunteer shift reminders"}</span>
                            <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{"3 days and 1 day before"}</span></span>
                          <SavedCheck id="set1" defaultChecked style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} /></label>{" "}
                        <label className="set">
                          <span>
                            <span style={{ display: "block", fontWeight: "500" }}>{"Class updates from teachers"}</span>
                            <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{"As they're posted"}</span></span>
                          <span style={{ position: "relative", display: "inline-block" }}>
                            <SavedSelect id="classUpdates" label="Class updates from teachers" options={["Email and app", "Email only", "App only", "Off"]} style={{ minHeight: "44px", padding: "0 40px 0 14px", appearance: "none", WebkitAppearance: "none", background: "#ffffff", borderRadius: "10px", border: "1px solid #d5d9e0", font: "14px Inter, sans-serif" }} />
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#555b6c" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true" style={{ position: "absolute", right: "14px", top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}>
                              <path d="m6 9 6 6 6-6" /></svg></span></label>{" "}
                        <label className="set">
                          <span style={{ fontWeight: "500" }}>{"Weekly summary email"}</span>
                          <SavedCheck id="set2" defaultChecked style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} /></label>{" "}
                        <label className="set">
                          <span>
                            <span style={{ display: "block", fontWeight: "500" }}>{"Text messages"}</span>
                            <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{"Message and data rates may apply"}</span></span>
                          <SavedCheck id="set3" style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} /></label></div>{" "}
                      <label className="set">
                        <span>
                          <span style={{ display: "block", fontWeight: "500" }}>{"Payment reminders and receipts"}</span>
                          <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{"Email, 5 days before a due date"}</span></span>
                        <SavedCheck id="set4" defaultChecked style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} /></label>{" "}
                      <label className="set">
                        <span>
                          <span style={{ display: "block", fontWeight: "500" }}>{"Events and announcements"}</span>
                          <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{"From Cedar Grove Co-op leadership"}</span></span>
                        <SavedCheck id="set5" defaultChecked style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} /></label></section></>) : null}{" "}
                  {t3 ? (<>
                    <section id="privacy" className="card">
                      <h2 style={{ fontSize: "20px", fontWeight: "600" }}>{"Privacy"}</h2>{" "}
                      <div style={{ marginTop: "12px" }}>
                        <label className="set">
                          <span style={{ fontWeight: "500" }}>{"Show our family in the member directory"}</span>
                          <SavedCheck id="set6" style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} /></label>{" "}
                        <label className="set">
                          <span style={{ fontWeight: "500" }}>{"Show our address on the member map"}</span>
                          <SavedCheck id="set7" style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} /></label>{" "}
                        <label className="set">
                          <span>
                            <span style={{ display: "block", fontWeight: "500" }}>{"Share student info with other families"}</span>
                            <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{"Teachers always see it"}</span></span>
                          <SavedCheck id="set8" style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} /></label></div></section></>) : null}{" "}
                  {t4 ? (<>
                    <section id="security" className="card">
                      <h2 style={{ fontSize: "20px", fontWeight: "600" }}>{"Sign-in and security"}</h2>{" "}
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", minHeight: "64px", marginTop: "8px", borderBottom: "1px solid #eef0f3" }}>
                        <span>
                          <span style={{ display: "block", fontSize: "15px", fontWeight: "500" }}>{"Password"}</span>
                          <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{pwChanged ? "Changed just now" : "Last changed Aug 3, 2026"}</span></span>
                        <button className="btn" onClick={startPw}>{pw ? "Cancel" : "Change"}</button></div>{" "}
                      {pw ? <form onSubmit={savePw} style={{ maxWidth: "360px", padding: "16px 0", borderBottom: "1px solid #eef0f3" }}>
                        {[["now", "Current password", "current-password"], ["next", "New password", "new-password"], ["again", "New password again", "new-password"]].map(([k, label, ac]) => (
                          <label key={k} style={{ display: "block", marginBottom: "12px", fontSize: "13px", color: "#5b6472" }}>{label}
                            <input type="password" autoComplete={ac} value={pw[k]} onChange={setPw(k)} style={INPUT} /></label>
                        ))}
                        {pwNote ? <p role="alert" style={{ marginBottom: "12px", fontSize: "14px", color: "#b3261e" }}>{pwNote}</p> : null}
                        <button type="submit" className="btn btn-primary">{"Save password"}</button></form> : null}{" "}
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", minHeight: "64px", borderBottom: "1px solid #eef0f3" }}>
                        <span>
                          <span style={{ display: "block", fontSize: "15px", fontWeight: "500" }}>{"Two-step sign-in"}</span>
                          <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{twoStep ? "On · codes go to (760) 555-0142" : "A code by text when you sign in on a new device"}</span></span>
                        <button className="btn" onClick={toggleTwoStep}>{twoStep ? "Turn off" : "Turn on"}</button></div>{" "}
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", minHeight: "64px" }}>
                        <span>
                          <span style={{ display: "block", fontSize: "15px", fontWeight: "500" }}>{"Signed-in devices"}</span>
                          <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{"MacBook · iPhone · signed in now"}</span></span>
                        <DcLink href={"/sign-in"} className="btn">{"Sign out"}</DcLink></div></section></>) : null}</div></div></main></div></div></div>
      </div>
    );
  }
}
