'use client';
// Phone: Home. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import { TODAY, shortDay, weekday } from '@/lib/co-op-dates';
import { initials, parentNames } from '@/lib/who';
import DcLink from '@/components/DcLink';
import KidSwitch from '@/components/KidSwitch';
import { classPath } from '@/lib/routes';
import { dayPlan, fallClasses, kidOf } from '@/lib/timetable';
import { bill, money } from '@/lib/family-bill';
import { calFor } from '@/lib/shift-calendar';
import { GOAL, NEXT_SHIFT, NEXT_SHIFT_TEXT, hoursOf, myShifts, toggleOffer } from '@/lib/shifts';
import { latestUpdates } from '@/lib/teaching';
import PhoneTabs from '@/components/shell/PhoneTabs';


class Component extends DCLogic {
constructor(p) { super(p); this.state = { cal: false, calMenu: false }; }
renderVals() {
const d = this.shared, b = bill(d), hours = hoursOf(myShifts(d));
return {
due: b.due > 0 ? money(b.due) : null, dueNote: b.feeCount ? 'Includes ' + b.feeCount + (b.feeCount === 1 ? ' make-up fee' : ' make-up fees') : 'See what it covers',
hours, hoursPct: Math.min(100, hours / GOAL * 100) + '%', offered: !!(d.offered || {})[NEXT_SHIFT.id], swap: () => this.share(x => toggleOffer(x, NEXT_SHIFT.id)),
sh: (() => { const c = calFor(NEXT_SHIFT.role, NEXT_SHIFT.iso, NEXT_SHIFT.time); const st = this.state; return { calLabel: st.cal ? 'Added' : 'Phone calendar', calOpen: st.calMenu ? 'true' : 'false', calMenu: !!st.calMenu, gcal: c.google, calToggle: () => this.setState({ calMenu: !st.calMenu }), calDone: () => this.setState({ calMenu: false, cal: true }), calIcs: () => { c.ics(); this.setState({ calMenu: false, cal: true }); } }; })(),
news: latestUpdates(d, [kidOf(d).name])[0], kidName: kidOf(d).name, today: dayPlan(fallClasses(kidOf(d).name), 1).map(c => ({ time: c.start, name: c.name, href: c.lunch ? '/lunch' : classPath(c.name) }))
};
}
}

