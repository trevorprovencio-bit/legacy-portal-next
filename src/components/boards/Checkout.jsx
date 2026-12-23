'use client';
// Checkout. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';
import Sidebar from '@/components/shell/Sidebar';
import TopBar from './TopBar';

class Component extends DCLogic {
constructor(p) { super(p); this.state = { amt: 0, other: '100.00', method: 0, paid: false }; }
renderVals() {
const s = this.state;
const due = 248.75;
const money = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const otherN = Math.max(0, Math.min(due, parseFloat(String(s.other).replace(/[^0-9.]/g, '')) || 0));
const A = [['Full balance', 'Everything due today', due], ['Make-up fees only', '3 volunteer shift fees', 123.75], ['Other amount', 'Pay part now, the rest later', otherN]];
const M = [['Visa ending 4242', 'Expires 08/28'], ['New card', 'Debit or credit'], ['Bank account (ACH)', 'Checking ending 0917 · no fee']];
const sel = (on) => ({ on: on ? 'true' : 'false', border: on ? '2px solid #5266eb' : '1px solid #e3e5eb', bg: on ? '#f5f6fe' : '#ffffff', dot: on ? '6px solid #5266eb' : '2px solid #c4c9d4' });
const pay = A[s.amt][2];
return {
paying: !s.paid, paid: s.paid,
amounts: A.map(([label, note, n], i) => ({ label, note, amt: money(n), ...sel(i === s.amt), pick: () => this.setState({ amt: i }) })),
methods: M.map(([label, note], i) => ({ label, note, ...sel(i === s.method), pick: () => this.setState({ method: i }) })),
isOther: s.amt === 2, isNewCard: s.method === 1,
other: s.other, setOther: (e) => this.setState({ other: e.target.value }),
split: [['C', 'Ms. Claire', 'Marine Biology, spring balance', 45], ['D', 'Coach Dana', 'Kidokinetics Sports Play, spring balance', 40], ['O', 'Mrs. Ortiz', 'Harmony Grove Ceramics, spring balance', 40], ['LA', 'Cedar Grove Co-op', '3 make-up shift fees', 123.75]].map(([ini, who, what, n]) => ({ ini, who, what, amt: money(n) })),
payAmt: money(pay), payLabel: 'Pay ' + money(pay), remaining: money(due - pay), methodName: M[s.method][0],
pay: () => this.setState({ paid: true })
};
}
}

