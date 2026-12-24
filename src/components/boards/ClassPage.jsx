'use client';
// Class page. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';
import { SavedCheck } from '@/components/Saved';
import { CLASS_DATA, shortTeacher } from '@/lib/class-data';
import { docHref, docPages, getDocument } from '@/lib/documents';
import { pdf, saveBlob, zip } from '@/lib/files';
import { classPath } from '@/lib/routes';
import Sidebar from '@/components/shell/Sidebar';
import { getFile } from '@/lib/file-store';
import { originals } from '@/lib/class-files';
import { byLine, filesFor, fullName, postsOf, recordOf } from '@/lib/teaching';
import { TODAY, dayText, shortDay } from '@/lib/co-op-dates';
import { PostPhotos } from '@/components/teacher/StoredPhoto';
import TopBar from './TopBar';

// Per meeting day: the next two class days, and last week's.
const DAY = {
Mondays: { next: ['Mon, Jan 11', 'Mon, Jan 25'], last: 'Dec 7' },
Tuesdays: { next: ['Tue, Jan 12', 'Tue, Jan 19'], last: 'Dec 8' },
Wednesdays: { next: ['Wed, Jan 6', 'Wed, Jan 13'], last: 'Dec 9' },
Thursdays: { next: ['Thu, Jan 7', 'Thu, Jan 14'], last: 'Dec 10' }
};

class Component extends DCLogic {
constructor(p) { super(p); this.state = { tab: 0, fileNote: '' }; }
// A notification can open the page at one section, e.g. /classes#attendance.
componentDidMount() { super.componentDidMount(); const tab = ['updates', 'assignments', 'resources', 'attendance', 'about'].indexOf(window.location.hash.slice(1)); if (tab > 0) this.setState({ tab }); }
async openFile(f) { const blob = await getFile(f.id); if (blob) saveBlob(blob, f.file); this.setState({ fileNote: blob ? '' : f.name + ' isn’t on this device. Ask the teacher to share it again.' }); }
renderVals() {
const s = { ...this.state, sel: this.props.cls };
const K = CLASS_DATA;
const order = { Mondays: 'Monday', Tuesdays: 'Tuesday', Wednesdays: 'Wednesday', Thursdays: 'Thursday' };
const kid = (K[s.sel] || K['Marine Biology']).kid;
const days = Object.keys(order).map(d => ({ day: order[d], classes: Object.values(K).filter(c => c.day === d && c.kid === kid).map(c => { const on = c.name === s.sel; return { name: c.name, cur: on ? 'page' : 'false', bg: on ? '#eef0fd' : 'transparent', color: on ? '#4555d9' : '#374151', weight: on ? 600 : 400, href: classPath(c.name) }; }) }));
const labels = ['Updates', 'Assignments', 'Resources', 'Attendance', 'About'];
const k = K[s.sel] || K['Marine Biology'];
const dy = DAY[k.day];
// What the teacher added on the teacher side (see teaching.ts).
const added = filesFor(this.shared, k.name, fullName(kid)), record = recordOf(this.shared, k.name, fullName(kid));
const PEN = [['img/penguins-1.jpg', 'Penguins on a rock'], ['img/penguins-2.jpg', 'Two penguins'], ['img/penguins-3.jpg', 'King penguins on a beach']];
const GEN = [['img/science.jpg', 'A student doing a science experiment'], ['img/drawing.jpg', 'A student drawing in class'], ['img/plant.jpg', 'Hands holding a young plant']];
return {
days, k, posts: postsOf(this.shared, k.name).map(p => ({ ...p, by: byLine(k.name, p) })), fileNote: s.fileNote, record,
marks: record.days.map(x => ({ ...x, bg: !x.entry ? '#ffffff' : x.entry.mark === 'absent' ? '#f5c46b' : x.entry.mark === 'late' ? '#a9b3f5' : '#5266eb', ring: x.entry ? 'none' : 'inset 0 0 0 2px #d5d9e0' })),
notes: record.days.filter(x => x.entry && x.entry.mark !== 'here').reverse().map(x => ({ day: dayText(x.date), text: x.entry.mark === 'late' ? 'Late' : 'Absent · ' + (x.entry.why || 'No reason given') })), waitingToday: record.days.some(x => x.date === TODAY && !x.entry),
kids: [['Lucy', 'L', '#5266eb', 'Marine Biology'], ['Owen', 'O', '#0b6b52', 'Pre-Algebra']].map(([n, ini, dot, first]) => ({ label: n, ini, dot, on: kid === n ? 'true' : 'false', bg: kid === n ? '#ffffff' : 'transparent', shadow: kid === n ? '0 1px 2px rgba(23,26,51,0.1)' : 'none', weight: kid === n ? 600 : 500, href: classPath(first) })),
kidLine: kid === 'Lucy' ? 'Lucy · 2nd grade' : 'Owen · 6th grade', photos: (k.name === 'Marine Biology' ? PEN : GEN).map(([src, alt]) => ({ src, alt })),
tabs: labels.map((label, i) => ({ label, on: i === s.tab ? 'true' : 'false', line: i === s.tab ? '#5266eb' : 'transparent', color: i === s.tab ? '#171a33' : '#5b6472', weight: i === s.tab ? 600 : 500, pick: () => this.setState({ tab: i }) })),
tUpdates: s.tab === 0, tAssign: s.tab === 1, tRes: s.tab === 2, tAtt: s.tab === 3, tAbout: s.tab === 4,
assign: added.filter(f => f.kind === 'Assignment').map(f => ({ title: f.name, due: f.due ? 'Due ' + dayText(f.due) : 'Added ' + shortDay(f.date), id: f.id, get: () => this.openFile(f) })).concat([{ title: 'Read the ' + k.name + ' handout together', due: 'Due ' + dy.next[0], id: 'read' }, { title: 'Bring one item to share with the class', due: 'Due ' + dy.next[1], id: 'share' }, { title: 'Finish the winter project page', due: 'Turned in ' + dy.last, id: 'project', done: true }]),
files: added.map(f => ({ name: f.name, kind: f.student ? f.kind + ' · only your family' : f.kind, get: () => this.openFile(f) })).concat([{ name: k.name + ' syllabus, fall 2026', kind: 'PDF', href: docHref('syllabus', k.name) }, { name: 'Weekly recap', kind: 'PDF', href: docHref('recap', k.name) }, { name: 'Supply list', kind: 'PDF', href: docHref('supplies', k.name) }]),
downloadAll: async () => {
const made = ['syllabus', 'recap', 'supplies'].map(id => { const d = getDocument(id, k.name, this.shared); return [d.file + '.pdf', pdf(docPages(d))]; });
saveBlob(new Blob(zip(made.concat((await originals(added)).map(x => [x.name, x.data]))), { type: 'application/zip' }), classPath(k.name).split('/').pop() + '-files.zip');
},
message: '/messages?to=' + encodeURIComponent(shortTeacher(k.teacher))
};
}
}

