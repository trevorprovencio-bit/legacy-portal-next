'use client';
// Phone: More. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';
import { coopDates, shortDay, TODAY } from '@/lib/co-op-dates';
import { siteOf } from '@/lib/site-settings';
import { regIsOpen, regOf } from '@/lib/spring-catalog';
import { heldBack } from '@/lib/approval';
import { kidsOf } from '@/lib/timetable';
import { familyName, initials, listNames, parentName } from '@/lib/who';
import PhoneTabs from '@/components/shell/PhoneTabs';


class Component extends DCLogic {
renderVals() {
const d = this.shared, kids = kidsOf(d).map(k => k.name), next = coopDates(d).find(x => x.type === 'event' && x.date > TODAY);
return {
msgNote: d.readMessages ? 'Teachers and coordinators' : d.isNew ? '1 new from the office' : '2 new from teachers', store: siteOf(d).links.store,
classNote: listNames(kids) + '’s class pages', ini: initials(d), parent: parentName(d), students: familyName(d) + ' family · ' + kids.length + (kids.length === 1 ? ' student' : ' students'),
eventNote: next ? next.title + ' · ' + shortDay(next.date) : 'What’s coming up', regNote: regOf(d).done ? 'You’re registered for spring' : heldBack(d) ? 'Waiting for the office' : regIsOpen(d) ? 'Spring 2027 is open' : 'Closed right now'
};
}
}

