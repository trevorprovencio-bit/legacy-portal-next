'use client';
// Phone: Sign up for a shift. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';


class Component extends DCLogic {
constructor(p) { super(p); this.state = { picked: null, who: 'Daniel', done: null, filter: 0, got: {} }; }
renderVals() {
const list = [
{ date: 'Tue, Mar 16', role: 'Front Desk', time: '11:45 AM – 3:45 PM', len: '4 hrs', h: 4 },
{ date: 'Thu, Mar 18', role: 'Study Hall Monitor', time: '11:45 AM – 3:45 PM', len: '4 hrs', h: 4 },
{ date: 'Mon, Mar 22', role: 'Campus Setup', time: '7:15 – 8:15 AM', len: '1 hr', h: 1 },
{ date: 'Mon, Mar 22', role: 'Hallway Monitor', time: '7:45 AM – 1:00 PM', len: '5¼ hrs', h: 5.25 },
{ date: 'Wed, Mar 24', role: 'Study Hall Monitor', time: '7:45 AM – 1:00 PM', len: '5¼ hrs', h: 5.25 },
{ date: 'Mon, Apr 5', role: 'Campus Setup', time: '7:15 – 8:15 AM', len: '1 hr', h: 1 }
];
const s = this.state;
const sel = s.picked == null ? list[0] : list[s.picked];
const on = '2px solid #5266eb', off = '1px solid #d5d9e0';
const dow = (x) => x.date.slice(0, 3);
const ok = [() => true, (x) => dow(x) === 'Mon' || dow(x) === 'Wed', (x) => dow(x) === 'Tue' || dow(x) === 'Thu', (x) => x.h < 2][s.filter];
const shown = list.map((x, i) => ({ ...x, i })).filter(ok);
const hrs = 7.5 + Object.keys(s.got).reduce((a, k) => a + list[k].h, 0);
return {
shifts: shown.map((x, k) => ({ ...x, first: k === 0 || shown[k - 1].date !== x.date, open: !s.got[x.i], mine: !!s.got[x.i], who: s.got[x.i] || '', pick: () => this.setState({ picked: x.i }) })),
chips: ['All', 'Mon / Wed', 'Tue / Thu', 'Under 2 hrs'].map((label, i) => ({ label, on: s.filter === i ? 'true' : 'false', bg: s.filter === i ? '#171a33' : '#ffffff', line: s.filter === i ? '#171a33' : '#d5d9e0', color: s.filter === i ? '#ffffff' : '#171a33', pick: () => this.setState({ filter: i }) })),
hrs: String(hrs), pct: Math.min(100, hrs / 18 * 100) + '%',
sheetOpen: s.picked != null, sel, done: !!s.done, doneLabel: s.done || '',
parentABorder: s.who === 'Daniel' ? on : off, parentBBorder: s.who === 'Rachel' ? on : off,
parentABg: s.who === 'Daniel' ? '#f5f6fe' : '#ffffff', parentBBg: s.who === 'Rachel' ? '#f5f6fe' : '#ffffff',
pickDaniel: () => this.setState({ who: 'Daniel' }), pickRachel: () => this.setState({ who: 'Rachel' }),
close: () => this.setState({ picked: null }),
confirm: () => this.setState({ picked: null, done: s.who + ', ' + sel.role + ' on ' + sel.date, got: { ...s.got, [s.picked]: s.who } })
};
}
}

