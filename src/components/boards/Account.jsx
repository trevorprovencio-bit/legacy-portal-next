'use client';
// Account. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';
import Sidebar from '@/components/shell/Sidebar';
import TopBar from './TopBar';

class Component extends DCLogic {
constructor(p) { super(p); this.state = { fam: false, adding: false, sent: false, tab: 0 }; }
renderVals() {
const s = this.state;
return {
tabs: ['Family', 'Students', 'Notifications', 'Privacy', 'Sign-in and security'].map((label, i) => ({ label, cur: s.tab === i ? 'true' : 'false', bg: s.tab === i ? '#eef0fd' : 'transparent', color: s.tab === i ? '#4555d9' : '#374151', weight: s.tab === i ? 600 : 500, pick: () => this.setState({ tab: i }) })),
t0: s.tab === 0, t1: s.tab === 1, t2: s.tab === 2, t3: s.tab === 3, t4: s.tab === 4,
famView: !s.fam, famEdit: s.fam, famBtn: s.fam ? 'Save' : 'Edit', toggleFam: () => this.setState({ fam: !s.fam }),
adding: s.adding, sentKid: s.sent, addKid: () => this.setState({ adding: true, sent: false }), sendKid: () => this.setState({ adding: false, sent: true })
};
}
}

export default class Account extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { tabs, t0, toggleFam, famBtn, famView, famEdit, t1, addKid, adding, sendKid, sentKid, t2, t3, t4 } = vals;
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
                        <button className="btn" onClick={toggleFam}>{T(famBtn)}</button></div>{" "}
                      {famView ? (<>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "16px", marginTop: "20px" }}>
                          <div style={{ padding: "16px", borderRadius: "12px", background: "#f3f4f7" }}>
                            <p style={{ fontSize: "15px", fontWeight: "600" }}>{"Daniel Carter"}</p>
                            <p className="muted" style={{ marginTop: "4px", fontSize: "14px" }}>{"Primary · daniel.c@example.com"}</p>
                            <p className="muted" style={{ fontSize: "14px" }}>{"(760) 555-0142"}</p></div>{" "}
                          <div style={{ padding: "16px", borderRadius: "12px", background: "#f3f4f7" }}>
                            <p style={{ fontSize: "15px", fontWeight: "600" }}>{"Rachel Carter"}</p>
                            <p className="muted" style={{ marginTop: "4px", fontSize: "14px" }}>{"Secondary · rachel.c@example.com"}</p>
                            <p className="muted" style={{ fontSize: "14px" }}>{"(760) 555-0187"}</p></div></div></>) : null}{" "}
                      {famEdit ? (<>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "16px", marginTop: "20px" }}>
                          <div style={{ padding: "16px", borderRadius: "12px", background: "#f3f4f7", fontSize: "13px", color: "#5b6472" }}>
                            <label>{"Name"}
                              <input defaultValue={"Daniel Carter"} style={{ width: "100%", boxSizing: "border-box", minHeight: "44px", marginTop: "6px", padding: "0 12px", borderRadius: "10px", border: "1px solid #d5d9e0", font: "15px Inter, sans-serif" }} /></label>
                            <label style={{ display: "block", marginTop: "10px" }}>{"Email"}
                              <input defaultValue={"daniel.c@example.com"} style={{ width: "100%", boxSizing: "border-box", minHeight: "44px", marginTop: "6px", padding: "0 12px", borderRadius: "10px", border: "1px solid #d5d9e0", font: "15px Inter, sans-serif" }} /></label>
                            <label style={{ display: "block", marginTop: "10px" }}>{"Phone"}
                              <input defaultValue={"(760) 555-0142"} style={{ width: "100%", boxSizing: "border-box", minHeight: "44px", marginTop: "6px", padding: "0 12px", borderRadius: "10px", border: "1px solid #d5d9e0", font: "15px Inter, sans-serif" }} /></label></div>{" "}
                          <div style={{ padding: "16px", borderRadius: "12px", background: "#f3f4f7", fontSize: "13px", color: "#5b6472" }}>
                            <label>{"Name"}
                              <input defaultValue={"Rachel Carter"} style={{ width: "100%", boxSizing: "border-box", minHeight: "44px", marginTop: "6px", padding: "0 12px", borderRadius: "10px", border: "1px solid #d5d9e0", font: "15px Inter, sans-serif" }} /></label>
                            <label style={{ display: "block", marginTop: "10px" }}>{"Email"}
                              <input defaultValue={"rachel.c@example.com"} style={{ width: "100%", boxSizing: "border-box", minHeight: "44px", marginTop: "6px", padding: "0 12px", borderRadius: "10px", border: "1px solid #d5d9e0", font: "15px Inter, sans-serif" }} /></label>
                            <label style={{ display: "block", marginTop: "10px" }}>{"Phone"}
                              <input defaultValue={"(760) 555-0187"} style={{ width: "100%", boxSizing: "border-box", minHeight: "44px", marginTop: "6px", padding: "0 12px", borderRadius: "10px", border: "1px solid #d5d9e0", font: "15px Inter, sans-serif" }} /></label></div></div></>) : null}{" "}
                      <h3 style={{ marginTop: "28px", fontSize: "15px", fontWeight: "600" }}>{"Home and emergency contacts"}</h3>{" "}
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", minHeight: "60px", borderTop: "1px solid #eef0f3", fontSize: "15px" }}>
                        <span>
                          <span style={{ display: "block", fontWeight: "500" }}>{"Home address"}</span>
                          <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{"1234 Sample Lane, Anytown, CA 90000"}</span></span>
                        <span style={{ fontSize: "14px", fontWeight: "600", color: "#4555d9" }}>{"Edit"}</span></div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", minHeight: "60px", borderTop: "1px solid #eef0f3", fontSize: "15px" }}>
                        <span>
                          <span style={{ display: "block", fontWeight: "500" }}>{"Emergency contact"}</span>
                          <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{"Grandma Rose · (760) 555-0110"}</span></span>
                        <span style={{ fontSize: "14px", fontWeight: "600", color: "#4555d9" }}>{"Edit"}</span></div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", minHeight: "60px", borderTop: "1px solid #eef0f3", fontSize: "15px" }}>
                        <span>
                          <span style={{ display: "block", fontWeight: "500" }}>{"Second emergency contact"}</span>
                          <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{"Uncle Dave · (760) 555-0133"}</span></span>
                        <span style={{ fontSize: "14px", fontWeight: "600", color: "#4555d9" }}>{"Edit"}</span></div></section></>) : null}{" "}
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
                        <DcLink href={"/registration"} style={{ fontSize: "14px", fontWeight: "600", textDecoration: "none" }}>{"Classes"}</DcLink></div>{" "}
                      <div style={{ display: "flex", alignItems: "center", gap: "14px", marginTop: "10px", padding: "16px", borderRadius: "12px", border: "1px solid #e3e5eb" }}>
                        <span style={{ width: "44px", height: "44px", borderRadius: "50%", background: "#dff3ec", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "600", color: "#0f6b52" }}>{"O"}</span>{" "}
                        <div style={{ flex: "1" }}>
                          <p style={{ fontSize: "15px", fontWeight: "600" }}>{"Owen"}</p>
                          <p className="muted" style={{ marginTop: "2px", fontSize: "14px" }}>{"6th grade · Fall 2026"}</p></div>{" "}
                        <DcLink href={"/classes/pre-algebra"} style={{ fontSize: "14px", fontWeight: "600", textDecoration: "none" }}>{"Classes"}</DcLink></div>{" "}
                      {adding ? (<>
                        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", gap: "12px", marginTop: "12px", padding: "16px", borderRadius: "12px", border: "1px dashed #c9cff5", fontSize: "13px", color: "#5b6472" }}>
                          <label style={{ flex: "1 1 200px" }}>{"First name"}
                            <input placeholder="e.g. Theo" style={{ width: "100%", boxSizing: "border-box", minHeight: "44px", marginTop: "6px", padding: "0 12px", borderRadius: "10px", border: "1px solid #d5d9e0", font: "15px Inter, sans-serif" }} /></label>{" "}
                          <label style={{ flex: "1 1 140px" }}>{"Grade"}
                            <span style={{ position: "relative", display: "block", marginTop: "6px" }}>
                              <select style={{ width: "100%", boxSizing: "border-box", minHeight: "44px", padding: "0 40px 0 12px", appearance: "none", WebkitAppearance: "none", background: "#ffffff", borderRadius: "10px", border: "1px solid #d5d9e0", font: "15px Inter, sans-serif" }}>
                                <option>{"TK"}</option>
                                <option>{"Kindergarten"}</option>
                                <option>{"1st grade"}</option>
                                <option>{"2nd grade"}</option>
                                <option>{"3rd grade"}</option></select>
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#555b6c" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true" style={{ position: "absolute", right: "14px", top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}>
                                <path d="m6 9 6 6 6-6" /></svg></span></label>{" "}
                          <button className="btn btn-primary" onClick={sendKid}>{"Send for approval"}</button></div></>) : null}{" "}
                      {sentKid ? (<>
                        <p style={{ marginTop: "12px", fontSize: "14px", color: "#1d6b3a" }}>{"Sent. An admin will approve the new student and email you."}</p></>) : null}{" "}
                      <p className="muted" style={{ marginTop: "12px", fontSize: "13px" }}>{"New students are approved by an admin. You'll get an email when they're added."}</p>{" "}
                      <h3 style={{ marginTop: "28px", fontSize: "15px", fontWeight: "600" }}>{"Lucy’s details"}</h3>{" "}
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", minHeight: "60px", borderTop: "1px solid #eef0f3", fontSize: "15px" }}>
                        <span>
                          <span style={{ display: "block", fontWeight: "500" }}>{"Allergies and medical notes"}</span>
                          <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{"None on file"}</span></span>
                        <span style={{ fontSize: "14px", fontWeight: "600", color: "#4555d9" }}>{"Add"}</span></div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", minHeight: "60px", borderTop: "1px solid #eef0f3", fontSize: "15px" }}>
                        <span>
                          <span style={{ display: "block", fontWeight: "500" }}>{"Allowed to pick up"}</span>
                          <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{"Daniel, Rachel, Grandma Rose"}</span></span>
                        <span style={{ fontSize: "14px", fontWeight: "600", color: "#4555d9" }}>{"Edit"}</span></div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", minHeight: "60px", borderTop: "1px solid #eef0f3", fontSize: "15px" }}>
                        <span>
                          <span style={{ display: "block", fontWeight: "500" }}>{"Photo permission"}</span>
                          <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{"OK to appear in class photos"}</span></span>
                        <span style={{ fontSize: "14px", fontWeight: "600", color: "#4555d9" }}>{"Change"}</span></div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", minHeight: "60px", borderTop: "1px solid #eef0f3", fontSize: "15px" }}>
                        <span>
                          <span style={{ display: "block", fontWeight: "500" }}>{"Lunch preferences"}</span>
                          <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{"No pork"}</span></span>
                        <span style={{ fontSize: "14px", fontWeight: "600", color: "#4555d9" }}>{"Edit"}</span></div></section></>) : null}{" "}
                  {t2 ? (<>
                    <section id="notifications" className="card">
                      <h2 style={{ fontSize: "20px", fontWeight: "600" }}>{"Notifications"}</h2>{" "}
                      <div style={{ marginTop: "12px" }}>
                        <label className="set">
                          <span>
                            <span style={{ display: "block", fontWeight: "500" }}>{"Volunteer shift reminders"}</span>
                            <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{"3 days and 1 day before"}</span></span>
                          <input type="checkbox" defaultChecked={true} style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} /></label>{" "}
                        <label className="set">
                          <span>
                            <span style={{ display: "block", fontWeight: "500" }}>{"Class updates from teachers"}</span>
                            <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{"As they're posted"}</span></span>
                          <span style={{ position: "relative", display: "inline-block" }}>
                            <select style={{ minHeight: "44px", padding: "0 40px 0 14px", appearance: "none", WebkitAppearance: "none", background: "#ffffff", borderRadius: "10px", border: "1px solid #d5d9e0", font: "14px Inter, sans-serif" }}>
                              <option>{"Email and app"}</option>
                              <option>{"Email only"}</option>
                              <option>{"App only"}</option>
                              <option>{"Off"}</option></select>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#555b6c" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true" style={{ position: "absolute", right: "14px", top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}>
                              <path d="m6 9 6 6 6-6" /></svg></span></label>{" "}
                        <label className="set">
                          <span style={{ fontWeight: "500" }}>{"Weekly summary email"}</span>
                          <input type="checkbox" defaultChecked={true} style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} /></label>{" "}
                        <label className="set">
                          <span>
                            <span style={{ display: "block", fontWeight: "500" }}>{"Text messages"}</span>
                            <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{"Message and data rates may apply"}</span></span>
                          <input type="checkbox" style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} /></label></div>{" "}
                      <label className="set">
                        <span>
                          <span style={{ display: "block", fontWeight: "500" }}>{"Payment reminders and receipts"}</span>
                          <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{"Email, 5 days before a due date"}</span></span>
                        <input type="checkbox" defaultChecked={true} style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} /></label>{" "}
                      <label className="set">
                        <span>
                          <span style={{ display: "block", fontWeight: "500" }}>{"Events and announcements"}</span>
                          <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{"From Cedar Grove Co-op leadership"}</span></span>
                        <input type="checkbox" defaultChecked={true} style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} /></label></section></>) : null}{" "}
                  {t3 ? (<>
                    <section id="privacy" className="card">
                      <h2 style={{ fontSize: "20px", fontWeight: "600" }}>{"Privacy"}</h2>{" "}
                      <div style={{ marginTop: "12px" }}>
                        <label className="set">
                          <span style={{ fontWeight: "500" }}>{"Show our family in the member directory"}</span>
                          <input type="checkbox" style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} /></label>{" "}
                        <label className="set">
                          <span style={{ fontWeight: "500" }}>{"Show our address on the member map"}</span>
                          <input type="checkbox" style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} /></label>{" "}
                        <label className="set">
                          <span>
                            <span style={{ display: "block", fontWeight: "500" }}>{"Share student info with other families"}</span>
                            <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{"Teachers always see it"}</span></span>
                          <input type="checkbox" style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} /></label></div></section></>) : null}{" "}
                  {t4 ? (<>
                    <section id="security" className="card">
                      <h2 style={{ fontSize: "20px", fontWeight: "600" }}>{"Sign-in and security"}</h2>{" "}
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", minHeight: "64px", marginTop: "8px", borderBottom: "1px solid #eef0f3" }}>
                        <span>
                          <span style={{ display: "block", fontSize: "15px", fontWeight: "500" }}>{"Password"}</span>
                          <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{"Last changed Aug 3, 2026"}</span></span>
                        <button className="btn">{"Change"}</button></div>{" "}
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", minHeight: "64px", borderBottom: "1px solid #eef0f3" }}>
                        <span>
                          <span style={{ display: "block", fontSize: "15px", fontWeight: "500" }}>{"Two-step sign-in"}</span>
                          <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{"A code by text when you sign in on a new device"}</span></span>
                        <button className="btn">{"Turn on"}</button></div>{" "}
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", minHeight: "64px" }}>
                        <span>
                          <span style={{ display: "block", fontSize: "15px", fontWeight: "500" }}>{"Signed-in devices"}</span>
                          <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{"MacBook · iPhone · signed in now"}</span></span>
                        <DcLink href={"/sign-in"} className="btn">{"Sign out"}</DcLink></div></section></>) : null}</div></div></main></div></div></div>
      </div>
    );
  }
}
