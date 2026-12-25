'use client';
// Payments. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import { coop } from '@/lib/data';
import { TODAY, shortDay } from '@/lib/co-op-dates';
import DcLink from '@/components/DcLink';
import Explain from '@/components/Explain';
import { SavedCheck } from '@/components/Saved';
import { bill, money } from '@/lib/family-bill';
import { docHref } from '@/lib/documents';
import Sidebar from '@/components/shell/Sidebar';
import TopBar from './TopBar';
import { Icon, ICONS } from '@/components/ui';

class Component extends DCLogic {
renderVals() {
const b = bill(this.shared), group = (g) => b.items.filter(x => x.group === g);
return {
isNew: !!this.shared.isNew, b, dollars: '$' + Math.floor(b.due).toLocaleString('en-US'), cents: money(b.due).slice(-3),
fees: group('fees').map(x => ({ what: x.long, how: x.left === x.amt ? x.how : money(x.amt - x.left) + ' already paid', due: 'Due ' + x.due, amt: money(x.left) })), extras: group('extras').map(x => ({ what: x.label + (x.dueOn ? ' · due ' + shortDay(x.dueOn) : ''), amt: money(x.left) })),
status: b.since ? 'Past due since ' + b.since : b.due ? 'Due ' + shortDay(b.items.map(x => x.dueOn || '2027-01-15').sort()[0]) : b.credit > 0 ? money(b.credit) + ' credit' : this.shared.isNew ? 'Nothing due yet' : 'All paid up', late: !!b.since,
paid: (this.shared.payments || []).map(p => ({ what: shortDay(TODAY) + ' · ' + p.label, amt: money(p.amt) })).reverse()
};
}
}

