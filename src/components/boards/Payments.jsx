'use client';
// Payments. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';
import Sidebar from '@/components/shell/Sidebar';
import TopBar from './TopBar';

class Component extends DCLogic {
renderVals() {
return {
fees: [
{ what: 'Lunch shift, Mon Sep 21 · 30 min late', due: 'Due Oct 5', amt: '$22.50' },
{ what: 'Lunch shift, Tue Oct 27 · missed', due: 'Due Nov 11', amt: '$56.25' },
{ what: 'Setup shift, Mon Nov 9 · missed', due: 'Due Nov 28', amt: '$45.00' }
]
};
}
}

export default class Payments extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { fees } = vals;
    return (
      <div className="b-Payments" style={{ display: 'contents' }}>
      <div style={{ minHeight: "880px", background: "#f3f4f7" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "stretch", minHeight: "inherit" }}>
          <Sidebar active={"payments"} />{" "}
          <div style={{ flex: "999 1 640px", minWidth: "0" }}>
            <TopBar />{" "}
            <main style={{ maxWidth: "1040px", margin: "0 auto", padding: "40px 40px 64px" }}>
              <h1 style={{ fontSize: "28px", fontWeight: "500", letterSpacing: "-0.015em" }}>{"Payments"}</h1>{" "}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "24px", alignItems: "flex-start", marginTop: "32px" }}>
                <div style={{ flex: "2 1 560px", minWidth: "0", display: "flex", flexDirection: "column", gap: "24px" }}>
                  <section aria-label="Amount due" className="card" style={{ padding: "32px", display: "flex", flexWrap: "wrap", gap: "24px", alignItems: "center", justifyContent: "space-between" }}>
                    <div>
                      <p className="eyebrow">{"Amount due"}</p>{" "}
                      <p style={{ marginTop: "8px", fontSize: "48px", fontWeight: "500", letterSpacing: "-0.03em" }}>{"$248"}
                        <span style={{ fontSize: "26px", verticalAlign: "top", lineHeight: "1.6" }}>{".75"}</span></p>{" "}
                      <p style={{ marginTop: "8px", display: "inline-flex", alignItems: "center", height: "28px", padding: "0 12px", borderRadius: "999px", background: "#fff7e6", color: "#6b4a00", fontSize: "13px", fontWeight: "600" }}>{"Past due since Oct 5"}</p></div>{" "}
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "200px" }}>
                      <DcLink href={"/payments/checkout"} className="btn btn-primary" style={{ minHeight: "52px", fontSize: "16px" }}>{"Pay $248.75"}</DcLink>{" "}
                      <DcLink href={"/payments/checkout"} className="btn">{"Pay part"}</DcLink></div></section>{" "}
                  <section aria-label="Breakdown" className="card">
                    <h2 style={{ fontSize: "20px", fontWeight: "600" }}>{"What it's for"}</h2>{" "}
                    <div style={{ marginTop: "16px" }}>
                      <div className="line">
                        <div>
                          <p style={{ fontWeight: "600" }}>{"Class registration"}</p>
                          <p className="muted" style={{ marginTop: "2px", fontSize: "14px" }}>{"Remaining class balance · "}
                            <DcLink href={"/classes"} className="link">{"see classes"}</DcLink></p></div>
                        <p style={{ fontWeight: "600" }}>{"$125.00"}</p></div>{" "}
                      <div className="line">
                        <div>
                          <p style={{ fontWeight: "600" }}>{"Make-up shift fees"}</p>
                          <p className="muted" style={{ marginTop: "2px", fontSize: "14px" }}>{"For missed or late volunteer shifts"}</p></div>
                        <p style={{ fontWeight: "600" }}>{"$123.75"}</p></div>{" "}
                      {L(fees).map((f, $index) => (
                        <React.Fragment key={$index}>
                          <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", padding: "10px 0 10px 20px", fontSize: "14px" }}>
                            <div>
                              <p>{T(f?.what)}</p>
                              <p className="muted" style={{ marginTop: "2px", fontSize: "13px" }}>{T(f?.due)}</p></div>
                            <p>{T(f?.amt)}</p></div></React.Fragment>
                      ))}</div>{" "}
                    <p className="muted" style={{ marginTop: "16px", fontSize: "14px" }}>{"Question about a fee? "}
                      <DcLink href={"/messages"} className="link">{"Message the coordinators"}</DcLink></p></section></div>{" "}
                <div style={{ flex: "1 1 300px", minWidth: "0", display: "flex", flexDirection: "column", gap: "24px" }}>
                  <section aria-label="Payment method" className="card">
                    <h2 style={{ fontSize: "18px", fontWeight: "600" }}>{"Payment method"}</h2>{" "}
                    <div style={{ display: "flex", alignItems: "center", gap: "12px", marginTop: "16px", padding: "14px", borderRadius: "12px", border: "1px solid #e3e5eb" }}>
                      <span style={{ width: "40px", height: "28px", borderRadius: "6px", background: "#eceef2" }}></span>
                      <span style={{ flex: "1", fontSize: "15px" }}>{"Visa ending 4242"}</span>
                      <DcLink href={"/payments/checkout"} className="link">{"Change"}</DcLink></div>{" "}
                    <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", minHeight: "48px", marginTop: "12px", fontSize: "15px" }}>{"Autopay class fees monthly"}
                      <input type="checkbox" style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} /></label></section>{" "}
                  <section aria-label="Charter funds" className="card">
                    <h2 style={{ fontSize: "18px", fontWeight: "600" }}>{"Charter funds"}</h2>{" "}
                    <p className="muted" style={{ marginTop: "8px", fontSize: "14px", lineHeight: "1.5" }}>{"See which classes are billed to your charter school and what's still pending."}</p>{" "}
                    <DcLink href={"/registration"} className="link" style={{ display: "inline-block", marginTop: "12px" }}>{"Charter billing status →"}</DcLink></section>{" "}
                  <section aria-label="History" className="card">
                    <h2 style={{ fontSize: "18px", fontWeight: "600" }}>{"History"}</h2>{" "}
                    <div className="line" style={{ marginTop: "12px" }}>
                      <span className="muted">{"Nov 2 · Class fees"}</span>
                      <span>{"$350.00"}</span></div>{" "}
                    <div className="line">
                      <span className="muted">{"Aug 15 · Fall registration"}</span>
                      <span>{"$700.00"}</span></div>{" "}
                    <DcLink href={"/resources/handbook"} className="link" style={{ display: "inline-block", marginTop: "12px" }}>{"Download statement"}</DcLink></section></div></div></main></div></div></div>
      </div>
    );
  }
}
