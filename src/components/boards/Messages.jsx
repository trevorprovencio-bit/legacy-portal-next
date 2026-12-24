'use client';
// Messages. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';
import { CLASS_DATA, shortTeacher } from '@/lib/class-data';
import { classPath } from '@/lib/routes';
import { pickedClasses, regOf } from '@/lib/spring-catalog';
import withQuery from '@/components/WithQuery';
import Sidebar from '@/components/shell/Sidebar';
import TopBar from './TopBar';
import { Icon, ICONS } from '@/components/ui';

const THREADS = [
{ initial: 'C', name: 'Ms. Claire', about: 'Marine Biology', sub: 'Marine Biology · Tuesdays, Period 1', when: 'Dec 14', day: 'Monday, Dec 14', href: 'ClassPage.dc.html', action: 'View class',
  msgs: [['them', 'Hi Daniel! Lucy did a great job presenting her penguin facts today. She picked the emperor penguin.'], ['me', 'Thanks for letting us know! She practiced it all weekend.'], ['them', 'It showed. She even remembered that emperors huddle to stay warm.'], ['me', 'Ha, we heard that one at dinner too. Anything we should bring next week?'], ['them', 'Nope! We start sea turtles, and all materials are provided.'], ['me', 'Perfect, thank you Ms. Claire!']] },
{ initial: 'V', name: 'Volunteer coordinators', about: 'Volunteer shifts', sub: 'Parent Participation Commitment', when: 'Dec 11', day: 'Friday, Dec 11', href: 'Volunteering.dc.html', action: 'Open volunteering',
  msgs: [['them', 'Reminder: you are on Lunch Monitor Wed, Jan 6, 11:45 AM. Sign in at the coordinator desk when you arrive.'], ['me', 'Got it, thank you.']] },
{ initial: 'CG', name: 'Cedar Grove Co-op', about: 'Announcements', sub: 'Messages to all families', when: 'Dec 9', day: 'Wednesday, Dec 9', href: 'Events.dc.html', action: 'See events',
  msgs: [['them', "Spring 2027 registration is open! Renew your membership first, then pick classes. Parent's Night Out is Sat, Jan 9."]] },
{ initial: 'K', name: 'Mrs. Kim', about: 'Writing Lab', sub: 'Writing Lab · Tuesdays, Period 5', when: 'Dec 3', day: 'Thursday, Dec 3', href: 'Class-WritingLab.dc.html', action: 'View class',
  msgs: [['them', 'Poetry week starts Tuesday. Please send a favorite short poem your student can read aloud.']] }
];
// Everyone a parent can write to: the threads above, then the family's other teachers.
const PEOPLE = THREADS.concat(Object.values(CLASS_DATA).reduce((list, c) => {
const name = shortTeacher(c.teacher), had = list.find(p => p.name === name);
if (THREADS.some(t => t.name === name)) return list;
if (had) { had.about += ', ' + c.name; had.sub = had.about; return list; }
return list.concat({ initial: c.initial, name, about: c.name, sub: c.name, when: '', day: '', href: classPath(c.name), action: 'View class', msgs: [] });
}, []));
// A new family starts with one message from the office. Their teachers join the list once classes are booked.
const WELCOME = { initial: 'CG', name: 'Cedar Grove Co-op', about: 'The office', sub: 'The office', when: 'Dec 15', day: 'Tuesday, Dec 15', href: '/', action: 'First-day list', msgs: [['them', "Welcome to Cedar Grove! Home shows what to do before your first day. Reply here with any question, big or small."]] };
const peopleFor = (d) => (!d.isNew ? PEOPLE : [WELCOME, { ...THREADS[1], when: '', day: '', msgs: [] }].concat((regOf(d).done ? pickedClasses(d) : []).reduce((list, c) => {
const had = list.find(p => p.name === c.teacher);
if (had) { if (!had.about.includes(c.name)) { had.about += ', ' + c.name; had.sub = had.about; } return list; }
return list.concat({ initial: c.teacher.split(' ').pop()[0], name: c.teacher, about: c.name, sub: c.name, when: '', day: '', href: '/classes', action: 'View classes', msgs: [] });
}, [])));
const played = new Set(); // conversations already shown once, so they don't replay