export default class Payments extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { isNew, fees, b, dollars, cents, extras, status, late, paid } = vals;
    return (
      <div className="b-Payments" style={{ display: 'contents' }}>
      <div style={{ minHeight: "100vh", background: "#f3f4f7" }}>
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
                      <p style={{ marginTop: "8px", fontSize: "48px", fontWeight: "500", letterSpacing: "-0.03em" }}>{dollars}
                        <span style={{ fontSize: "26px", verticalAlign: "top", lineHeight: "1.6" }}>{cents}</span></p>{" "}
                      <p style={{ marginTop: "8px", display: "inline-flex", alignItems: "center", height: "28px", padding: "0 12px", borderRadius: "999px", background: late ? "#fff7e6" : "#e7f6ec", color: late ? "#6b4a00" : "#1d4d2f", fontSize: "13px", fontWeight: "600" }}>{status}</p></div>{" "}
                    {b.due > 0 ? <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "200px" }} className="pay-actions">
                      <DcLink href={"/payments/checkout"} className="btn btn-primary" style={{ minHeight: "52px", fontSize: "16px" }}>{"Review and pay"}</DcLink>{" "}
                      <DcLink href={"/payments/checkout?amount=part"} className="btn">{"Pay part"}</DcLink></div> : null}</section>{" "}
                  <section aria-label="Breakdown" className="card">
                    <h2 style={{ fontSize: "18px", fontWeight: "600" }}>{"What it's for"}</h2>{" "}
                    <div style={{ marginTop: "16px" }}>
                      {b.due === 0 ? <p className="muted" style={{ fontSize: "15px" }}>{"You have no charges right now."}</p> : null}
                      {b.classes > 0 ? <div className="line">
                        <div>
                          <p style={{ fontWeight: "600" }}>{"Class registration"}</p>
                          <p className="muted" style={{ marginTop: "2px", fontSize: "14px" }}>{"Remaining class balance · "}
                            <DcLink href={"/classes"} className="link">{"see classes"}</DcLink></p></div>
                        <p style={{ fontWeight: "600" }}>{money(b.classes)}</p></div> : null}{" "}
                      {b.fees > 0 ? <div className="line">
                        <div>
                          <p style={{ fontWeight: "600" }}>{"Make-up shift fees"}</p>
                          <p className="muted" style={{ marginTop: "2px", fontSize: "14px" }}>{"For missed or late volunteer shifts"}</p></div>
                        <p style={{ fontWeight: "600" }}>{money(b.fees)}</p></div> : null}{" "}
                      {L(fees).map((f, $index) => (
                        <React.Fragment key={$index}>
                          <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", padding: "10px 0 10px 20px", fontSize: "14px" }}>
                            <div>
                              <p>{T(f?.what)}</p>
                              <p className="muted" style={{ marginTop: "2px", fontSize: "13px" }}>{f.how}</p>
                              <p className="muted" style={{ marginTop: "2px", fontSize: "13px" }}>{T(f?.due)}</p></div>
                            <p>{T(f?.amt)}</p></div></React.Fragment>
                      ))}{" "}
                      {b.fees > 0 ? <Explain ask="Why do I have these fees?" topic="make-up-fees" className="pb-3"><p>{"If you're 15 or more minutes late, you owe one more shift of the same length. If you miss a shift, you owe that one and one more. Each of those hours is $22.50. If one looks wrong, message the coordinators before you pay it."}</p></Explain> : null}
                      {L(extras).map((x, i) => (
                        <div className="line" key={i}>
                          <p style={{ fontWeight: "600" }}>{x.what}</p>
                          <p style={{ fontWeight: "600" }}>{x.amt}</p></div>
                      ))}</div>{" "}
                    <p className="muted" style={{ marginTop: "16px", fontSize: "14px" }}>{"Question about a fee? "}
                      <DcLink href={"/messages?to=Volunteer%20coordinators"} className="link">{"Message the coordinators"}</DcLink></p></section></div>{" "}
                <div style={{ flex: "1 1 300px", minWidth: "0", display: "flex", flexDirection: "column", gap: "24px" }}>
                  <section aria-label="Payment method" className="card">
                    <h2 style={{ fontSize: "18px", fontWeight: "600" }}>{"Payment method"}</h2>{" "}
                    <div style={{ display: "flex", alignItems: "center", gap: "12px", marginTop: "16px", padding: "14px", borderRadius: "12px", border: "1px solid #e3e5eb" }}>
                      <span style={{ width: "40px", height: "28px", borderRadius: "6px", background: "#eef0fd", color: "#3a47b8", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><Icon d={ICONS.card} size={18} /></span>
                      <span style={{ flex: "1", fontSize: "15px" }}>{isNew ? "None saved yet" : coop.family.card.label}</span>
                      {isNew ? null : <DcLink href={"/payments/checkout"} className="link">{"Change"}</DcLink>}</div>{" "}
                    <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", minHeight: "48px", marginTop: "12px", fontSize: "15px" }}>{"Autopay class fees monthly"}
                      <SavedCheck id="autopay" style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} /></label></section>{" "}
                  <section aria-label="Charter funds" className="card">
                    <h2 style={{ fontSize: "18px", fontWeight: "600" }}>{"Charter funds"}</h2>{" "}
                    <p className="muted" style={{ marginTop: "8px", fontSize: "14px", lineHeight: "1.5" }}>{"When you register for spring, choose which classes your charter school pays for."}</p>{" "}
                    <DcLink href={"/registration"} className="link" style={{ display: "inline-block", marginTop: "12px" }}>{"Go to spring registration"}</DcLink></section>{" "}
                  <section aria-label="History" className="card">
                    <h2 style={{ fontSize: "18px", fontWeight: "600" }}>{"History"}</h2>{" "}
                    {L(paid).map((x, i) => (
                      <div className="line" key={i}>
                        <span className="muted">{x.what}</span>
                        <span>{x.amt}</span></div>
                    ))}{" "}
                    {isNew ? (paid.length ? null : <p className="muted" style={{ marginTop: "12px", fontSize: "15px" }}>{"Payments and receipts will show here."}</p>) : <>
                    {coop.family.pastPayments.map((x, i) => (
                      <React.Fragment key={x.date}>{i ? " " : null}<div className="line" style={i ? undefined : { marginTop: "12px" }}>
                        <span className="muted">{shortDay(x.date) + " · " + x.label}</span>
                        <span>{money(x.amt)}</span></div></React.Fragment>
                    ))}{" "}
                    <DcLink href={docHref('statement')} className="link" style={{ display: "inline-block", marginTop: "12px" }}>{"Download statement"}</DcLink></>}</section></div></div></main></div></div></div>
      </div>
    );
  }
}
