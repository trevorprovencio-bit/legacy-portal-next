'use client';
// Phone: Sign up for a shift. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';
import { POOL, clashWith, hoursNote, hoursOf, isoOf, myShifts, signUp, undoSignUp } from '@/lib/shifts';
import PhoneTabs from '@/components/shell/PhoneTabs';


class Component extends DCLogic {
constructor(p) { super(p); this.state = { picked: null, who: 'Daniel', done: null, filter: 0 }; }
renderVals() {
const fmt = (h) => String(h) + (h === 1 ? ' hr' : ' hrs');
const list = POOL.map(o => ({ id: o.id, date: o.date, mon: o.mon, day: o.day, role: o.role, time: o.time, h: o.hrs, len: fmt(o.hrs) }));
const added = this.shared.added || [], who = (x) => (added.find(a => a.src === x.id) || {}).who;
const s = this.state;
const sel = s.picked == null ? list[0] : list[s.picked];
const on = '2px solid #5266eb', off = '1px solid #d5d9e0';
const dow = (x) => x.date.slice(0, 3);
const ok = [() => true, (x) => dow(x) === 'Mon' || dow(x) === 'Wed', (x) => dow(x) === 'Tue' || dow(x) === 'Thu', (x) => x.h < 2][s.filter];
const shown = list.map((x, i) => ({ ...x, i })).filter(ok);
const mine = myShifts(this.shared), hrs = hoursOf(mine), note = hoursNote(hrs);
const clash = s.picked == null ? null : clashWith(mine, sel, s.who);
const undo = (src) => () => { this.setState({ done: null }); this.share(d => undoSignUp(d, src)); };
return {
shifts: shown.map((x, k) => ({ ...x, first: k === 0 || shown[k - 1].date !== x.date, open: !who(x), mine: !!who(x), who: who(x) || '', undo: undo(x.id), pick: () => this.setState({ picked: x.i }) })),
chips: ['All', 'Mon / Wed', 'Tue / Thu', 'Under 2 hrs'].map((label, i) => ({ label, on: s.filter === i ? 'true' : 'false', bg: s.filter === i ? '#171a33' : '#ffffff', line: s.filter === i ? '#171a33' : '#d5d9e0', color: s.filter === i ? '#ffffff' : '#171a33', pick: () => this.setState({ filter: i }) })),
hrs: String(hrs), pct: Math.min(100, hrs / 18 * 100) + '%',
sheetOpen: s.picked != null, sel, done: !!s.done, doneLabel: s.done || '', note, clash, who: s.who, undoDone: undo(s.src), doneHref: '/calendar?on=' + s.on,
parentABorder: s.who === 'Daniel' ? on : off, parentBBorder: s.who === 'Rachel' ? on : off,
parentABg: s.who === 'Daniel' ? '#f5f6fe' : '#ffffff', parentBBg: s.who === 'Rachel' ? '#f5f6fe' : '#ffffff',
pickDaniel: () => this.setState({ who: 'Daniel' }), pickRachel: () => this.setState({ who: 'Rachel' }),
close: () => this.setState({ picked: null }),
confirm: () => { this.setState({ picked: null, done: s.who + ', ' + sel.role + ' on ' + sel.date, on: isoOf(sel.mon, sel.day), src: sel.id }); this.share(d => signUp(d, sel.id, s.who)); }
};
}
}

