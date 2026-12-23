'use client';
// Order lunch. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';
import Sidebar from '@/components/shell/Sidebar';
import TopBar from './TopBar';

class Component extends DCLogic {
constructor(p) { super(p); this.state = { pick: { 1: 0 }, placed: false }; }
renderVals() {
const s = this.state;
const D = [['Monday, Jan 11', 'Mon'], ['Tuesday, Jan 12', 'Tue'], ['Wednesday, Jan 13', 'Wed'], ['Thursday, Jan 14', 'Thu']];
const MENU = [['Turkey sandwich', 7.5], ['Cheese pizza', 6.5], ['Chicken quesadilla', 7.5], ['Garden salad', 6.0]];
const money = (n) => '$' + n.toFixed(2);
const lines = D.map(([, short], d) => s.pick[d] == null ? null : { day: short, item: MENU[s.pick[d]][0], n: MENU[s.pick[d]][1] }).filter(Boolean);
const tot = lines.reduce((a, l) => a + l.n, 0);
return {
ordering: !s.placed, placed: s.placed,
days: D.map(([label], d) => ({ label, picked: s.pick[d] == null ? 'No lunch' : money(MENU[s.pick[d]][1]), items: MENU.map(([name, price], i) => { const on = s.pick[d] === i; return { label: name + ' · ' + money(price), on: on ? 'true' : 'false', bg: on ? '#171a33' : '#ffffff', line: on ? '#171a33' : '#d5d9e0', color: on ? '#ffffff' : '#171a33', pick: () => this.setState({ pick: { ...s.pick, [d]: on ? undefined : i } }) }; }) })),
lines: lines.map(l => ({ ...l, price: money(l.n) })), none: lines.length === 0,
total: money(tot), count: String(lines.length),
place: () => { if (lines.length) this.setState({ placed: true }); }, edit: () => this.setState({ placed: false })
};
}
}

export default class LunchOrder extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { ordering, days, lines, none, total, place, placed, count, edit } = vals;
    return (
      <div className="b-LunchOrder" style={{ display: 'contents' }}>
      <div style={{ minHeight: "1030px", background: "#f3f4f7" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "stretch", minHeight: "inherit" }}>
          <Sidebar active={"resources"} />{" "}
          <div style={{ flex: "999 1 640px", minWidth: "0" }}>
            <TopBar />{" "}
            <main style={{ maxWidth: "1040px", margin: "0 auto", padding: "40px 40px 64px" }}>
              <DcLink href={"/resources"} className="link">{"← Resources"}</DcLink>{" "}
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "16px", marginTop: "12px" }}>
                <div>
                  <h1 style={{ fontSize: "28px", fontWeight: "500", letterSpacing: "-0.015em" }}>{"Order lunch"}</h1>
                  <p className="muted" style={{ marginTop: "6px", fontSize: "15px" }}>{"For Lucy · week of Jan 11 · orders close Friday at noon"}</p></div></div>{" "}
              {ordering ? (<>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "24px", alignItems: "flex-start", marginTop: "28px" }}>
                  <div style={{ flex: "2 1 480px", minWidth: "0", display: "flex", flexDirection: "column", gap: "16px" }}>
                    {L(days).map((d, $index) => (
                      <React.Fragment key={$index}>
                        <section className="card" style={{ padding: "22px 24px" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                            <h2 style={{ fontSize: "17px" }}>{T(d?.label)}</h2>
                            <span className="muted" style={{ fontSize: "13px" }}>{T(d?.picked)}</span></div>{" "}
                          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "14px" }}>
                            {L(d?.items).map((i, $index) => (
                              <React.Fragment key={$index}>
                                <button className="chip" onClick={i?.pick} aria-pressed={A(i?.on)} style={{ background: `${T(i?.bg)}`, borderColor: `${T(i?.line)}`, color: `${T(i?.color)}` }}>{T(i?.label)}</button></React.Fragment>
                            ))}</div></section></React.Fragment>
                    ))}</div>{" "}
                  <aside className="card" style={{ flex: "1 1 280px", minWidth: "0" }}>
                    <h2 style={{ fontSize: "18px" }}>{"Your order"}</h2>{" "}
                    {L(lines).map((l, $index) => (
                      <React.Fragment key={$index}>
                        <div className="line">
                          <span>{T(l?.day)}{" · "}{T(l?.item)}</span>
                          <span>{T(l?.price)}</span></div></React.Fragment>
                    ))}{" "}
                    {none ? (<>
                      <p className="muted" style={{ marginTop: "12px", fontSize: "14px" }}>{"Pick a meal for any day you want lunch."}</p></>) : null}{" "}
                    <div className="line" style={{ fontSize: "17px", fontWeight: "600" }}>
                      <span>{"Total"}</span>
                      <span>{T(total)}</span></div>{" "}
                    <button className="btn btn-primary" onClick={place} style={{ width: "100%", minHeight: "52px", marginTop: "16px", fontSize: "16px" }}>{"Place order"}</button>{" "}
                    <p className="muted" style={{ marginTop: "12px", fontSize: "13px" }}>{"Added to your balance. Allergies? Note them in Account."}</p></aside></div></>) : null}{" "}
              {placed ? (<>
                <section className="card" style={{ maxWidth: "560px", marginTop: "28px", padding: "40px" }}>
                  <h2 style={{ fontSize: "22px" }}>{"Lunch is ordered"}</h2>{" "}
                  <p className="muted" style={{ marginTop: "8px", fontSize: "15px" }}>{T(count)}{" lunches for the week of Jan 11 · "}{T(total)}{" added to your balance."}</p>{" "}
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "24px" }}>
                    <DcLink href={"/"} className="btn btn-primary">{"Back to Home"}</DcLink>
                    <button className="btn" onClick={edit}>{"Change order"}</button></div></section></>) : null}</main></div></div></div>
      </div>
    );
  }
}