export default class Checkout extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { paying, amounts, isOther, other, setOther, methods, isNewCard, split, payAmt, pay, payLabel, paid, methodName, remaining } = vals;
    return (
      <div className="b-Checkout" style={{ display: 'contents' }}>
      <div style={{ minHeight: "1400px", background: "#f3f4f7" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "stretch", minHeight: "inherit" }}>
          <Sidebar active={"payments"} />{" "}
          <div style={{ flex: "999 1 640px", minWidth: "0" }}>
            <TopBar />{" "}
            <main style={{ maxWidth: "1040px", margin: "0 auto", padding: "40px 40px 64px" }}>
              {paying ? (<>
                <DcLink href={"/payments"} className="link">{"← Payments"}</DcLink>{" "}
                <h1 style={{ marginTop: "12px", fontSize: "28px", fontWeight: "500", letterSpacing: "-0.015em" }}>{"Make a payment"}</h1>{" "}
                <div style={{ display: "flex", flexWrap: "wrap", gap: "24px", alignItems: "flex-start", marginTop: "28px" }}>
                  <div style={{ flex: "2 1 480px", minWidth: "0", display: "flex", flexDirection: "column", gap: "24px" }}>
                    <section className="card">
                      <h2 style={{ fontSize: "18px" }}>{"How much?"}</h2>{" "}
                      <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "16px" }}>
                        {L(amounts).map((a, $index) => (
                          <React.Fragment key={$index}>
                            <button className="opt" onClick={a?.pick} aria-pressed={A(a?.on)} style={{ border: `${T(a?.border)}`, background: `${T(a?.bg)}` }}>
                              <span style={{ width: "18px", height: "18px", flex: "none", borderRadius: "50%", border: `${T(a?.dot)}`, boxSizing: "border-box" }}></span>
                              <span style={{ flex: "1" }}>
                                <span style={{ display: "block", fontWeight: "600" }}>{T(a?.label)}</span>
                                <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{T(a?.note)}</span></span>
                              <span style={{ fontWeight: "600" }}>{T(a?.amt)}</span></button></React.Fragment>
                        ))}</div>{" "}
                      {isOther ? (<>
                        <label className="field" style={{ marginTop: "16px", maxWidth: "240px" }}>{"Amount"}
                          <input className="input" value={T(other)} onChange={setOther} inputMode="decimal" /></label></>) : null}</section>{" "}
                    <section className="card">
                      <h2 style={{ fontSize: "18px" }}>{"Pay with"}</h2>{" "}
                      <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "16px" }}>
                        {L(methods).map((m, $index) => (
                          <React.Fragment key={$index}>
                            <button className="opt" onClick={m?.pick} aria-pressed={A(m?.on)} style={{ border: `${T(m?.border)}`, background: `${T(m?.bg)}` }}>
                              <span style={{ width: "18px", height: "18px", flex: "none", borderRadius: "50%", border: `${T(m?.dot)}`, boxSizing: "border-box" }}></span>
                              <span style={{ flex: "1" }}>
                                <span style={{ display: "block", fontWeight: "600" }}>{T(m?.label)}</span>
                                <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{T(m?.note)}</span></span></button></React.Fragment>
                        ))}</div>{" "}
                      {isNewCard ? (<>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "12px", marginTop: "16px" }}>
                          <label className="field" style={{ gridColumn: "span 3" }}>{"Card number"}
                            <input className="input" placeholder="1234 1234 1234 1234" /></label>{" "}
                          <label className="field">{"Expires"}
                            <input className="input" placeholder="MM / YY" /></label>{" "}
                          <label className="field">{"CVC"}
                            <input className="input" placeholder="123" /></label>{" "}
                          <label className="field">{"ZIP"}
                            <input className="input" placeholder="92078" /></label></div></>) : null}{" "}
                      <label style={{ display: "flex", alignItems: "center", gap: "12px", minHeight: "48px", marginTop: "12px", fontSize: "15px" }}>
                        <input type="checkbox" style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} />{"Use autopay for class fees each month"}</label></section>{" "}
                    <section className="card">
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "12px", flexWrap: "wrap" }}>
                        <h2 style={{ fontSize: "18px" }}>{"Where your payment goes"}</h2>
                        <span style={{ fontSize: "13px", fontWeight: "600", color: "#1d6b3a" }}>{"One payment, split for you"}</span></div>{" "}
                      <p className="muted" style={{ marginTop: "6px", fontSize: "14px", lineHeight: "1.5" }}>{"Each teacher is paid directly into their own account. No more Zelle, Venmo or checks to each one."}</p>{" "}
                      <div style={{ marginTop: "12px" }}>
                        {L(split).map((p, $index) => (
                          <React.Fragment key={$index}>
                            <div className="line" style={{ alignItems: "center" }}>
                              <span style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                                <span style={{ width: "32px", height: "32px", borderRadius: "50%", background: "#e4e7fc", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", fontWeight: "600", color: "#3a47b8" }}>{T(p?.ini)}</span>
                                <span>
                                  <span style={{ display: "block", fontWeight: "500" }}>{T(p?.who)}</span>
                                  <span className="muted" style={{ display: "block", fontSize: "13px" }}>{T(p?.what)}</span></span></span>
                              <span style={{ fontWeight: "600" }}>{T(p?.amt)}</span></div></React.Fragment>
                        ))}</div></section></div>{" "}
                  <aside className="card" style={{ flex: "1 1 300px", minWidth: "0" }}>
                    <h2 style={{ fontSize: "18px" }}>{"Summary"}</h2>{" "}
                    <div className="line" style={{ marginTop: "16px" }}>
                      <span>{"Lunch shift, Sep 21 · late"}</span>
                      <span>{"$22.50"}</span></div>{" "}
                    <div className="line">
                      <span>{"Lunch shift, Oct 27 · missed"}</span>
                      <span>{"$56.25"}</span></div>{" "}
                    <div className="line">
                      <span>{"Setup shift, Nov 9 · missed"}</span>
                      <span>{"$45.00"}</span></div>{" "}
                    <div className="line">
                      <span>{"Class registration balance"}</span>
                      <span>{"$125.00"}</span></div>{" "}
                    <div className="line" style={{ fontSize: "17px", fontWeight: "600" }}>
                      <span>{"Paying today"}</span>
                      <span>{T(payAmt)}</span></div>{" "}
                    <button className="btn btn-primary" onClick={pay} style={{ width: "100%", minHeight: "52px", marginTop: "16px", fontSize: "16px" }}>{T(payLabel)}</button>{" "}
                    <p className="muted" style={{ marginTop: "12px", fontSize: "13px", lineHeight: "1.5" }}>{"You'll get an emailed receipt. Charter-funded classes are billed to your school, not here."}</p></aside></div></>) : null}{" "}
              {paid ? (<>
                <section className="card" style={{ maxWidth: "560px", margin: "40px auto 0", padding: "48px 40px", textAlign: "center" }}>
                  <span style={{ width: "56px", height: "56px", margin: "0 auto", borderRadius: "50%", background: "#e7f6ec", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#1d6b3a" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m5 12 5 5 9-10" /></svg></span>{" "}
                  <h1 style={{ marginTop: "20px", fontSize: "26px", fontWeight: "500" }}>{"Payment received"}</h1>{" "}
                  <p className="muted" style={{ marginTop: "8px", fontSize: "16px" }}>{T(payAmt)}{" paid with "}{T(methodName)}{" on Dec 15 and split to 3 teachers and Cedar Grove. Receipt #LA-20418 is in your email."}</p>{" "}
                  <p style={{ marginTop: "4px", fontSize: "15px" }}>{"Remaining balance: "}{T(remaining)}</p>{" "}
                  <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "8px", marginTop: "28px" }}>
                    <DcLink href={"/"} className="btn btn-primary">{"Back to Home"}</DcLink>
                    <DcLink href={"/payments"} className="btn">{"View payments"}</DcLink></div></section></>) : null}</main></div></div></div>
      </div>
    );
  }
}
