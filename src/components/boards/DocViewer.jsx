'use client';
// PDF viewer (sample). Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';


class Component extends DCLogic {
constructor(p) { super(p); this.state = { z: 100, dl: false }; }
renderVals() {
const z = this.state.z;
return {
page: '1', zoomLabel: z + '%', pageW: Math.round(720 * z / 100) + 'px',
zoomIn: () => this.setState({ z: Math.min(150, z + 10) }), zoomOut: () => this.setState({ z: Math.max(70, z - 10) }),
dlLabel: this.state.dl ? 'Downloaded ✓' : 'Download', dl: () => this.setState({ dl: true })
};
}
}

export default class DocViewer extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { page, zoomOut, zoomLabel, zoomIn, dl, dlLabel, pageW } = vals;
    return (
      <div className="b-DocViewer" style={{ display: 'contents' }}>
      <div style={{ minHeight: "1180px", background: "#3a3d4a", fontFamily: "Inter, system-ui, sans-serif" }}>
        <header style={{ position: "sticky", top: "0", display: "flex", alignItems: "center", gap: "16px", height: "56px", padding: "0 20px", background: "#24262f", color: "#ffffff" }}>
          <DcLink href={"/resources"} style={{ color: "#ffffff", textDecoration: "none", fontSize: "14px", fontWeight: "500" }}>{"← Back"}</DcLink>{" "}
          <span style={{ flex: "1", minWidth: "0", fontSize: "14px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{"Membership-Handbook-2026-27.pdf"}</span>{" "}
          <span style={{ fontSize: "13px", color: "#c5c8d4" }}>{"Page "}{T(page)}{" of 4"}</span>{" "}
          <span style={{ display: "flex", gap: "4px" }}>
            <button onClick={zoomOut} aria-label="Zoom out" style={{ width: "32px", height: "32px", border: "none", borderRadius: "8px", background: "#3a3d4a", color: "#fff", fontSize: "16px", cursor: "pointer" }}>{"−"}</button>
            <span style={{ minWidth: "48px", textAlign: "center", lineHeight: "32px", fontSize: "13px" }}>{T(zoomLabel)}</span>
            <button onClick={zoomIn} aria-label="Zoom in" style={{ width: "32px", height: "32px", border: "none", borderRadius: "8px", background: "#3a3d4a", color: "#fff", fontSize: "16px", cursor: "pointer" }}>{"+"}</button></span>{" "}
          <button onClick={dl} style={{ height: "32px", padding: "0 14px", border: "none", borderRadius: "999px", background: "#5266eb", color: "#fff", font: "500 13px Inter, sans-serif", cursor: "pointer" }}>{T(dlLabel)}</button></header>{" "}
        <div style={{ padding: "32px 20px 48px", display: "flex", justifyContent: "center" }}>
          <article style={{ width: `${T(pageW)}`, maxWidth: "100%", boxSizing: "border-box", padding: "64px 72px", background: "#ffffff", boxShadow: "0 8px 30px rgba(0,0,0,0.35)", color: "#171a33" }}>
            <p style={{ fontSize: "11px", letterSpacing: ".08em", textTransform: "uppercase", color: "#6b7080" }}>{"Cedar Grove Co-op · Anytown, CA"}</p>
            <h1 style={{ marginTop: "10px", fontSize: "30px", fontWeight: "700", letterSpacing: "-0.02em" }}>{"Membership Handbook 2026–27"}</h1>
            <p style={{ marginTop: "6px", fontSize: "13px", color: "#6b7080" }}>{"Sample document for the prototype"}</p>
            <h2 style={{ margin: "28px 0 10px", fontSize: "16px", fontWeight: "700 !important", color: "#171a33" }}>{"1. Welcome"}</h2>
            <p style={{ margin: "0 0 14px", fontSize: "13px", lineHeight: "1.7", color: "#2b2f3f" }}>{"The Cedar Grove Co-op is a parent-led homeschool co-op. Families share the work of running classes, so every family helps on campus during the year. This handbook explains how membership, classes, volunteering and payments work."}</p>
            <h2 style={{ margin: "28px 0 10px", fontSize: "16px", fontWeight: "700 !important", color: "#171a33" }}>{"2. Membership"}</h2>
            <p style={{ margin: "0 0 14px", fontSize: "13px", lineHeight: "1.7", color: "#2b2f3f" }}>{"Membership is renewed each year before class registration opens. One membership covers every student in the family. Membership fees are not refundable after the first week of classes."}</p>
            <h2 style={{ margin: "28px 0 10px", fontSize: "16px", fontWeight: "700 !important", color: "#171a33" }}>{"3. Parent Participation Commitment"}</h2>
            <p style={{ margin: "0 0 14px", fontSize: "13px", lineHeight: "1.7", color: "#2b2f3f" }}>{"Each family signs up for 12 hours per track each semester, or 18 hours for both tracks. Sign in at the coordinator desk to get credit. Arriving 15 or more minutes late means making up one equal shift. A missed shift is made up, plus one extra shift."}</p>
            <h2 style={{ margin: "28px 0 10px", fontSize: "16px", fontWeight: "700 !important", color: "#171a33" }}>{"4. Campus days and drop-off"}</h2>
            <p style={{ margin: "0 0 14px", fontSize: "13px", lineHeight: "1.7", color: "#2b2f3f" }}>{"Classes meet Monday through Thursday. Drop-off opens at 8:30 AM and the first period starts at 8:45 AM. Students in TK–3rd grade wear lanyards with their schedule."}</p>
            <h2 style={{ margin: "28px 0 10px", fontSize: "16px", fontWeight: "700 !important", color: "#171a33" }}>{"5. Lunch"}</h2>
            <p style={{ margin: "0 0 14px", fontSize: "13px", lineHeight: "1.7", color: "#2b2f3f" }}>{"Students may bring lunch or order from the lunch café. Orders for the next week close Friday at noon and are added to the family balance."}</p>
            <h2 style={{ margin: "28px 0 10px", fontSize: "16px", fontWeight: "700 !important", color: "#171a33" }}>{"6. Payments"}</h2>
            <p style={{ margin: "0 0 14px", fontSize: "13px", lineHeight: "1.7", color: "#2b2f3f" }}>{"Class fees are due by the dates on your invoice. Charter-funded classes are billed to your charter school. Balances more than 30 days past due may place a hold on registration."}</p>{" "}
            <p style={{ marginTop: "36px", paddingTop: "14px", borderTop: "1px solid #e3e5eb", fontSize: "11px", color: "#8a8fa0", textAlign: "right" }}>{"1"}</p></article></div></div>
      </div>
    );
  }
}
