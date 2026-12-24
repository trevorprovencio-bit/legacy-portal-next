'use client';
// Phone: Schedule. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import { coop } from '@/lib/data';
import { addDays, shortDay } from '@/lib/co-op-dates';
import DcLink from '@/components/DcLink';
import KidSwitch from '@/components/KidSwitch';
import { LUNCH_WEEK, MENU } from '@/lib/family-bill';
import { classPath } from '@/lib/routes';
import { heldBack } from '@/lib/approval';
import { DAYS, dayPlan, fallClasses, kidOf } from '@/lib/timetable';
import { springSlots } from '@/lib/spring-catalog';
import PhoneTabs from '@/components/shell/PhoneTabs';


class Component extends DCLogic {
constructor(p) { super(p); this.state = { day: 1 }; }
renderVals() {
const kid = kidOf(this.shared), d = this.state.day, isNew = !!this.shared.isNew, slots = isNew ? springSlots(this.shared, kid.name) : fallClasses(kid.name), plan = dayPlan(slots, d);
const pick = (this.shared.lunch || {})[kid.name], meal = pick && pick[d] != null ? MENU[pick[d]][0] : null;
return {
none: !plan.length, kidName: kid.name, isNew, held: heldBack(this.shared), toRegister: isNew && !slots.length, dayName: DAYS[d] + (d === 1 && !isNew ? ' · Today' : ''),
days: DAYS.map((w, i) => ({ label: w.slice(0, 3), sel: i === d ? 'true' : 'false', bg: i === d ? '#ffffff' : 'transparent', pick: () => this.setState({ day: i }) })),
items: plan.map(c => ({ ...c, href: c.lunch ? '/lunch' : classPath(c.name), meta: c.lunch ? (meal ? 'Ordered for ' + shortDay(addDays(coop.lunch.week, d)) + ': ' + meal : 'Order for the week of ' + LUNCH_WEEK) : [c.teacher, c.room].filter(Boolean).join(' · '), bg: c.lunch ? '#f1f3f6' : '#ffffff', line: c.lunch ? '#f1f3f6' : '#ececf1' }))
};
}
}

export default class MobileSchedule extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { isNew, held, toRegister, dayName, days, items, none, kidName } = vals;
    return (
      <div className="b-MobileSchedule" style={{ display: 'contents' }}>
      <div style={{ position: "relative", display: "flex", flexDirection: "column", boxSizing: "border-box", background: "#f3f4f7" }}>
        <header style={{ display: "flex", alignItems: "center", height: "64px", padding: "0 20px", background: "#ffffff", borderBottom: "1px solid #eef0f3" }}>
          <span style={{ fontSize: "17px", fontWeight: "600" }}>{"Schedule"}</span></header>{" "}
        <div style={{ padding: "24px 20px 32px" }}>
          <h1 style={{ fontSize: "26px", fontWeight: "500", letterSpacing: "-0.02em" }}>{T(dayName)}</h1>{" "}
          <p className="muted" style={{ marginTop: "6px", fontSize: "15px" }}>{(isNew ? "Spring 2027 · " : "Fall 2026 · ") + kidName}</p>{" "}
          <div style={{ marginTop: "14px" }}><KidSwitch /></div>{" "}
          <div role="tablist" aria-label="Day" style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "4px", marginTop: "16px", padding: "4px", borderRadius: "14px", background: "#eceef2" }}>
            {L(days).map((d, $index) => (
              <React.Fragment key={$index}>
                <button role="tab" aria-selected={A(d?.sel)} onClick={d?.pick} style={{ minHeight: "44px", border: "none", borderRadius: "10px", background: `${T(d?.bg)}`, font: "600 15px Inter, sans-serif", color: "#171a33", cursor: "pointer" }}>{T(d?.label)}</button></React.Fragment>
            ))}</div>{" "}
          <div style={{ marginTop: "20px", display: "flex", flexDirection: "column", gap: "10px" }}>
            {toRegister ? <section className="card"><h2 style={{ fontSize: "18px" }}>{"No classes yet"}</h2><p className="muted" style={{ margin: "6px 0 16px", fontSize: "15px" }}>{held ? "You can choose " + kidName + "'s classes once the office approves your family." : "Register for spring to fill " + kidName + "'s week."}</p><DcLink href={held ? "/m" : "/registration"} className="btn btn-primary">{held ? "See what’s next" : "Choose spring classes"}</DcLink></section> : none ? <p className="muted" style={{ fontSize: "15px" }}>{kidName + " has no classes this day."}</p> : null}
            {L(items).map((c, $index) => (
              <React.Fragment key={$index}>
                <div style={{ display: "flex", gap: "14px", alignItems: "stretch" }}>
                  <div style={{ width: "56px", flex: "none", paddingTop: "16px", textAlign: "right" }}>
                    <p style={{ fontSize: "14px", fontWeight: "600" }}>{T(c?.start)}</p>
                    <p className="muted" style={{ fontSize: "12px" }}>{T(c?.end)}</p></div>{" "}
                  <DcLink href={R(c?.href)} style={{ display: "block", flex: "1", padding: "14px 16px", borderRadius: "16px", background: `${T(c?.bg)}`, border: `1px solid ${T(c?.line)}`, textDecoration: "none", color: "#171a33" }}>
                    <p style={{ fontSize: "16px", fontWeight: "600" }}>{T(c?.name)}</p>
                    <p className="muted" style={{ marginTop: "2px", fontSize: "13px" }}>{T(c?.meta)}</p></DcLink></div></React.Fragment>
            ))}</div></div>{" "}
        <PhoneTabs active="schedule" /></div>
      </div>
    );
  }
}
