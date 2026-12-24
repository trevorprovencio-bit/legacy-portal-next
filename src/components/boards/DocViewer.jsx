'use client';
// PDF viewer (sample). Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';
import { docPages, getDocument } from '@/lib/documents';
import { pdf, saveBlob } from '@/lib/files';
import { classPath } from '@/lib/routes';
import withQuery from '@/components/WithQuery';
import { Icon, ICONS } from '@/components/ui';


class Component extends DCLogic {
constructor(p) { super(p); this.state = { z: 100, dl: false }; }
doc() { const q = this.props.query; return getDocument(q.d, q.cls, this.shared); }
componentDidMount() { super.componentDidMount(); document.title = this.doc().title + ' · Cedar Grove Co-op'; }
renderVals() {
const z = this.state.z, doc = this.doc();
return {
doc, back: doc.back === 'class' ? classPath(doc.cls) : doc.back || '/resources', zoomLabel: z + '%', zoom: z / 100,
zoomIn: () => this.setState({ z: Math.min(150, z + 10) }), zoomOut: () => this.setState({ z: Math.max(70, z - 10) }),
dlLabel: this.state.dl ? 'Downloaded' : 'Download', dl: () => { saveBlob(new Blob([pdf(docPages(doc))], { type: 'application/pdf' }), doc.file + '.pdf'); this.setState({ dl: true }); }
};
}
}

class DocViewer extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { doc, back, zoom, zoomOut, zoomLabel, zoomIn, dl, dlLabel } = vals;
    return (
      <div className="b-DocViewer" style={{ display: 'contents' }}>
      <div style={{ minHeight: "100vh", background: "#3a3d4a", fontFamily: "Inter, system-ui, sans-serif" }}>
        <header style={{ position: "sticky", top: "0", display: "flex", alignItems: "center", gap: "16px", height: "56px", padding: "0 20px", background: "#24262f", color: "#ffffff" }}>
          <DcLink href={back} style={{ color: "#ffffff", textDecoration: "none", fontSize: "14px", fontWeight: "500" }}><Icon d={ICONS.left} size={16} className="ic-back" />{"Back"}</DcLink>{" "}
          <span className="doc-file" style={{ flex: "1", minWidth: "0", fontSize: "14px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{doc.file}{".pdf"}</span>{" "}
          <span style={{ display: "flex", gap: "4px" }}>
            <button onClick={zoomOut} aria-label="Zoom out" style={{ width: "32px", height: "32px", border: "none", borderRadius: "8px", background: "#3a3d4a", color: "#fff", fontSize: "16px", cursor: "pointer" }}><Icon d={ICONS.minus} size={18} /></button>
            <span style={{ minWidth: "48px", textAlign: "center", lineHeight: "32px", fontSize: "13px" }}>{T(zoomLabel)}</span>
            <button onClick={zoomIn} aria-label="Zoom in" style={{ width: "32px", height: "32px", border: "none", borderRadius: "8px", background: "#3a3d4a", color: "#fff", fontSize: "16px", cursor: "pointer" }}><Icon d={ICONS.plus} size={18} /></button></span>{" "}
          <button onClick={dl} style={{ height: "32px", padding: "0 14px", border: "none", borderRadius: "999px", background: "#5266eb", color: "#fff", font: "500 13px Inter, sans-serif", cursor: "pointer" }}>{T(dlLabel)}</button></header>{" "}
        <div role="main" style={{ padding: "32px 20px 48px", display: "flex", justifyContent: "center" }}>
          <article style={{ zoom, width: "720px", maxWidth: "100%", boxSizing: "border-box", padding: "clamp(28px, 8vw, 64px) clamp(20px, 9vw, 72px)", background: "#ffffff", boxShadow: "0 8px 30px rgba(0,0,0,0.35)", color: "#171a33" }}>
            <p style={{ fontSize: "12px", letterSpacing: ".08em", textTransform: "uppercase", color: "#5f6474" }}>{"Cedar Grove Co-op · Anytown, CA"}</p>
            <h1 style={{ marginTop: "10px", fontSize: "30px", fontWeight: "700", letterSpacing: "-0.02em" }}>{doc.title}</h1>
            <p style={{ marginTop: "6px", fontSize: "13px", color: "#5f6474" }}>{"Sample document for the prototype"}</p>
            {doc.parts.map(([h, text], i) => (
              <React.Fragment key={i}>
                <h2 style={{ margin: "28px 0 10px", fontSize: "16px", fontWeight: "700", color: "#171a33" }}>{h}</h2>
                <p style={{ margin: "0 0 14px", fontSize: "13px", lineHeight: "1.7", color: "#2b2f3f" }}>{text}</p></React.Fragment>
            ))}</article></div></div>
      </div>
    );
  }
}

export default withQuery(DocViewer);