class Component extends DCLogic {
constructor(p) {
super(p);
const to = PEOPLE.find(x => x.name === p.query.to);
this.state = { sel: (to || THREADS[0]).name, draft: '', shown: 0, typing: false, q: '', picking: false, open: !!to };
}
componentDidMount() { super.componentDidMount(); this.share({ readMessages: true }); this.start(); }
// The saved data has loaded by now, so this knows who is signed in and who they can write to.
start() { const people = peopleFor(this.shared), to = people.find(p => p.name === this.props.query.to); if (to) this.setState({ open: true }); this.play((to || people[0]).name); }
componentWillUnmount() { super.componentWillUnmount(); clearTimeout(this.timer); }
play(sel) {
clearTimeout(this.timer);
const total = peopleFor(this.shared).find(p => p.name === sel).msgs.length, quick = played.has(sel) || !total;
this.setState({ sel, shown: quick ? total : 0, typing: !quick, draft: sel === this.state.sel ? this.state.draft : '', picking: false });
if (quick) return;
played.add(sel);
const step = (n) => { this.timer = setTimeout(() => { this.setState({ shown: n, typing: n < total }); if (n < total) step(n + 1); }, n === 1 ? 900 : 1300); };
step(1);
}
renderVals() {
const s = this.state, sent = this.shared.sentMessages || {}, mine = (p) => (sent[p.name] || []).map(x => ['me', x]);
const everyone = peopleFor(this.shared), cur = everyone.find(p => p.name === s.sel) || everyone[0];
const all = (p) => p.msgs.concat(mine(p));
const q = s.q.trim().toLowerCase();
const listed = everyone.filter(p => p.msgs.length || sent[p.name] || p === cur).filter(p => !q || (p.name + ' ' + p.about + ' ' + all(p).map(m => m[1]).join(' ')).toLowerCase().includes(q));
const nx = cur.msgs[s.shown], me = nx && nx[0] === 'me';
const send = () => {
const v = s.draft.trim();
if (!v) return;
clearTimeout(this.timer);
this.setState({ draft: '', shown: cur.msgs.length, typing: false });
this.share(d => ({ sentMessages: { ...d.sentMessages, [cur.name]: ((d.sentMessages || {})[cur.name] || []).concat(v) } }));
};
return {
open: s.open, back: () => this.setState({ open: false }),
threads: listed.map(p => { const m = all(p), on = p === cur; return { ...p, preview: m.length ? m[m.length - 1][1] : 'New conversation', when: sent[p.name] ? 'Now' : p.when, cur: on ? 'true' : 'false', bg: on ? '#f5f6fe' : '#ffffff', avatarBg: on ? '#e4e7fc' : '#f1f3f6', pick: () => { this.setState({ open: true }); this.play(p.name); } }; }),
noThreads: listed.length === 0, q: s.q, onQ: (e) => this.setState({ q: e.target.value }),
cur, empty: all(cur).length === 0,
typing: !!(s.typing && nx), typeAlign: me ? 'flex-end' : 'flex-start', typeRadius: me ? '16px 16px 4px 16px' : '16px 16px 16px 4px', typeBg: me ? '#dfe3fb' : '#eceef2',
msgs: cur.msgs.slice(0, s.shown).concat(mine(cur)).map(([who, text]) => who === 'me'
  ? { text, align: 'flex-end', bg: '#5266eb', color: '#ffffff', radius: '16px 16px 4px 16px' }
  : { text, align: 'flex-start', bg: '#f1f3f6', color: '#171a33', radius: '16px 16px 16px 4px' }),
draft: s.draft, picking: s.picking, people: everyone.map(p => ({ name: p.name, label: p.name + ' · ' + p.about })), pickPerson: (e) => { if (e.target.value) { this.setState({ open: true }); this.play(e.target.value); }; },
newMsg: () => this.setState({ picking: !s.picking }),
onDraft: (e) => this.setState({ draft: e.target.value }),
onKey: (e) => { if (e.key === 'Enter') send(); },
send
};
}
}

