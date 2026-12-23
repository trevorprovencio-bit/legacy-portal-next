'use client';
// Messages. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';
import Sidebar from '@/components/shell/Sidebar';
import TopBar from './TopBar';

class Component extends DCLogic {
constructor(p) {
super(p);
this.state = { sel: 0, draft: '', sent: { 0: [], 1: [], 2: [], 3: [] }, shown: 0, typing: false };
}
componentDidMount() { this.play(0); }
componentWillUnmount() { clearTimeout(this.timer); }
play(sel) {
clearTimeout(this.timer);
const total = [6, 2, 1, 1][sel];
this.setState({ sel, shown: 0, typing: true, draft: '' });
const step = (n) => { this.timer = setTimeout(() => { this.setState({ shown: n, typing: n < total }); if (n < total) step(n + 1); }, n === 1 ? 900 : 1300); };
step(1);
}
renderVals() {
const s = this.state;
const T = [
{ initial: 'C', name: 'Ms. Claire', about: 'Marine Biology', sub: 'Marine Biology · Tuesdays, Period 1', when: 'Dec 14', day: 'Monday, Dec 14', href: 'ClassPage.dc.html', action: 'View class',
  msgs: [['them', 'Hi Daniel! Lucy did a great job presenting her penguin facts today. She picked the emperor penguin.'], ['me', 'Thanks for letting us know! She practiced it all weekend.'], ['them', 'It showed. She even remembered that emperors huddle to stay warm.'], ['me', 'Ha, we heard that one at dinner too. Anything we should bring next week?'], ['them', 'Nope! We start sea turtles, and all materials are provided.'], ['me', 'Perfect, thank you Ms. Claire!']] },
{ initial: 'P', name: 'PPC coordinators', about: 'Volunteer shifts', sub: 'Parent Participation Commitment', when: 'Dec 11', day: 'Friday, Dec 11', href: 'Volunteering.dc.html', action: 'Open volunteering',
  msgs: [['them', 'Reminder: you are on Lunch Monitor Wed, Jan 6, 11:45 AM. Sign in at the coordinator desk when you arrive.'], ['me', 'Got it, thank you.']] },
{ initial: 'L', name: 'Cedar Grove Co-op', about: 'Announcements', sub: 'Messages to all families', when: 'Dec 9', day: 'Wednesday, Dec 9', href: 'Events.dc.html', action: 'See events',
  msgs: [['them', "Spring 2027 registration is open! Renew your membership first, then pick classes. Parent's Night Out is Sat, Jan 9."]] },
{ initial: 'K', name: 'Mrs. Kim', about: 'Writing Lab', sub: 'Writing Lab · Tuesdays, Period 5', when: 'Dec 3', day: 'Thursday, Dec 3', href: 'Class-WritingLab.dc.html', action: 'View class',
  msgs: [['them', 'Poetry week starts Tuesday. Please send a favorite short poem your student can read aloud.']] }
];
const all = (i) => T[i].msgs.concat(s.sent[i].map(x => ['me', x]));
const visible = (i) => (i === s.sel ? T[i].msgs.slice(0, s.shown) : T[i].msgs).concat(s.sent[i].map(x => ['me', x]));
const cur = T[s.sel];
const send = () => {
const v = s.draft.trim();
if (!v) return;
this.setState({ draft: '', sent: { ...s.sent, [s.sel]: s.sent[s.sel].concat(v) } });
};
return {
threads: T.map((t, i) => { const m = all(i); const on = i === s.sel; return { ...t, preview: m[m.length - 1][1], when: s.sent[i].length ? 'Now' : t.when, cur: on ? 'true' : 'false', bg: on ? '#f5f6fe' : '#ffffff', avatarBg: on ? '#e4e7fc' : '#f1f3f6', pick: () => this.play(i) }; }),
cur,
typing: !!(s.typing && T[s.sel].msgs[s.shown]),
...(() => { const nx = T[s.sel].msgs[s.shown], me = nx && nx[0] === 'me'; return { typeAlign: me ? 'flex-end' : 'flex-start', typeRadius: me ? '16px 16px 4px 16px' : '16px 16px 16px 4px', typeBg: me ? '#dfe3fb' : '#eceef2' }; })(),
msgs: visible(s.sel).map(([who, text]) => who === 'me'
  ? { text, align: 'flex-end', bg: '#5266eb', color: '#ffffff', radius: '16px 16px 4px 16px' }
  : { text, align: 'flex-start', bg: '#f1f3f6', color: '#171a33', radius: '16px 16px 16px 4px' }),
draft: s.draft,
newMsg: () => this.play(0),
onDraft: (e) => this.setState({ draft: e.target.value }),
onKey: (e) => { if (e.key === 'Enter') send(); },
send
};
}
}