export default class ClassPage extends Component {
  static defaultProps = {"cls":"Marine Biology"};
  render() {
    const vals = this.renderVals() || {};
    const { kids, kidLine, days, k, tabs, tUpdates, photos, tAssign, assign, tRes, files, tAtt, marks, notes, record, waitingToday, posts, fileNote, tAbout, downloadAll, message } = vals;
    return (
      <div className="b-ClassPage" style={{ display: 'contents' }}>
      <div style={{ minHeight: "100vh", background: "#f3f4f7" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "stretch", minHeight: "inherit" }}>
          <Sidebar active={"classes"} />{" "}
          <div style={{ flex: "999 1 640px", minWidth: "0" }}>
            <TopBar />{" "}
            <main style={{ maxWidth: "1040px", margin: "0 auto", padding: "40px 40px 64px", display: "flex", flexWrap: "wrap", gap: "32px", alignItems: "flex-start" }}>
              <aside aria-label="Classes by student" style={{ flex: "1 1 220px", maxWidth: "250px" }}>
                <div role="group" aria-label="Student" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", padding: "3px", borderRadius: "999px", background: "#e6e8ee" }}>
                  {L(kids).map((k2, $index) => (
                    <React.Fragment key={$index}>
                      <DcLink href={k2?.href} aria-current={A(k2?.on)} style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "6px", minHeight: "36px", padding: "0 8px", border: "none", borderRadius: "999px", background: `${T(k2?.bg)}`, boxShadow: `${T(k2?.shadow)}`, font: `${T(k2?.weight)} 13px Inter, sans-serif`, color: "#171a33", cursor: "pointer" }}>
                        <span aria-hidden="true" style={{ width: "22px", height: "22px", borderRadius: "50%", background: `${T(k2?.dot)}`, color: "#ffffff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "10px", fontWeight: "700" }}>{T(k2?.ini)}</span>{T(k2?.label)}</DcLink></React.Fragment>
                  ))}</div>{" "}
                <p className="eyebrow" style={{ marginTop: "16px" }}>{"Fall 2026 · "}{T(kidLine)}</p>{" "}
                {L(days).map((d, $index) => (
                  <React.Fragment key={$index}>
                    <p style={{ margin: "20px 0 6px", fontSize: "13px", fontWeight: "600", color: "#374151" }}>{T(d?.day)}</p>{" "}
                    {L(d?.classes).map((c, $index) => (
                      <React.Fragment key={$index}>
                        <DcLink href={c?.href} aria-current={A(c?.cur)} style={{ textDecoration: "none", boxSizing: "border-box", display: "flex", alignItems: "center", width: "100%", minHeight: "40px", padding: "0 12px", border: "none", borderRadius: "10px", background: `${T(c?.bg)}`, color: `${T(c?.color)}`, font: `${T(c?.weight)} 14px Inter, sans-serif`, textAlign: "left", cursor: "pointer" }}>{T(c?.name)}</DcLink></React.Fragment>
                    ))}</React.Fragment>
                ))}{" "}
                <DcLink href={"/schedule"} className="link" style={{ display: "inline-block", margin: "20px 0 0 12px" }}>{"See the week"}</DcLink></aside>{" "}
              <div style={{ flex: "999 1 560px", minWidth: "0", display: "flex", flexDirection: "column", gap: "24px" }}>
                <section className="card" style={{ padding: "32px" }}>
                  <h1 style={{ fontSize: "28px", fontWeight: "500", letterSpacing: "-0.02em" }}>{T(k?.name)}</h1>{" "}
                  <p className="muted" style={{ marginTop: "6px", fontSize: "16px" }}>{T(k?.tagline)}</p>{" "}
                  <p className="muted" style={{ marginTop: "4px", fontSize: "14px" }}>{T(k?.when)}</p>{" "}
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px", marginTop: "24px" }}>
                    <span style={{ width: "44px", height: "44px", borderRadius: "50%", background: "#e4e7fc", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "600", color: "#3a47b8" }}>{T(k?.initial)}</span>{" "}
                    <div style={{ flex: "1" }}>
                      <p style={{ fontSize: "15px", fontWeight: "600" }}>{T(k?.teacher)}</p>
                      <p className="muted" style={{ marginTop: "2px", fontSize: "14px" }}>{"Teacher · "}{T(k?.room)}</p></div>{" "}
                    <DcLink href={message} className="btn">{"Message"}</DcLink></div>{" "}
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "24px" }}>
                    <span className="pill">{"Sep 8 – Dec 17"}</span>{" "}
                    <span className="pill">{T(k?.price)}</span>{" "}
                    <span className="pill">{"Charter funds accepted"}</span></div></section>{" "}
                <section className="card" style={{ padding: "8px 32px 32px" }}>
                  <div role="tablist" aria-label="Class sections" style={{ display: "flex", flexWrap: "wrap", borderBottom: "1px solid #eef0f3" }}>
                    {L(tabs).map((tb, $index) => (
                      <React.Fragment key={$index}>
                        <button role="tab" aria-selected={A(tb?.on)} className="tab" onClick={tb?.pick} style={{ borderBottomColor: `${T(tb?.line)}`, color: `${T(tb?.color)}`, fontWeight: `${T(tb?.weight)}` }}>{T(tb?.label)}</button></React.Fragment>
                    ))}</div>{" "}
                  {tUpdates ? (<>
                    {!posts.length ? <p className="muted" style={{ paddingTop: "28px", fontSize: "15px" }}>{"No updates yet."}</p> : null}
                    {L(posts).map((p, $index) => (
                      <React.Fragment key={$index}>
                        <article style={{ padding: "28px 0 4px", borderBottom: "1px solid #eef0f3" }}>
                          <p className="muted" style={{ fontSize: "13px" }}>{T(p?.by)}</p>{" "}
                          <h2 style={{ marginTop: "8px", fontSize: "18px", fontWeight: "600" }}>{T(p?.title)}</h2>{" "}
                          <p style={{ margin: "10px 0 24px", maxWidth: "640px", fontSize: "16px", lineHeight: "1.6", color: "#374151", whiteSpace: "pre-line", overflowWrap: "anywhere" }}>{T(p?.body)}</p><PostPhotos photos={p.photos} /></article></React.Fragment>
                    ))}{" "}
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "12px", marginTop: "24px", maxWidth: "600px" }}>
                      {L(photos).map((ph, $index) => (
                        <React.Fragment key={$index}>
                          <img src={P(ph?.src)} alt={A(ph?.alt)} style={{ display: "block", width: "100%", aspectRatio: "4 / 3", objectFit: "cover", borderRadius: "12px" }} /></React.Fragment>
                      ))}</div></>) : null}{" "}
                  {tAssign ? (<>
                    <div style={{ paddingTop: "12px" }}>
                      {L(assign).map((a, $index) => (
                        <React.Fragment key={$index}>
                          <label style={{ display: "flex", alignItems: "center", gap: "14px", minHeight: "64px", borderBottom: "1px solid #eef0f3" }}>
                            <SavedCheck id={k.name + a?.id} defaultChecked={a?.done} style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} />
                            <span style={{ flex: "1" }}>
                              <span style={{ display: "block", fontSize: "15px", fontWeight: "600" }}>{T(a?.title)}</span>
                              <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{T(a?.due)}</span></span>{a.get ? <button onClick={(e) => { e.preventDefault(); a.get(); }} aria-label={"Download " + a.title} className="btn" style={{ minHeight: "36px", padding: "0 14px", fontSize: "13px" }}>{"Download"}</button> : null}</label></React.Fragment>
                      ))}{fileNote ? <p role="status" style={{ marginTop: "16px", fontSize: "14px", color: "#a8322a" }}>{fileNote}</p> : null}</div></>) : null}{" "}
                  {tRes ? (<>
                    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px", padding: "20px 0 8px" }}>
                      <p className="muted" style={{ flex: "1", fontSize: "14px" }}>{files.length}{" files from "}{T(k?.teacher)}</p>{" "}
                      <button onClick={downloadAll} style={{ background: "#ffffff", cursor: "pointer", fontFamily: "inherit", display: "inline-flex", alignItems: "center", gap: "8px", minHeight: "40px", padding: "0 16px", borderRadius: "999px", border: "1px solid #d5d9e0", color: "#171a33", textDecoration: "none", fontSize: "14px", fontWeight: "500" }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#171a33" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M12 4v11m-5-5 5 5 5-5M5 20h14" /></svg>{"Download all"}</button></div>{" "}
                    <div>
                      {L(files).map((r, $index) => (
                        <React.Fragment key={$index}>
                          {React.createElement(r.get ? "button" : DcLink, { ...(r.get ? { onClick: r.get } : { href: r.href }), style: { display: "flex", alignItems: "center", gap: "12px", width: "100%", minHeight: "56px", padding: "0", border: "0", borderBottom: "1px solid #eef0f3", background: "none", color: "#171a33", textDecoration: "none", textAlign: "left", font: "15px Inter, sans-serif", cursor: "pointer" } },
                            <span style={{ flex: "1", overflowWrap: "anywhere" }}>{T(r?.name)}</span>,
                            <span className="muted" style={{ fontSize: "13px" }}>{T(r?.kind)}</span>)}</React.Fragment>
                      ))}{" "}
                      {fileNote ? <p role="status" style={{ marginTop: "16px", fontSize: "14px", color: "#a8322a" }}>{fileNote}</p> : null}
                      <p style={{ marginTop: "20px", fontSize: "14px" }}>
                        <span className="muted">{"Need every class at once for your charter teacher?"}</span>{" "}
                        <DcLink href={"/resources/charter-packet"} style={{ fontWeight: "600", textDecoration: "none" }}>{"Build a charter packet"}</DcLink></p></div></>) : null}{" "}
                  {tAtt ? (<>
                    <div style={{ paddingTop: "24px" }}>
                      <p style={{ fontSize: "32px", fontWeight: "500" }}>{record.attended}{" of "}{record.held}</p>
                      <p className="muted" style={{ marginTop: "4px", fontSize: "14px" }}>{"classes attended this semester"}{waitingToday ? " · today isn’t marked yet" : ""}</p>{" "}
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "20px" }} aria-hidden="true">
                        {L(marks).map((x, $index) => (
                          <React.Fragment key={$index}>
                            <span style={{ width: "28px", height: "28px", borderRadius: "8px", background: x.bg, boxShadow: x.ring }}></span></React.Fragment>
                        ))}</div>
                      <div style={{ marginTop: "24px" }}>
                        {L(notes).map((n) => (
                          <p key={n.day} style={{ display: "flex", gap: "16px", padding: "12px 0", borderTop: "1px solid #eef0f3", fontSize: "15px" }}><span style={{ width: "110px", fontWeight: "500" }}>{n.day}</span><span className="muted">{n.text}</span></p>
                        ))}</div></div></>) : null}{" "}
                  {tAbout ? (<>
                    <div style={{ paddingTop: "24px", maxWidth: "640px", fontSize: "16px", lineHeight: "1.6", color: "#374151" }}>
                      <p>{T(k?.about)}</p>{" "}
                      <p style={{ marginTop: "16px" }}>
                        <strong style={{ color: "#171a33" }}>{"Supplies:"}</strong>{" none, everything is provided in class."}</p>{" "}
                      <p style={{ marginTop: "8px" }}>
                        <strong style={{ color: "#171a33" }}>{"Ages:"}</strong>{" "}{T(k?.ages)}</p></div></>) : null}</section></div></main></div></div></div>
      </div>
    );
  }
}
