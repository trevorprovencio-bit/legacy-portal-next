'use client';
// Resources. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';
import { siteOf } from '@/lib/site-settings';
import { docHref } from '@/lib/documents';
import Sidebar from '@/components/shell/Sidebar';
import TopBar from './TopBar';

class Component extends DCLogic {
constructor(p) { super(p); this.state = { q: '' }; }
renderVals() {
const q = this.state.q.trim().toLowerCase();
const site = siteOf(this.shared), links = site.links;
const go = { 'Academic calendar 2026–27': 'Calendar.dc.html', 'Printable class schedule': 'Schedule.dc.html', 'Lunch café ordering': 'LunchOrder.dc.html', 'TK–3rd lanyard schedule': docHref('lanyard'), 'Campus map': docHref('campus-map'), 'Yearbook orders': docHref('yearbook'), 'Membership handbook 2026–27': docHref('handbook'), 'FAQs': docHref('faqs'), 'Homeschooling options': docHref('homeschooling-options'), 'Newsletter archive': docHref('newsletters'), 'Birthday package': links.birthday, 'Scholarship application': links.scholarship, 'Spiritwear': links.store, 'How-to videos': links.videos };
const hidden = Object.keys(site.docs).filter(id => site.docs[id].hidden).map(docHref);
const groups = [
{ title: 'Schedules and calendars', items: [{ label: 'Academic calendar 2026–27', kind: 'Page' }, { label: 'Printable class schedule', kind: 'PDF' }, { label: 'TK–3rd lanyard schedule', kind: 'PDF' }, { label: 'Campus map', kind: 'PDF' }] },
{ title: 'Forms and orders', items: [{ label: 'Lunch café ordering', kind: 'Page' }, { label: 'Birthday package', kind: 'Form' }, { label: 'Scholarship application', kind: 'Form' }, { label: 'Yearbook orders', kind: 'PDF' }, { label: 'Spiritwear', kind: 'Store' }] },
{ title: 'Policies and help', items: [{ label: 'Membership handbook 2026–27', kind: 'PDF' }, { label: 'FAQs', kind: 'Page' }, { label: 'How-to videos', kind: 'Videos' }, { label: 'Homeschooling options', kind: 'Page' }, { label: 'Newsletter archive', kind: 'Page' }] }
];
const shown = groups.map(g => ({ ...g, items: g.items.filter(x => !hidden.includes(go[x.label]) && (!q || (x.label + ' ' + g.title).toLowerCase().includes(q))).map(x => ({ ...x, href: go[x.label] || '#' })) })).filter(g => g.items.length);
return { groups: shown, none: shown.length === 0, q: this.state.q, onQ: (e) => this.setState({ q: e.target.value }) };
}
}

export default class Resources extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { groups, none, q, onQ } = vals;
    return (
      <div className="b-Resources" style={{ display: 'contents' }}>
      <div style={{ minHeight: "940px", background: "#f3f4f7" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "stretch", minHeight: "inherit" }}>
          <Sidebar active={"resources"} />{" "}
          <div style={{ flex: "999 1 640px", minWidth: "0" }}>
            <TopBar />{" "}
            <main style={{ maxWidth: "1040px", margin: "0 auto", padding: "40px 40px 64px" }}>
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "24px" }}>
                <div>
                  <h1 style={{ fontSize: "28px", fontWeight: "500", letterSpacing: "-0.015em" }}>{"Resources"}</h1>
                  <p className="muted" style={{ marginTop: "8px", fontSize: "16px" }}>{"Calendars, forms and handbooks in one place."}</p></div>{" "}
                <label style={{ display: "flex", alignItems: "center", gap: "10px", width: "340px", maxWidth: "100%", height: "48px", padding: "0 16px", borderRadius: "12px", background: "#ffffff", border: "1px solid #d5d9e0" }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5b6472" strokeWidth="2" aria-hidden="true">
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" /></svg>
                  <input aria-label="Search resources" placeholder="Search resources" value={q} onChange={onQ} style={{ flex: "1", minWidth: "0", border: "none", outline: "none", font: "15px Inter, sans-serif" }} /></label></div>{" "}
              <DcLink href={"/resources/charter-packet"} className="card" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "20px", marginTop: "32px", padding: "24px 28px", textDecoration: "none", color: "#171a33", background: "#f5f6fe", borderColor: "#d9ddfb" }}>
                <span aria-hidden="true" style={{ width: "48px", height: "48px", flex: "none", borderRadius: "12px", background: "#5266eb", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 4v11m-5-5 5 5 5-5M5 20h14" /></svg></span>{" "}
                <span style={{ flex: "1 1 360px" }}>
                  <span style={{ display: "block", fontSize: "17px", fontWeight: "600" }}>{"Charter packet"}</span>
                  <span className="muted" style={{ display: "block", marginTop: "4px", fontSize: "15px", lineHeight: "1.5" }}>{"Download everything your student's teachers posted (syllabi, assignments, work samples and hours) in one file for your charter teacher."}</span></span>{" "}
                <span className="btn-like" style={{ display: "inline-flex", alignItems: "center", minHeight: "44px", padding: "0 20px", borderRadius: "999px", background: "#5266eb", color: "#ffffff", fontSize: "14px", fontWeight: "500" }}>{"Build a packet"}</span></DcLink>{" "}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "24px", marginTop: "24px", alignItems: "start" }}>
                {L(groups).map((g, $index) => (
                  <React.Fragment key={$index}>
                    <section className="card">
                      <p className="eyebrow" style={{ padding: "16px 0 8px" }}>{T(g?.title)}</p>{" "}
                      {L(g?.items).map((i, $index) => (
                        <React.Fragment key={$index}>
                          <DcLink href={R(i?.href)} style={{ display: "flex", alignItems: "center", gap: "14px", minHeight: "64px", borderTop: "1px solid #eef0f3", textDecoration: "none", color: "#171a33" }}>
                            <span style={{ width: "36px", height: "36px", flex: "none", borderRadius: "10px", background: "#f1f3f6", display: "flex", alignItems: "center", justifyContent: "center" }}>
                              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#374151" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
                                <path d="M14 3v5h5" /></svg></span>{" "}
                            <span style={{ flex: "1", fontSize: "15px", fontWeight: "500" }}>{T(i?.label)}</span>{" "}
                            <span className="muted" style={{ fontSize: "13px" }}>{T(i?.kind)}</span></DcLink></React.Fragment>
                      ))}</section></React.Fragment>
                ))}</div>{" "}
              {none ? <p style={{ fontSize: "15px" }}>{"Nothing matches. Try \"calendar\", \"lunch\" or \"handbook\"."}</p> : null}{" "}
              <p className="muted" style={{ marginTop: "24px", fontSize: "14px" }}>{"Labels show what opens: a PDF, a form on another site, a store, or a page here."}</p></main></div></div></div>
      </div>
    );
  }
}