export default class Messages extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { newMsg, threads, cur, msgs, typing, typeAlign, typeRadius, typeBg, draft, onDraft, onKey, send } = vals;
    return (
      <div className="b-Messages" style={{ display: 'contents' }}>
      <div style={{ minHeight: "1020px", background: "#f3f4f7" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "stretch", minHeight: "inherit" }}>
          <Sidebar active={"messages"} />{" "}
          <div style={{ flex: "999 1 640px", minWidth: "0" }}>
            <TopBar />{" "}
            <main style={{ maxWidth: "1040px", margin: "0 auto", padding: "40px 40px 64px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "16px", flexWrap: "wrap" }}>
                <h1 style={{ fontSize: "28px", fontWeight: "500", letterSpacing: "-0.015em" }}>{"Messages"}</h1>{" "}
                <button className="btn btn-primary" onClick={newMsg}>{"New message"}</button></div>{" "}
              <div style={{ display: "flex", flexWrap: "wrap", marginTop: "32px", background: "#ffffff", border: "1px solid #e3e5eb", borderRadius: "16px", overflow: "hidden", minHeight: "600px" }}>
                <div style={{ flex: "1 1 300px", maxWidth: "360px", borderRight: "1px solid #eef0f3" }}>
                  <div style={{ padding: "16px" }}>
                    <label className="muted" style={{ display: "flex", alignItems: "center", gap: "8px", height: "44px", padding: "0 14px", borderRadius: "12px", background: "#f7f7f9", fontSize: "14px" }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5b6472" strokeWidth="2" aria-hidden="true">
                        <circle cx="11" cy="11" r="7" />
                        <path d="m20 20-3.5-3.5" /></svg>
                      <input aria-label="Search messages" placeholder="Search messages" style={{ border: "none", background: "transparent", font: "14px Inter, sans-serif", outline: "none", flex: "1" }} /></label></div>{" "}
                  {L(threads).map((t, $index) => (
                    <React.Fragment key={$index}>
                      <button onClick={t?.pick} aria-current={A(t?.cur)} style={{ display: "flex", width: "100%", gap: "12px", padding: "16px 20px", textAlign: "left", border: "none", borderTop: "1px solid #f1f3f6", font: "inherit", color: "#171a33", background: `${T(t?.bg)}`, cursor: "pointer" }}>
                        <span style={{ width: "40px", height: "40px", flex: "none", borderRadius: "50%", background: `${T(t?.avatarBg)}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: "600", color: "#5266eb" }}>{T(t?.initial)}</span>{" "}
                        <span style={{ flex: "1", minWidth: "0" }}>
                          <span style={{ display: "flex", justifyContent: "space-between", gap: "8px" }}>
                            <span style={{ fontSize: "15px", fontWeight: "600" }}>{T(t?.name)}</span>
                            <span className="muted" style={{ fontSize: "12px" }}>{T(t?.when)}</span></span>
                          <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{T(t?.about)}</span>
                          <span style={{ display: "block", marginTop: "4px", fontSize: "14px", color: "#374151", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{T(t?.preview)}</span></span></button></React.Fragment>
                  ))}</div>{" "}
                <div style={{ flex: "999 1 420px", minWidth: "0", display: "flex", flexDirection: "column" }}>
                  <div style={{ padding: "20px 28px", borderBottom: "1px solid #eef0f3", display: "flex", alignItems: "center", gap: "12px" }}>
                    <span style={{ width: "40px", height: "40px", borderRadius: "50%", background: "#e4e7fc", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "600", color: "#5266eb" }}>{T(cur?.initial)}</span>{" "}
                    <div style={{ flex: "1" }}>
                      <p style={{ fontSize: "16px", fontWeight: "600" }}>{T(cur?.name)}</p>
                      <p className="muted" style={{ fontSize: "13px" }}>{T(cur?.sub)}</p></div>{" "}
                    <DcLink href={R(cur?.href)} className="btn">{T(cur?.action)}</DcLink></div>{" "}
                  <div style={{ flex: "1", padding: "28px", display: "flex", flexDirection: "column", gap: "16px" }}>
                    <p className="muted" style={{ alignSelf: "center", fontSize: "12px" }}>{T(cur?.day)}</p>{" "}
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
                    <input aria-label="Reply" placeholder="Write a message…" value={T(draft)} onChange={onDraft} onKeyDown={onKey} style={{ flex: "1", minHeight: "48px", padding: "0 16px", borderRadius: "12px", border: "1px solid #d5d9e0", font: "15px Inter, sans-serif" }} />{" "}
                    <button className="btn btn-primary" onClick={send} style={{ minHeight: "48px" }}>{"Send"}</button></div></div></div></main></div></div></div>
      </div>
    );
  }
}