export default class MobileShift extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { done, doneLabel, doneHref, note, clash, who, undoDone, hrs, pct, chips, shifts, sheetOpen, sel, pickDaniel, parentABorder, parentABg, pickRachel, parentBBorder, parentBBg, confirm, close } = vals;
    return (
      <div className="b-MobileShift" style={{ display: 'contents' }}>
      <div style={{ position: "relative", display: "flex", flexDirection: "column", boxSizing: "border-box", background: "#f3f4f7" }}>
        <header style={{ display: "flex", alignItems: "center", gap: "4px", height: "64px", padding: "0 12px", background: "#ffffff", borderBottom: "1px solid #eef0f3" }}>
          <DcLink href={"/m"} aria-label="Back" style={{ width: "44px", height: "44px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#171a33" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M15 18l-6-6 6-6" /></svg></DcLink>{" "}
          <h1 style={{ fontSize: "17px", fontWeight: "600" }}>{"Find a shift"}</h1></header>{" "}
        <div style={{ padding: "20px" }}>
          {done ? (<>
            <div role="status" style={{ marginBottom: "16px", padding: "16px", borderRadius: "16px", background: "#e8f5ee", color: "#14532d" }}>
              <p style={{ fontSize: "16px", fontWeight: "600" }}>{"You're signed up"}</p>{" "}
              <p style={{ marginTop: "4px", fontSize: "14px", lineHeight: "1.5" }}>{T(doneLabel)}{". It's on your calendar, and we'll remind you 3 days and 1 day before."}</p>
              <DcLink href={doneHref} className="link" style={{ display: "inline-flex", alignItems: "center", minHeight: "44px" }}>{"See it on the calendar"}</DcLink>
              <button className="btn" onClick={undoDone} style={{ marginLeft: "16px", minHeight: "44px" }}>{"Undo"}</button></div></>) : null}{" "}
          <div style={{ padding: "18px", borderRadius: "20px", background: "#ffffff", border: "1px solid #e3e5eb" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}>
              <span style={{ fontWeight: "600" }}>{"Spring 2027"}</span>
              <span className="muted">{T(hrs)}{" of 18 hrs"}</span></div>{" "}
            <div role="img" aria-label="Volunteer hours progress" style={{ marginTop: "10px", height: "8px", borderRadius: "999px", background: "#eceef2", overflow: "hidden" }}>
              <div style={{ width: `${T(pct)}`, height: "100%", borderRadius: "999px", background: "#5266eb" }}></div></div>{" "}
            <p style={{ marginTop: "10px", fontSize: "14px", fontWeight: note.done ? "600" : "400", color: note.done ? "#14532d" : "#4d5564" }}>{note.text}</p></div>{" "}
          <div className="scroller" style={{ display: "flex", gap: "8px", overflowX: "auto", margin: "16px -20px 0", padding: "0 20px 4px" }}>
            {L(chips).map((c, $index) => (
              <React.Fragment key={$index}>
                <button className="chip" onClick={c?.pick} aria-pressed={A(c?.on)} style={{ background: `${T(c?.bg)}`, borderColor: `${T(c?.line)}`, color: `${T(c?.color)}` }}>{T(c?.label)}</button></React.Fragment>
            ))}</div>{" "}
          {L(shifts).map((s, $index) => (
            <React.Fragment key={$index}>
              {s?.first ? (<>
                <h2 style={{ margin: "20px 0 8px", fontSize: "15px" }}>{T(s?.date)}</h2></>) : null}{" "}
              <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "14px 16px", marginBottom: "8px", borderRadius: "16px", background: "#ffffff", border: "1px solid #e3e5eb" }}>
                <div style={{ flex: "1", minWidth: "0" }}>
                  <p style={{ fontSize: "16px", fontWeight: "600" }}>{T(s?.role)}</p>
                  <p className="muted" style={{ marginTop: "2px", fontSize: "14px" }}>{T(s?.time)}{" · "}{T(s?.len)}</p></div>{" "}
                {s?.open ? (<>
                  <button className="btn btn-primary" onClick={s?.pick} style={{ minHeight: "44px" }}>{"Sign up"}</button></>) : null}
                {s?.mine ? (<>
                  <span style={{ fontSize: "14px", fontWeight: "600", color: "#1d6b3a", whiteSpace: "nowrap" }}>{T(s?.who)}</span>
                  <button className="btn" onClick={s.undo} aria-label={"Undo sign-up, " + s.role + ", " + s.date} style={{ minHeight: "44px" }}>{"Undo"}</button></>) : null}</div></React.Fragment>
          ))}</div>{" "}
        <PhoneTabs active="shift" />{" "}
        {sheetOpen ? (<>
          <div style={{ position: "absolute", inset: "0", zIndex: 20, display: "flex", flexDirection: "column", justifyContent: "flex-end", background: "rgba(23,26,51,0.4)" }}>
            <div role="dialog" aria-label="Confirm sign-up" style={{ position: "sticky", bottom: "0", background: "#ffffff", borderRadius: "24px 24px 0 0", padding: "12px 24px 36px" }}>
              <div style={{ width: "40px", height: "4px", borderRadius: "2px", background: "#d5d9e0", margin: "0 auto 20px" }}></div>{" "}
              <h2 style={{ fontSize: "22px", fontWeight: "500", letterSpacing: "-0.01em" }}>{T(sel?.role)}</h2>{" "}
              <p style={{ marginTop: "4px", fontSize: "15px", color: "#374151" }}>{T(sel?.date)}{" · "}{T(sel?.time)}</p>{" "}
              <p className="muted" style={{ marginTop: "2px", fontSize: "14px" }}>{T(sel?.len)}{" toward your 18 hours"}</p>{" "}
              <p style={{ margin: "20px 0 8px", fontSize: "14px", fontWeight: "600" }}>{"Who's volunteering?"}</p>{" "}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "8px" }}>
                <button onClick={pickDaniel} className="btn" style={{ border: `${T(parentABorder)}`, background: `${T(parentABg)}` }}>{"Daniel"}</button>{" "}
                <button onClick={pickRachel} className="btn" style={{ border: `${T(parentBBorder)}`, background: `${T(parentBBg)}` }}>{"Rachel"}</button></div>{" "}
              <div role="status">{clash ? <p style={{ marginTop: "12px", padding: "12px 14px", borderRadius: "12px", background: "#fff7e6", border: "1px solid #f6e3b8", color: "#6b4a00", fontSize: "14px", lineHeight: "1.5" }}><b style={{ fontWeight: "600" }}>{"These shifts overlap."}</b>{" " + who + " already has " + clash.role + " that day, " + clash.when.split(" · ")[1] + "."}</p> : null}</div>{" "}
              <p className="muted" style={{ marginTop: "16px", fontSize: "13px", lineHeight: "1.5" }}>{"Sign in at the coordinator desk when you arrive to get credit."}</p>{" "}
              <button onClick={confirm} className="btn btn-primary" style={{ width: "100%", minHeight: "52px", marginTop: "20px", fontSize: "16px" }}>{clash ? "Sign up anyway" : "Confirm"}</button>{" "}
              <button onClick={close} className="btn" style={{ width: "100%", marginTop: "8px", border: "none" }}>{"Cancel"}</button></div></div></>) : null}</div>
      </div>
    );
  }
}
