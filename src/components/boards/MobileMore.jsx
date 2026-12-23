'use client';
// Phone: More. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';


class Component extends DCLogic {
renderVals() { return {}; }
}

export default class MobileMore extends Component {
  render() {
    const vals = this.renderVals() || {};
    const {  } = vals;
    return (
      <div className="b-MobileMore" style={{ display: 'contents' }}>
      <div style={{ position: "relative", width: "390px", height: "1140px", boxSizing: "border-box", background: "#f3f4f7", overflow: "hidden" }}>
        <header style={{ display: "flex", alignItems: "center", gap: "12px", height: "64px", padding: "0 20px", background: "#ffffff", borderBottom: "1px solid #eef0f3" }}>
          <span style={{ fontSize: "17px", fontWeight: "600" }}>{"More"}</span></header>{" "}
        <div style={{ padding: "24px 20px 120px", display: "flex", flexDirection: "column", gap: "16px" }}>
          <section className="card" style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <span style={{ width: "48px", height: "48px", borderRadius: "50%", background: "#e4e7fc", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "600", color: "#3a47b8" }}>{"DC"}</span>{" "}
            <span style={{ flex: "1" }}>
              <span style={{ display: "block", fontSize: "17px", fontWeight: "600" }}>{"Daniel Carter"}</span>
              <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "14px" }}>{"Carter family · 2 students"}</span></span></section>{" "}
          <section className="card" style={{ padding: "4px 20px" }}>
            <DcLink href={"/messages"} style={{ display: "flex", alignItems: "center", gap: "12px", minHeight: "64px", borderTop: "1px solid #eef0f3", textDecoration: "none", color: "#171a33" }}>
              <span style={{ flex: "1" }}>
                <span style={{ display: "block", fontSize: "16px", fontWeight: "600" }}>{"Messages"}</span>
                <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{"2 new from teachers"}</span></span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9aa0ad" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="m9 6 6 6-6 6" /></svg></DcLink>{" "}
            <DcLink href={"/classes"} style={{ display: "flex", alignItems: "center", gap: "12px", minHeight: "64px", borderTop: "1px solid #eef0f3", textDecoration: "none", color: "#171a33" }}>
              <span style={{ flex: "1" }}>
                <span style={{ display: "block", fontSize: "16px", fontWeight: "600" }}>{"Classes"}</span>
                <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{"Lucy’s class pages"}</span></span>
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
                <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{"Parent’s Night Out · Jan 9"}</span></span>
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
                <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{"Spring 2027 is open"}</span></span>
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
          <DcLink href={"#"} className="card" style={{ display: "block", textDecoration: "none", color: "#171a33", background: "#f7f7f9" }}>
            <span style={{ display: "block", fontSize: "12px", fontWeight: "500", color: "#3a47b8" }}>{"Spirit wear"}</span>
            <span style={{ display: "block", marginTop: "6px", fontSize: "15px", fontWeight: "500" }}>{"Cedar Grove shirts and hoodies"}</span>
            <span style={{ display: "block", marginTop: "6px", fontSize: "14px", color: "#4555d9" }}>{"Shop the store ↗"}</span></DcLink>{" "}
          <DcLink href={"/sign-in"} className="btn" style={{ width: "100%" }}>{"Sign out"}</DcLink></div>{" "}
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
          <DcLink href={"/m/pay"} className="tab">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#5b6472" strokeWidth="1.8" aria-hidden="true">
              <rect x="2" y="5" width="20" height="14" rx="3" />
              <path d="M2 10h20" /></svg>{"Pay"}</DcLink>{" "}
          <DcLink href={"/m/more"} className="tab" aria-current="page" style={{ color: "#5266eb", fontWeight: "600" }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#5266eb" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" /></svg>{"More"}</DcLink></nav></div>
      </div>
    );
  }
}