export default class MobileShift extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { done, doneLabel, hrs, pct, chips, shifts, sheetOpen, sel, pickDaniel, parentABorder, parentABg, pickRachel, parentBBorder, parentBBg, confirm, close } = vals;
    return (
      <div className="b-MobileShift" style={{ display: 'contents' }}>
      <div style={{ position: "relative", width: "390px", height: "1000px", boxSizing: "border-box", background: "#f3f4f7", overflow: "hidden" }}>
        <header style={{ display: "flex", alignItems: "center", gap: "4px", height: "64px", padding: "0 12px", background: "#ffffff", borderBottom: "1px solid #eef0f3" }}>
          <DcLink href={"/m"} aria-label="Back" style={{ width: "44px", height: "44px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#171a33" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M15 18l-6-6 6-6" /></svg></DcLink>{" "}
          <span style={{ fontSize: "17px", fontWeight: "600" }}>{"Find a shift"}</span></header>{" "}
        <div style={{ padding: "20px" }}>
          {done ? (<>
            <div role="status" style={{ marginBottom: "16px", padding: "16px", borderRadius: "16px", background: "#e8f5ee", color: "#14532d" }}>
              <p style={{ fontSize: "16px", fontWeight: "600" }}>{"You're signed up"}</p>{" "}
              <p style={{ marginTop: "4px", fontSize: "14px", lineHeight: "1.5" }}>{T(doneLabel)}{". We'll remind you 3 days and 1 day before."}</p></div></>) : null}{" "}
          <div style={{ padding: "18px", borderRadius: "20px", background: "#ffffff", border: "1px solid #e3e5eb" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}>
              <span style={{ fontWeight: "600" }}>{"Spring 2027"}</span>
              <span className="muted">{T(hrs)}{" of 18 hrs"}</span></div>{" "}
            <div role="img" aria-label="Volunteer hours progress" style={{ marginTop: "10px", height: "8px", borderRadius: "999px", background: "#eceef2", overflow: "hidden" }}>
              <div style={{ width: `${T(pct)}`, height: "100%", borderRadius: "999px", background: "#5266eb" }}></div></div></div>{" "}
          <div className="scroller" style={{ display: "flex", gap: "8px", overflowX: "auto", margin: "16px -20px 0", padding: "0 20px 4px" }}>
            {L(chips).map((c, $index) => (
              <React.Fragment key={$index}>
                <button className="chip" onClick={c?.pick} aria-pressed={A(c?.on)} style={{ background: `${T(c?.bg)}`, borderColor: `${T(c?.line)}`, color: `${T(c?.color)}` }}>{T(c?.label)}</button></React.Fragment>
            ))}</div>{" "}
          {L(shifts).map((s, $index) => (
            <React.Fragment key={$index}>
              {s?.first ? (<>
                <p className="eyebrow" style={{ margin: "20px 0 8px" }}>{T(s?.date)}</p></>) : null}{" "}
              <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "14px 16px", marginBottom: "8px", borderRadius: "16px", background: "#ffffff", border: "1px solid #e3e5eb" }}>
                <div style={{ flex: "1", minWidth: "0" }}>
                  <p style={{ fontSize: "16px", fontWeight: "600" }}>{T(s?.role)}</p>
                  <p className="muted" style={{ marginTop: "2px", fontSize: "14px" }}>{T(s?.time)}{" · "}{T(s?.len)}</p></div>{" "}
                {s?.open ? (<>
                  <button className="btn btn-primary" onClick={s?.pick} style={{ minHeight: "44px" }}>{"Sign up"}</button></>) : null}
                {s?.mine ? (<>
                  <span style={{ fontSize: "14px", fontWeight: "600", color: "#1d6b3a", whiteSpace: "nowrap" }}>{T(s?.who)}{" ✓"}</span></>) : null}</div></React.Fragment>
          ))}</div>{" "}
        {sheetOpen ? (<>
          <div style={{ position: "absolute", inset: "0", background: "rgba(23,26,51,0.4)" }}>
            <div role="dialog" aria-label="Confirm sign-up" style={{ position: "absolute", left: "0", right: "0", bottom: "0", background: "#ffffff", borderRadius: "24px 24px 0 0", padding: "12px 24px 36px" }}>
              <div style={{ width: "40px", height: "4px", borderRadius: "2px", background: "#d5d9e0", margin: "0 auto 20px" }}></div>{" "}
              <p className="eyebrow">{"Confirm sign-up"}</p>{" "}
              <p style={{ marginTop: "10px", fontSize: "22px", fontWeight: "500", letterSpacing: "-0.01em" }}>{T(sel?.role)}</p>{" "}
              <p style={{ marginTop: "4px", fontSize: "15px", color: "#374151" }}>{T(sel?.date)}{" · "}{T(sel?.time)}</p>{" "}
              <p className="muted" style={{ marginTop: "2px", fontSize: "14px" }}>{T(sel?.len)}{" toward your 18 hours"}</p>{" "}
              <p style={{ margin: "20px 0 8px", fontSize: "14px", fontWeight: "600" }}>{"Who's volunteering?"}</p>{" "}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "8px" }}>
                <button onClick={pickDaniel} className="btn" style={{ border: `${T(parentABorder)}`, background: `${T(parentABg)}` }}>{"Daniel"}</button>{" "}
                <button onClick={pickRachel} className="btn" style={{ border: `${T(parentBBorder)}`, background: `${T(parentBBg)}` }}>{"Rachel"}</button></div>{" "}
              <p className="muted" style={{ marginTop: "16px", fontSize: "13px", lineHeight: "1.5" }}>{"Sign in at the coordinator desk when you arrive to get credit."}</p>{" "}
              <button onClick={confirm} className="btn btn-primary" style={{ width: "100%", minHeight: "52px", marginTop: "20px", fontSize: "16px" }}>{"Confirm"}</button>{" "}
              <button onClick={close} className="btn" style={{ width: "100%", marginTop: "8px", border: "none" }}>{"Cancel"}</button></div></div></>) : null}</div>
      </div>
    );
  }
}