export default class MobileHome extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { news, kidName, today, sh, due, dueNote, hours, hoursPct, offered, swap } = vals;
    return (
      <div className="b-MobileHome" style={{ display: 'contents' }}>
      <div style={{ position: "relative", display: "flex", flexDirection: "column", boxSizing: "border-box", background: "#f3f4f7" }}>
        <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: "64px", padding: "0 20px", background: "#ffffff", borderBottom: "1px solid #eef0f3" }}>
          <span style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ width: "32px", height: "32px", borderRadius: "50%", background: "#171a33", color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: "700" }}>{"CG"}</span>
            <span style={{ fontSize: "15px", fontWeight: "700" }}>{"Cedar Grove Co-op"}</span></span>{" "}
          <DcLink href={"/m/more"} aria-label={initials(this.shared) + ", your account"} style={{ width: "40px", height: "40px", borderRadius: "50%", background: "#f1f3f6", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: "600", color: "#171a33", textDecoration: "none" }}>{initials(this.shared)}</DcLink></header>{" "}
        <div style={{ padding: "24px 20px 32px", display: "flex", flexDirection: "column", gap: "16px" }}>
          <div>
            <h1 style={{ fontSize: "28px", fontWeight: "500", letterSpacing: "-0.02em" }}>{"Hi, " + parentNames(this.shared)[0]}</h1>
            <p className="muted" style={{ marginTop: "4px", fontSize: "15px" }}>{weekday(TODAY) + ", " + shortDay(TODAY)}</p></div>{" "}
          {due ? <DcLink href={"/m/pay"} className="card" style={{ display: "flex", alignItems: "center", gap: "14px", padding: "16px 18px", background: "#fff7e6", borderColor: "#f6e3b8", textDecoration: "none", color: "#171a33" }}>
            <span style={{ flex: "1" }}>
              <span style={{ display: "block", fontSize: "16px", fontWeight: "600" }}>{due}{" due"}</span>
              <span style={{ display: "block", marginTop: "2px", fontSize: "14px", color: "#6b4a00" }}>{dueNote}</span></span>{" "}
            <span className="btn btn-primary" style={{ minHeight: "44px" }}>{"Pay"}</span></DcLink> : null}{" "}
          <section className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <h2 style={{ fontSize: "18px" }}>{kidName + "'s classes today"}</h2>
              <DcLink href={"/m/schedule"} className="link" style={{ fontSize: "14px", fontWeight: "600", textDecoration: "none" }}>{"Week"}</DcLink></div>{" "}
            <div style={{ margin: "14px 0 16px" }}><KidSwitch /></div>
            <div style={{ marginTop: "8px" }}>
              {today.length ? null : <p className="muted" style={{ fontSize: "15px" }}>{"No classes today."}</p>}
              {L(today).map((c, $index) => (
                <React.Fragment key={$index}>
                  <DcLink href={R(c?.href)} style={{ display: "flex", alignItems: "center", gap: "14px", minHeight: "52px", borderTop: "1px solid #eef0f3", textDecoration: "none", color: "#171a33" }}>
                    <span className="muted" style={{ width: "72px", fontSize: "14px" }}>{T(c?.time)}</span>
                    <span style={{ flex: "1", fontSize: "16px", fontWeight: "500" }}>{T(c?.name)}</span></DcLink></React.Fragment>
              ))}</div></section>{" "}
          <section className="card">
            <h2 style={{ fontSize: "18px" }}>{"Next volunteer shift"}</h2>{" "}
            <p style={{ marginTop: "10px", fontSize: "16px", fontWeight: "600" }}>{NEXT_SHIFT.role}</p>{" "}
            <p className="muted" style={{ marginTop: "4px", fontSize: "15px" }}>{NEXT_SHIFT_TEXT}</p>{" "}
            <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 3fr) minmax(0, 2fr)", gap: "8px", marginTop: "16px" }}>
              <span style={{ position: "relative", display: "flex", minWidth: "0" }}>
                <button className="btn" onClick={sh?.calToggle} data-pop="" aria-expanded={A(sh?.calOpen)} style={{ width: "100%", boxSizing: "border-box", padding: "0 12px" }}>{T(sh?.calLabel)}</button>{" "}
                {sh?.calMenu ? (<>
                  <span role="group" aria-label="Calendar apps" style={{ position: "absolute", zIndex: "30", top: "calc(100% + 6px)", left: "0", width: "220px", padding: "6px", borderRadius: "14px", background: "#ffffff", border: "1px solid #e3e5eb", boxShadow: "0 12px 32px rgba(23,26,51,0.14)", display: "flex", flexDirection: "column" }}>
                    <span style={{ padding: "8px 10px 4px", fontSize: "12px", fontWeight: "600", color: "#555b6c" }}>{"Add to your calendar"}</span>{" "}
                    <DcLink href={R(sh?.gcal)} target="_blank" rel="noopener" onClick={sh?.calDone} style={{ display: "flex", alignItems: "center", minHeight: "40px", padding: "0 10px", borderRadius: "10px", color: "#171a33", textDecoration: "none", fontSize: "14px" }}>{"Google Calendar"}</DcLink>{" "}
                    <button onClick={sh?.calIcs} style={{ display: "flex", alignItems: "center", minHeight: "40px", padding: "0 10px", border: "none", borderRadius: "10px", background: "transparent", color: "#171a33", font: "14px Inter, sans-serif", textAlign: "left", cursor: "pointer" }}>{"Apple Calendar"}</button>{" "}
                    <button onClick={sh?.calIcs} style={{ display: "flex", alignItems: "center", minHeight: "40px", padding: "0 10px", border: "none", borderRadius: "10px", background: "transparent", color: "#171a33", font: "14px Inter, sans-serif", textAlign: "left", cursor: "pointer" }}>{"Outlook"}</button></span></>) : null}</span>{" "}
              <button onClick={swap} aria-pressed={offered} className="btn" style={{ flex: "1 1 auto", boxSizing: "border-box", padding: "0 12px", whiteSpace: "nowrap" }}>{offered ? "Offered" : "Offer to swap"}</button></div>{" "}
            {offered ? <p className="muted" style={{ marginTop: "10px", fontSize: "13px" }}>{"On the swap board. It stays yours until another parent takes it. Tap again to take it back."}</p> : null}{" "}
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: "20px", fontSize: "14px" }}>
              <span style={{ fontWeight: "600" }}>{"Spring hours"}</span>
              <span className="muted">{hours}{" of " + GOAL + " signed up"}</span></div>{" "}
            <div aria-hidden="true" style={{ marginTop: "8px", height: "8px", borderRadius: "999px", background: "#eceef2", overflow: "hidden" }}>
              <div style={{ width: hoursPct, height: "100%", borderRadius: "999px", background: "#b9c1f6" }}></div></div>{" "}
            <DcLink href={"/m/shift"} className="btn btn-primary" style={{ width: "100%", boxSizing: "border-box", marginTop: "16px" }}>{"Find a shift"}</DcLink></section>{" "}
          {news ? <DcLink href={classPath(news.cls)} className="card" style={{ display: "block", textDecoration: "none", color: "#171a33" }}>
            <h2 style={{ fontSize: "18px" }}>{"From teachers"}</h2>{" "}
            <p className="muted" style={{ marginTop: "10px", fontSize: "13px" }}>{news.cls}{" · "}{news.teacher}{" · "}{news.when}</p>{" "}
            <p style={{ marginTop: "4px", fontSize: "16px", fontWeight: "600" }}>{news.title}</p>{" "}
            <p className="muted" style={{ marginTop: "4px", fontSize: "15px", lineHeight: "1.5" }}>{news.body}</p></DcLink> : null}</div>{" "}
        <PhoneTabs active="home" /></div>
      </div>
    );
  }
}
