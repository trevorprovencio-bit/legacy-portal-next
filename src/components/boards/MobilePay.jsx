'use client';
// Phone: Pay. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';


class Component extends DCLogic {
constructor(p) { super(p); this.state = { paid: false }; }
renderVals() { return { due: !this.state.paid, done: this.state.paid, pay: () => this.setState({ paid: true }) }; }
}

export default class MobilePay extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { due, pay, done } = vals;
    return (
      <div className="b-MobilePay" style={{ display: 'contents' }}>
      <div style={{ position: "relative", width: "390px", height: "900px", boxSizing: "border-box", background: "#f3f4f7", overflow: "hidden" }}>
        <header style={{ display: "flex", alignItems: "center", gap: "12px", height: "64px", padding: "0 20px", background: "#ffffff", borderBottom: "1px solid #eef0f3" }}>
          <span style={{ fontSize: "17px", fontWeight: "600" }}>{"Payments"}</span></header>{" "}
        <div style={{ padding: "24px 20px 120px", display: "flex", flexDirection: "column", gap: "16px" }}>
          {due ? (<>
            <section className="card" style={{ background: "#fff7e6", borderColor: "#f6e3b8" }}>
              <p style={{ fontSize: "14px", color: "#6b4a00" }}>{"Amount due · past due since Oct 5"}</p>{" "}
              <p style={{ marginTop: "6px", fontSize: "40px", fontWeight: "500", letterSpacing: "-0.02em" }}>{"$248.75"}</p>{" "}
              <button className="btn btn-primary" onClick={pay} style={{ width: "100%", minHeight: "52px", marginTop: "16px", fontSize: "16px" }}>{"Pay with Visa 4242"}</button>{" "}
              <DcLink href={"/payments/checkout"} className="btn" style={{ width: "100%", marginTop: "8px" }}>{"Other amount or method"}</DcLink></section></>) : null}{" "}
          {done ? (<>
            <section className="card" style={{ background: "#e7f6ec", borderColor: "#cbe9d5" }}>
              <p style={{ fontSize: "18px", fontWeight: "600", color: "#1d4d2f" }}>{"Paid $248.75"}</p>{" "}
              <p style={{ marginTop: "4px", fontSize: "14px", color: "#1d4d2f" }}>{"Receipt #LA-20418 is in your email. You're all caught up."}</p></section></>) : null}{" "}
          <section className="card">
            <p className="eyebrow">{"What it's for"}</p>{" "}
            <div className="line" style={{ marginTop: "8px" }}>
              <span>{"Class registration balance"}</span>
              <span>{"$125.00"}</span></div>{" "}
            <div className="line">
              <span>{"Lunch shift, Sep 21 · late"}</span>
              <span>{"$22.50"}</span></div>{" "}
            <div className="line">
              <span>{"Lunch shift, Oct 27 · missed"}</span>
              <span>{"$56.25"}</span></div>{" "}
            <div className="line">
              <span>{"Setup shift, Nov 9 · missed"}</span>
              <span>{"$45.00"}</span></div></section>{" "}
          <section className="card">
            <p className="eyebrow">{"History"}</p>{" "}
            <div className="line" style={{ marginTop: "8px" }}>
              <span className="muted">{"Nov 2 · Class fees"}</span>
              <span>{"$350.00"}</span></div>{" "}
            <div className="line">
              <span className="muted">{"Aug 15 · Fall registration"}</span>
              <span>{"$700.00"}</span></div></section></div>{" "}
        <nav aria-label="Main" style={{ position: "absolute", left: "0", right: "0", bottom: "0", height: "84px", boxSizing: "border-box", padding: "8px 8px 24px", background: "#ffffff", borderTop: "1px solid #eef0f3", display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))" }}>
          <DcLink href={"/m"} className="tab">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#5b6472" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" /></svg>{"Home"}</DcLink>{" "}
          <DcLink href={"/m/schedule"} className="tab">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#5b6472" strokeWidth="1.8" aria-hidden="true">
              <rect x="3" y="4" width="18" height="17" rx="3" />
              <path d="M3 9h18M8 2v4M16 2v4" /></svg>{"Schedule"}</DcLink>{" "}
          <DcLink href={"/m/shift"} className="tab">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#5b6472" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></svg>{"Volunteer"}</DcLink>{" "}
          <DcLink href={"/m/pay"} className="tab" aria-current="page" style={{ color: "#5266eb", fontWeight: "600" }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#5266eb" strokeWidth="1.8" aria-hidden="true">
              <rect x="2" y="5" width="20" height="14" rx="3" />
              <path d="M2 10h20" /></svg>{"Pay"}</DcLink>{" "}
          <DcLink href={"/m/more"} className="tab">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#5b6472" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" /></svg>{"More"}</DcLink></nav></div>
      </div>
    );
  }
}