export default class MobileMore extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { ini, parent, students, msgNote, classNote, store, eventNote, regNote } = vals;
    return (
      <div className="b-MobileMore" style={{ display: 'contents' }}>
      <div style={{ position: "relative", display: "flex", flexDirection: "column", boxSizing: "border-box", background: "#f3f4f7" }}>
        <header style={{ display: "flex", alignItems: "center", gap: "12px", height: "64px", padding: "0 20px", background: "#ffffff", borderBottom: "1px solid #eef0f3" }}>
          <h1 style={{ fontSize: "17px", fontWeight: "600" }}>{"More"}</h1></header>{" "}
        <div style={{ padding: "24px 20px 32px", display: "flex", flexDirection: "column", gap: "16px" }}>
          <section className="card" style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <span style={{ width: "48px", height: "48px", borderRadius: "50%", background: "#e4e7fc", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "600", color: "#3a47b8" }}>{ini}</span>{" "}
            <span style={{ flex: "1" }}>
              <span style={{ display: "block", fontSize: "17px", fontWeight: "600" }}>{parent}</span>
              <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "14px" }}>{students}</span></span></section>{" "}
          <section className="card" style={{ padding: "4px 20px" }}>
            <DcLink href={"/messages"} style={{ display: "flex", alignItems: "center", gap: "12px", minHeight: "64px", textDecoration: "none", color: "#171a33" }}>
              <span style={{ flex: "1" }}>
                <span style={{ display: "block", fontSize: "16px", fontWeight: "600" }}>{"Messages"}</span>
                <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{msgNote}</span></span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9aa0ad" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="m9 6 6 6-6 6" /></svg></DcLink>{" "}
            <DcLink href={"/classes"} style={{ display: "flex", alignItems: "center", gap: "12px", minHeight: "64px", borderTop: "1px solid #eef0f3", textDecoration: "none", color: "#171a33" }}>
              <span style={{ flex: "1" }}>
                <span style={{ display: "block", fontSize: "16px", fontWeight: "600" }}>{"Classes"}</span>
                <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{classNote}</span></span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9aa0ad" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="m9 6 6 6-6 6" /></svg></DcLink>{" "}
            <DcLink href={"/calendar"} style={{ display: "flex", alignItems: "center", gap: "12px", minHeight: "64px", borderTop: "1px solid #eef0f3", textDecoration: "none", color: "#171a33" }}>
              <span style={{ flex: "1" }}>
                <span style={{ display: "block", fontSize: "16px", fontWeight: "600" }}>{"Calendar"}</span>
                <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{"Class days, breaks and deadlines"}</span></span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9aa0ad" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="m9 6 6 6-6 6" /></svg></DcLink>{" "}
            <DcLink href={"/events"} style={{ display: "flex", alignItems: "center", gap: "12px", minHeight: "64px", borderTop: "1px solid #eef0f3", textDecoration: "none", color: "#171a33" }}>
              <span style={{ flex: "1" }}>
                <span style={{ display: "block", fontSize: "16px", fontWeight: "600" }}>{"Events"}</span>
                <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{eventNote}</span></span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9aa0ad" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="m9 6 6 6-6 6" /></svg></DcLink>{" "}
            <DcLink href={"/lunch"} style={{ display: "flex", alignItems: "center", gap: "12px", minHeight: "64px", borderTop: "1px solid #eef0f3", textDecoration: "none", color: "#171a33" }}>
              <span style={{ flex: "1" }}>
                <span style={{ display: "block", fontSize: "16px", fontWeight: "600" }}>{"Order lunch"}</span>
                <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{"Orders close Friday at noon"}</span></span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9aa0ad" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="m9 6 6 6-6 6" /></svg></DcLink>{" "}
            <DcLink href={"/registration"} style={{ display: "flex", alignItems: "center", gap: "12px", minHeight: "64px", borderTop: "1px solid #eef0f3", textDecoration: "none", color: "#171a33" }}>
              <span style={{ flex: "1" }}>
                <span style={{ display: "block", fontSize: "16px", fontWeight: "600" }}>{"Registration"}</span>
                <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{regNote}</span></span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9aa0ad" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="m9 6 6 6-6 6" /></svg></DcLink>{" "}
            <DcLink href={"/resources"} style={{ display: "flex", alignItems: "center", gap: "12px", minHeight: "64px", borderTop: "1px solid #eef0f3", textDecoration: "none", color: "#171a33" }}>
              <span style={{ flex: "1" }}>
                <span style={{ display: "block", fontSize: "16px", fontWeight: "600" }}>{"Resources"}</span>
                <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{"Calendars, forms and handbooks"}</span></span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9aa0ad" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="m9 6 6 6-6 6" /></svg></DcLink>{" "}
            <DcLink href={"/resources/charter-packet"} style={{ display: "flex", alignItems: "center", gap: "12px", minHeight: "64px", borderTop: "1px solid #eef0f3", textDecoration: "none", color: "#171a33" }}>
              <span style={{ flex: "1" }}>
                <span style={{ display: "block", fontSize: "16px", fontWeight: "600" }}>{"Charter packet"}</span>
                <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{"Everything teachers posted, one download"}</span></span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9aa0ad" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="m9 6 6 6-6 6" /></svg></DcLink>{" "}
            <DcLink href={"/account"} style={{ display: "flex", alignItems: "center", gap: "12px", minHeight: "64px", borderTop: "1px solid #eef0f3", textDecoration: "none", color: "#171a33" }}>
              <span style={{ flex: "1" }}>
                <span style={{ display: "block", fontSize: "16px", fontWeight: "600" }}>{"Account"}</span>
                <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{"Family, students, notifications"}</span></span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9aa0ad" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="m9 6 6 6-6 6" /></svg></DcLink></section>{" "}
          <DcLink href={store} className="card" style={{ display: "block", textDecoration: "none", color: "#171a33", background: "#f7f7f9" }}>
            <span style={{ display: "block", fontSize: "12px", fontWeight: "500", color: "#3a47b8" }}>{"Spirit wear"}</span>
            <span style={{ display: "block", marginTop: "6px", fontSize: "15px", fontWeight: "500" }}>{"Cedar Grove shirts and hoodies"}</span>
            <span style={{ display: "block", marginTop: "6px", fontSize: "14px", color: "#4555d9" }}>{"Shop the store"}</span></DcLink>{" "}
          <DcLink href={"/sign-in"} className="btn" style={{ boxSizing: "border-box", width: "100%" }}>{"Sign out"}</DcLink></div>{" "}
        <PhoneTabs active="more" /></div>
      </div>
    );
  }
}
