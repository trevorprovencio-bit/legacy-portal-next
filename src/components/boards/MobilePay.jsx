'use client';
// Phone: Pay. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import { coop } from '@/lib/data';
import { TODAY, shortDay } from '@/lib/co-op-dates';
import DcLink from '@/components/DcLink';
import { bill, money, receiptNo } from '@/lib/family-bill';
import Sheet from '@/components/Sheet';
import PhoneTabs from '@/components/shell/PhoneTabs';


class Component extends DCLogic {
constructor(p) { super(p); this.state = { paid: null, asking: false }; }
renderVals() {
const b = bill(this.shared), past = this.shared.payments || [];
return {
isNew: !!this.shared.isNew, card: this.shared.isNew ? 'Sample card ending 4242' : coop.family.card.label, asking: this.state.asking, ask: () => this.setState({ asking: true }), cancel: () => this.setState({ asking: false }), due: b.due > 0, amount: money(b.due), since: b.since ? 'Amount due · past due since ' + b.since : 'Amount due', done: this.state.paid, clear: b.due === 0 && !this.state.paid,
items: b.items.map(x => ({ label: x.label, amt: money(x.left) })), past: past.map(p => ({ label: shortDay(TODAY) + ' · ' + p.label, amt: money(p.amt) })).reverse(),
pay: () => { this.setState({ asking: false, paid: { amt: money(b.due), receipt: receiptNo(this.shared, past.length) } }); this.share(d => ({ payments: (d.payments || []).concat({ amt: b.due, label: 'Payment' }) })); }
};
}
}

export default class MobilePay extends Component {
  focusDone = (el) => { if (el) el.focus(); };
  render() {
    const vals = this.renderVals() || {};
    const { isNew, card, asking, ask, cancel, due, pay, done, amount, since, clear, items, past } = vals;
    return (
      <div className="b-MobilePay" style={{ display: 'contents' }}>
      <div style={{ position: "relative", display: "flex", flexDirection: "column", boxSizing: "border-box", background: "#f3f4f7" }}>
        <header style={{ display: "flex", alignItems: "center", gap: "12px", height: "64px", padding: "0 20px", background: "#ffffff", borderBottom: "1px solid #eef0f3" }}>
          <h1 style={{ fontSize: "17px", fontWeight: "600" }}>{"Payments"}</h1></header>{" "}
        <div style={{ padding: "24px 20px 32px", display: "flex", flexDirection: "column", gap: "16px" }}>
          {due ? (<>
            <section className="card" style={{ background: "#fff7e6", borderColor: "#f6e3b8" }}>
              <p style={{ fontSize: "14px", color: "#6b4a00" }}>{since}</p>{" "}
              <p style={{ marginTop: "6px", fontSize: "40px", fontWeight: "500", letterSpacing: "-0.02em" }}>{amount}</p>{" "}
              <button className="btn btn-primary" onClick={ask} style={{ width: "100%", minHeight: "52px", marginTop: "16px", fontSize: "16px" }}>{"Pay " + amount}</button>{" "}
              <DcLink href={"/payments/checkout"} className="btn" style={{ width: "100%", marginTop: "8px" }}>{"Other amount or method"}</DcLink></section></>) : null}{" "}
          {done ? (<>
            <section className="card" role="status" tabIndex={-1} ref={this.focusDone} style={{ outline: "none", background: "#e7f6ec", borderColor: "#cbe9d5" }}>
              <p style={{ fontSize: "18px", fontWeight: "600", color: "#1d4d2f" }}>{"Paid "}{done.amt}</p>{" "}
              <p style={{ marginTop: "4px", fontSize: "14px", color: "#1d4d2f" }}>{"Receipt #"}{done.receipt}{" is in your email. You're all caught up."}</p></section></>) : null}{" "}
          {clear ? <section className="card"><p style={{ fontSize: "18px", fontWeight: "600" }}>{"Nothing to pay right now"}</p></section> : null}{" "}
          {items.length ? <section className="card">
            <h2 style={{ fontSize: "18px" }}>{"What it's for"}</h2>{" "}
            {items.map((x, i) => (
              <div className="line" key={i}>
                <span>{x.label}</span>
                <span>{x.amt}</span></div>
            ))}</section> : null}{" "}
          <section className="card">
            <h2 style={{ fontSize: "18px" }}>{"History"}</h2>{" "}
            {past.map((x, i) => (
              <div className="line" key={i}>
                <span className="muted">{x.label}</span>
                <span>{x.amt}</span></div>
            ))}{" "}
            {isNew ? (past.length ? null : <p className="muted" style={{ marginTop: "8px", fontSize: "15px" }}>{"Payments and receipts will show here."}</p>) : <>
            {coop.family.pastPayments.map((x, i) => (
              <React.Fragment key={x.date}>{i ? " " : null}<div className="line">
                <span className="muted">{shortDay(x.date) + " · " + x.label}</span>
                <span>{money(x.amt)}</span></div></React.Fragment>
            ))}</>}</section></div>{" "}
        <PhoneTabs active="pay" />{asking ? <Sheet label="Confirm payment" close={cancel}>
          <h2 style={{ fontSize: "22px", fontWeight: "500", letterSpacing: "-0.01em" }}>{"Pay " + amount + "?"}</h2>{" "}
          <p className="muted" style={{ marginTop: "6px", fontSize: "15px" }}>{"With " + card + ". You'll get a receipt by email."}</p>{" "}
          <button onClick={pay} className="btn btn-primary" style={{ width: "100%", minHeight: "52px", marginTop: "24px", fontSize: "16px" }}>{"Pay " + amount}</button>{" "}
          <button onClick={cancel} className="btn" style={{ width: "100%", marginTop: "8px" }}>{"Cancel"}</button></Sheet> : null}</div>
      </div>
    );
  }
}