class Messages extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { newMsg, threads, cur, msgs, typing, typeAlign, typeRadius, typeBg, draft, onDraft, onKey, send, q, onQ, noThreads, empty, picking, people, pickPerson, open, back } = vals;
    return (
      <div className="b-Messages" style={{ display: 'contents' }}>
      <div style={{ minHeight: "100vh", background: "#f3f4f7" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "stretch", minHeight: "inherit" }}>
          <Sidebar active={"messages"} />{" "}
          <div style={{ flex: "999 1 640px", minWidth: "0" }}>
            <TopBar />{" "}
            <main style={{ maxWidth: "1040px", margin: "0 auto", padding: "40px 40px 64px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "16px", flexWrap: "wrap" }}>
                <h1 style={{ fontSize: "28px", fontWeight: "500", letterSpacing: "-0.015em" }}>{"Messages"}</h1>{" "}
                <button className="btn btn-primary" onClick={newMsg}>{"New message"}</button></div>{" "}
              {picking ? <label style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px", marginTop: "20px", fontSize: "15px", fontWeight: "600" }}>{"Who is it for?"}
                <select autoFocus defaultValue="" onChange={pickPerson} style={{ flex: "0 1 420px", minWidth: "0", minHeight: "48px", padding: "0 12px", borderRadius: "12px", border: "1px solid #d5d9e0", background: "#ffffff", font: "15px Inter, sans-serif", color: "#171a33" }}>
                  <option value="" disabled>{"Pick a teacher or coordinator"}</option>
                  {L(people).map((p) => <option key={p.name} value={p.name}>{p.label}</option>)}</select></label> : null}{" "}
              <div className="inbox" data-open={open} style={{ display: "flex", flexWrap: "wrap", marginTop: "32px", background: "#ffffff", border: "1px solid #e3e5eb", borderRadius: "16px", overflow: "hidden", minHeight: "600px" }}>
                <div className="threads" style={{ flex: "1 1 300px", maxWidth: "360px", minWidth: "0", borderRight: "1px solid #eef0f3" }}>
                  <div style={{ padding: "16px" }}>
                    <label className="muted" style={{ display: "flex", alignItems: "center", gap: "8px", height: "44px", padding: "0 14px", borderRadius: "12px", background: "#f7f7f9", fontSize: "14px" }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5b6472" strokeWidth="2" aria-hidden="true">
                        <circle cx="11" cy="11" r="7" />
                        <path d="m20 20-3.5-3.5" /></svg>
                      <input aria-label="Search messages" placeholder="Search messages" value={q} onChange={onQ} style={{ minWidth: "0", border: "none", background: "transparent", font: "14px Inter, sans-serif", outline: "none", flex: "1" }} /></label></div>{" "}
                  {L(threads).map((t, $index) => (
                    <React.Fragment key={$index}>
                      <button onClick={t?.pick} aria-current={A(t?.cur)} style={{ display: "flex", width: "100%", gap: "12px", padding: "16px 20px", textAlign: "left", border: "none", borderTop: "1px solid #f1f3f6", font: "inherit", color: "#171a33", background: `${T(t?.bg)}`, cursor: "pointer" }}>
                        <span style={{ width: "40px", height: "40px", flex: "none", borderRadius: "50%", background: `${T(t?.avatarBg)}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: "600", color: "#3a47b8" }}>{T(t?.initial)}</span>{" "}
                        <span style={{ flex: "1", minWidth: "0" }}>
                          <span style={{ display: "flex", justifyContent: "space-between", gap: "8px" }}>
                            <span style={{ fontSize: "15px", fontWeight: "600" }}>{T(t?.name)}</span>
                            <span className="muted" style={{ flex: "none", fontSize: "12px" }}>{T(t?.when)}</span></span>
                          <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{T(t?.about)}</span>
                          <span style={{ display: "block", marginTop: "4px", fontSize: "14px", color: "#374151", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{T(t?.preview)}</span></span></button></React.Fragment>
                  ))}{noThreads ? <p className="muted" style={{ padding: "8px 20px 20px", fontSize: "14px" }}>{"No messages match."}</p> : null}</div>{" "}
                <div className="talk" style={{ flex: "999 1 420px", minWidth: "0", display: "flex", flexDirection: "column" }}>
                  <div className="talk-head" style={{ padding: "20px 28px", borderBottom: "1px solid #eef0f3", display: "flex", alignItems: "center", gap: "12px" }}>
                    <button type="button" className="btn talk-back" onClick={back} aria-label="Back to all messages"><Icon d={ICONS.left} size={18} strokeWidth={2} /></button>
                    <span style={{ width: "40px", height: "40px", flex: "none", borderRadius: "50%", background: "#e4e7fc", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "600", color: "#3a47b8" }}>{T(cur?.initial)}</span>{" "}
                    <div style={{ flex: "1", minWidth: "0" }}>
                      <p style={{ fontSize: "16px", fontWeight: "600" }}>{T(cur?.name)}</p>
                      <p className="muted" style={{ fontSize: "13px" }}>{T(cur?.sub)}</p></div>{" "}
                    <DcLink href={R(cur?.href)} className="btn">{T(cur?.action)}</DcLink></div>{" "}
                  <div style={{ flex: "1", padding: "28px", display: "flex", flexDirection: "column", gap: "16px" }}>
                    <p className="muted" style={{ alignSelf: "center", fontSize: "12px" }}>{empty ? "No messages yet. Write the first one below." : T(cur?.day)}</p>{" "}
                    {L(msgs).map((m, $index) => (
                      <React.Fragment key={$index}>
                        <div className="pop" style={{ maxWidth: "70%", alignSelf: `${T(m?.align)}`, padding: "14px 16px", borderRadius: `${T(m?.radius)}`, background: `${T(m?.bg)}`, color: `${T(m?.color)}`, fontSize: "15px", lineHeight: "1.5" }}>{T(m?.text)}</div></React.Fragment>
                    ))}{" "}
                    {typing ? (<>
                      <div className="pop" aria-label="Typing" style={{ alignSelf: `${T(typeAlign)}`, display: "flex", gap: "5px", padding: "16px 18px", borderRadius: `${T(typeRadius)}`, background: `${T(typeBg)}` }}>
                        <span className="dot"></span>
                        <span className="dot" style={{ animationDelay: ".15s" }}></span>
                        <span className="dot" style={{ animationDelay: ".3s" }}></span></div></>) : null}</div>{" "}
                  <div style={{ padding: "16px 20px", borderTop: "1px solid #eef0f3", display: "flex", gap: "12px", alignItems: "center" }}>
                    <input aria-label="Reply" placeholder="Write a message…" value={T(draft)} onChange={onDraft} onKeyDown={onKey} style={{ flex: "1", minWidth: "0", minHeight: "48px", padding: "0 16px", borderRadius: "12px", border: "1px solid #d5d9e0", font: "15px Inter, sans-serif" }} />{" "}
                    <button className="btn btn-primary" onClick={send} style={{ minHeight: "48px" }}>{"Send"}</button></div></div></div></main></div></div></div>
      </div>
    );
  }
}

export default withQuery(Messages);
