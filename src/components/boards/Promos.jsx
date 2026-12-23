'use client';
// Promo kit. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';


class Component extends DCLogic {
renderVals() { return {}; }
}

export default class Promos extends Component {
  render() {
    const vals = this.renderVals() || {};
    const {  } = vals;
    return (
      <div className="b-Promos" style={{ display: 'contents' }}>
      <div style={{ maxWidth: "1280px", boxSizing: "border-box", padding: "clamp(24px, 5vw, 64px) clamp(16px, 5.6vw, 72px)", background: "#f3f4f7" }}>
        <p style={{ fontSize: "13px", fontWeight: "500", color: "#3a47b8" }}>{"Design system · Marketing"}</p>{" "}
        <h1 style={{ marginTop: "8px", fontSize: "36px", fontWeight: "500", letterSpacing: "-0.02em" }}>{"Promo kit"}</h1>{" "}
        <p className="muted" style={{ marginTop: "10px", maxWidth: "680px", fontSize: "16px", lineHeight: "1.6" }}>{"Cedar Grove keeps its banners, flyers and promos, in five set places. Each one has a job and a limit, so promotions get noticed without pushing parents' tasks off the screen."}</p>{" "}
        <div className="sec" style={{ marginTop: "40px" }}>
          <div style={{ flex: "2 1 640px" }}>
            <DcLink href={"/events"} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "10px 16px", borderRadius: "999px", background: "#ffffff", border: "1px solid #e3e5eb", textDecoration: "none", color: "#171a33", fontSize: "14px" }}>
              <span style={{ height: "24px", padding: "0 10px", display: "inline-flex", alignItems: "center", borderRadius: "999px", background: "#eef0fd", color: "#3a47b8", fontSize: "12px", fontWeight: "600" }}>{"New"}</span>{" "}
              <span style={{ flex: "1" }}>{"Spring 2027 registration is open · Next campus tour Tue, Jan 12 at 10:00 AM"}</span>{" "}
              <span style={{ color: "#4555d9", fontWeight: "500" }}>{"RSVP →"}</span></DcLink></div>{" "}
          <div style={{ flex: "1 1 300px" }}>
            <p style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "18px", fontWeight: "500" }}>
              <span className="num">{"1"}</span>{"Announcement bar"}</p>{" "}
            <ul className="rules">
              <li>{"Top of Home. One at a time."}</li>
              <li>{"One line, one link: deadlines, tours, closures."}</li>
              <li>{"Takes the place of \"Spring registration is open!\" text blocks."}</li></ul></div></div>{" "}
        <div className="sec">
          <div style={{ flex: "2 1 640px" }}>
            <section style={{ position: "relative", overflow: "hidden", borderRadius: "16px", minHeight: "300px", display: "flex", alignItems: "flex-end", background: "#171a33" }}>
              <img src={P("img/popcorn.jpg")} alt="Cups of popcorn" style={{ position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover" }} />{" "}
              <div aria-hidden="true" style={{ position: "absolute", inset: "0", background: "linear-gradient(90deg, rgba(14,16,34,0.88) 0%, rgba(14,16,34,0.7) 45%, rgba(14,16,34,0.15) 100%)" }}></div>{" "}
              <div style={{ position: "relative", maxWidth: "460px", padding: "40px 40px 32px", color: "#ffffff" }}>
                <p style={{ fontSize: "13px", fontWeight: "500", color: "#c9cff7" }}>{"Featured event"}</p>{" "}
                <h2 style={{ marginTop: "8px", fontSize: "32px", letterSpacing: "-0.02em", color: "#ffffff" }}>{"Parent's Night Out"}</h2>{" "}
                <p style={{ marginTop: "10px", fontSize: "16px", lineHeight: "1.55", color: "#e7e8f2" }}>{"Drop the kids off for dinner, snacks and treats on campus."}</p>{" "}
                <p style={{ marginTop: "6px", fontSize: "14px", color: "#d3d5e4" }}>{"Sat, Jan 9 · 4:00 – 7:00 PM · $25 per student"}</p>{" "}
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "22px" }}>
                  <DcLink href={"/events"} className="btn" style={{ background: "#ffffff", borderColor: "#ffffff", color: "#171a33" }}>{"Register"}</DcLink>
                  <DcLink href={"/events"} className="btn" style={{ background: "transparent", borderColor: "rgba(255,255,255,0.5)", color: "#ffffff" }}>{"All events"}</DcLink></div>{" "}
                <div aria-hidden="true" style={{ display: "flex", gap: "6px", marginTop: "24px" }}>
                  <span style={{ width: "18px", height: "6px", borderRadius: "999px", background: "#ffffff" }}></span>
                  <span style={{ width: "6px", height: "6px", borderRadius: "999px", background: "rgba(255,255,255,0.45)" }}></span>
                  <span style={{ width: "6px", height: "6px", borderRadius: "999px", background: "rgba(255,255,255,0.45)" }}></span></div></div></section></div>{" "}
          <div style={{ flex: "1 1 300px" }}>
            <p style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "18px", fontWeight: "500" }}>
              <span className="num">{"2"}</span>{"Featured banner"}</p>{" "}
            <ul className="rules">
              <li>{"Replaces the full-width flyer image."}</li>
              <li>{"Up to 3, rotating. Parents can hide one."}</li>
              <li>{"Title, date, price and button are typed in, so they're readable on phones and by screen readers."}</li>
              <li>{"One wide photo behind the text, with a dark tint on the left so the words stay readable (4.5:1 contrast)."}</li>
              <li>{"The photo has no words in it. A stock photo works when there's no event photo."}</li></ul></div></div>{" "}
        <div className="sec">
          <div style={{ flex: "2 1 640px", display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "16px" }}>
            <div style={{ background: "#ffffff", border: "1px solid #e3e5eb", borderRadius: "14px", overflow: "hidden", display: "flex", flexDirection: "column" }}>
              <img src={P("img/plant.jpg")} alt="Hands holding a young plant" style={{ aspectRatio: "16 / 9", display: "block", width: "100%", objectFit: "cover" }} />
              <div style={{ flex: "1", display: "flex", flexDirection: "column", alignItems: "flex-start", padding: "16px" }}>
                <p style={{ fontSize: "15px", fontWeight: "500" }}>{"Parent Participation"}</p>
                <p className="muted" style={{ marginTop: "4px", fontSize: "13px" }}>{"Sign up for shifts"}</p>
                <DcLink href={"/volunteering"} className="btn" style={{ marginTop: "16px", minHeight: "40px", padding: "0 16px", fontSize: "14px", textDecoration: "none" }}>{"Sign up →"}</DcLink></div></div>{" "}
            <div style={{ background: "#ffffff", border: "1px solid #e3e5eb", borderRadius: "14px", overflow: "hidden", display: "flex", flexDirection: "column" }}>
              <img src={P("img/drawing.jpg")} alt="A student drawing at her desk in class" style={{ aspectRatio: "16 / 9", display: "block", width: "100%", objectFit: "cover" }} />
              <div style={{ flex: "1", display: "flex", flexDirection: "column", alignItems: "flex-start", padding: "16px" }}>
                <p style={{ fontSize: "15px", fontWeight: "500" }}>{"Class Registration"}</p>
                <p className="muted" style={{ marginTop: "4px", fontSize: "13px" }}>{"Spring 2027 is open"}</p>
                <DcLink href={"/registration"} className="btn" style={{ marginTop: "16px", minHeight: "40px", padding: "0 16px", fontSize: "14px", textDecoration: "none" }}>{"Register →"}</DcLink></div></div>{" "}
            <div style={{ background: "#ffffff", border: "1px solid #e3e5eb", borderRadius: "14px", overflow: "hidden", display: "flex", flexDirection: "column" }}>
              <img src={P("img/balloons.jpg")} alt="Colorful balloons" style={{ aspectRatio: "16 / 9", display: "block", width: "100%", objectFit: "cover" }} />
              <div style={{ flex: "1", display: "flex", flexDirection: "column", alignItems: "flex-start", padding: "16px" }}>
                <p style={{ fontSize: "15px", fontWeight: "500" }}>{"Events"}</p>
                <p className="muted" style={{ marginTop: "4px", fontSize: "13px" }}>{"See what’s coming up"}</p>
                <DcLink href={"/events"} className="btn" style={{ marginTop: "16px", minHeight: "40px", padding: "0 16px", fontSize: "14px", textDecoration: "none" }}>{"See events →"}</DcLink></div></div></div>{" "}
          <div style={{ flex: "1 1 300px" }}>
            <p style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "18px", fontWeight: "500" }}>
              <span className="num">{"3"}</span>{"Feature tiles"}</p>{" "}
            <ul className="rules">
              <li>{"Replace the image tiles with words baked in."}</li>
              <li>{"A photo with no words in it on top, then a typed title, one line and a button."}</li>
              <li>{"Use a stock photo when there’s no good one of our own."}</li>
              <li>{"For programs that last all year. Three at a time."}</li></ul></div></div>{" "}
        <div className="sec">
          <div style={{ flex: "2 1 640px", display: "flex", gap: "24px", alignItems: "flex-start" }}>
            <div style={{ width: "224px", padding: "16px", borderRadius: "12px", background: "#f7f7f9", border: "1px solid #e3e5eb" }}>
              <p style={{ fontSize: "12px", fontWeight: "500", color: "#3a47b8" }}>{"Spirit wear"}</p>
              <p style={{ marginTop: "6px", fontSize: "14px", fontWeight: "500" }}>{"Cedar Grove shirts and hoodies"}</p>
              <p style={{ marginTop: "8px", fontSize: "13px", color: "#4555d9" }}>{"Shop the store ↗"}</p></div>{" "}
            <div style={{ width: "224px", padding: "16px", borderRadius: "12px", background: "#f7f7f9", border: "1px solid #e3e5eb" }}>
              <p style={{ fontSize: "12px", fontWeight: "500", color: "#3a47b8" }}>{"Yearbook"}</p>
              <p style={{ marginTop: "6px", fontSize: "14px", fontWeight: "500" }}>{"Order this year's yearbook"}</p>
              <p style={{ marginTop: "8px", fontSize: "13px", color: "#4555d9" }}>{"Order form →"}</p></div></div>{" "}
          <div style={{ flex: "1 1 300px" }}>
            <p style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "18px", fontWeight: "500" }}>
              <span className="num">{"4"}</span>{"Sidebar promo"}</p>{" "}
            <ul className="rules">
              <li>{"Bottom of the menu, on every page."}</li>
              <li>{"Quiet and small: store, yearbook, fundraisers, donations."}</li>
              <li>{"One at a time, with social links and Donate under it."}</li></ul></div></div>{" "}
        <div className="sec">
          <div style={{ flex: "2 1 640px" }}>
            <div style={{ display: "flex", gap: "14px", maxWidth: "420px", padding: "20px", borderRadius: "14px", background: "#ffffff", border: "1px solid #e3e5eb" }}>
              <div style={{ width: "52px", flex: "none", textAlign: "center", padding: "8px 0", borderRadius: "12px", background: "#f7f7f9" }}>
                <p className="muted" style={{ fontSize: "11px", fontWeight: "600" }}>{"JAN"}</p>
                <p style={{ fontSize: "20px", fontWeight: "600" }}>{"9"}</p></div>{" "}
              <div>
                <p style={{ fontSize: "16px", fontWeight: "500" }}>{"Parent's Night Out"}</p>
                <p className="muted" style={{ marginTop: "2px", fontSize: "14px" }}>{"Sat · 4:00 – 7:00 PM · $25 per student"}</p>
                <p style={{ marginTop: "6px", fontSize: "14px", color: "#4555d9" }}>{"Register →"}</p></div></div></div>{" "}
          <div style={{ flex: "1 1 300px" }}>
            <p style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "18px", fontWeight: "500" }}>
              <span className="num">{"5"}</span>{"Event card"}</p>{" "}
            <ul className="rules">
              <li>{"Comes straight from the events calendar, so there's nothing to design."}</li>
              <li>{"Shows in \"Coming up\" on Home until the event ends."}</li></ul></div></div>{" "}
        <div style={{ padding: "28px 32px", borderRadius: "16px", background: "#ffffff", border: "1px solid #e3e5eb" }}>
          <p style={{ fontSize: "18px", fontWeight: "500" }}>{"Rules for every promo"}</p>{" "}
          <ul className="rules">
            <li>{"Words go in text fields, never in the image. That keeps them readable on phones, searchable, and accessible."}</li>
            <li>{"One accent color. No blinking or auto-playing video."}</li>
            <li>{"Every promo has an end date and comes down by itself."}</li>
            <li>{"Parent tasks (balance, shifts, today's classes) always stay above the fold."}</li></ul></div></div>
      </div>
    );
  }
}
