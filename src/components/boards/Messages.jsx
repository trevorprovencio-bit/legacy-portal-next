'use client';
// Messages. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';
import { coop } from '@/lib/data';
import { CLASS_DATA, shortTeacher } from '@/lib/class-data';
import { classPath } from '@/lib/routes';
import { pickedClasses, regOf } from '@/lib/spring-catalog';
import { keepDraft } from '@/lib/shared';
import { isUnread } from '@/lib/messages';
import withQuery from '@/components/WithQuery';
import Sidebar from '@/components/shell/Sidebar';
import TopBar from './TopBar';
import { Icon, ICONS } from '@/components/ui';

const { threads: THREADS, welcome: WELCOME } = coop.messages;
// Everyone a parent can write to: the threads above, then the family's other teachers.
const PEOPLE = THREADS.concat(Object.values(CLASS_DATA).reduce((list, c) => {
const name = shortTeacher(c.teacher), had = list.find(p => p.name === name);
if (THREADS.some(t => t.name === name)) return list;
if (had) { had.about += ', ' + c.name; had.sub = had.about; return list; }
return list.concat({ initial: c.initial, name, about: c.name, sub: c.name, when: '', day: '', href: classPath(c.name), action: 'View class', msgs: [] });
}, []));
// A new family starts with one message from the office. Their teachers join the list once classes are booked.
const peopleFor = (d) => (!d.isNew ? PEOPLE : [WELCOME, { ...THREADS[1], when: '', day: '', msgs: [] }].concat((regOf(d).done ? pickedClasses(d) : []).reduce((list, c) => {
const had = list.find(p => p.name === c.teacher);
if (had) { if (!had.about.includes(c.name)) { had.about += ', ' + c.name; had.sub = had.about; } return list; }
return list.concat({ initial: c.teacher.split(' ').pop()[0], name: c.teacher, about: c.name, sub: c.name, when: '', day: '', href: '/classes', action: 'View classes', msgs: [] });
}, [])));

class Component extends DCLogic {
constructor(p) {
super(p);
const to = PEOPLE.find(x => x.name === p.query.to);
this.state = { sel: (to || THREADS[0]).name, q: '', picking: false, open: !!to };
}
log = React.createRef();
componentDidMount() { super.componentDidMount(); this.start(); this.toNewest(); if (window.history.state?.inbox) document.querySelector('.talk-back')?.focus(); }
componentDidUpdate(...a) { super.componentDidUpdate?.(...a); this.toNewest(); }
// A conversation opens at its newest message, and stays there as messages are sent.
toNewest() { const el = this.log.current, at = this.state.sel + this.state.open + (el ? el.childElementCount : 0); if (el && at !== this.at) { this.at = at; el.scrollTop = el.scrollHeight; } }
// The saved data has loaded by now, so this knows who is signed in and who they can write to.
start() { const people = peopleFor(this.shared), to = people.find(p => p.name === this.props.query.to), sel = (to || people[0]).name; if (to) this.show(sel); else { this.setState({ sel }); if (window.innerWidth >= 900) this.read(sel); } }
read(name) { this.share(d => ({ readThreads: { ...d.readThreads, [name]: true } })); }
// On a phone a conversation is its own page (?to=), so the Back button returns to the list.
pick(sel) { if (window.innerWidth < 640) window.history.pushState({ inbox: true }, '', '?to=' + encodeURIComponent(sel)); else this.show(sel); }
back() { if (window.history.state?.inbox) window.history.back(); else if (window.location.search) window.history.replaceState(null, '', window.location.pathname); else this.setState({ open: false }); }
show(sel) { this.setState({ sel, open: true, picking: false }); this.read(sel); }
renderVals() {
const s = this.state, sent = this.shared.sentMessages || {}, mine = (p) => (sent[p.name] || []).map(x => ['me', x]);
const everyone = peopleFor(this.shared), cur = everyone.find(p => p.name === s.sel) || everyone[0];
const all = (p) => p.msgs.concat(mine(p));
const q = s.q.trim().toLowerCase();
const listed = everyone.filter(p => p.msgs.length || sent[p.name] || (this.shared.drafts || {})['to-' + p.name] || p === cur).filter(p => !q || (p.name + ' ' + p.about + ' ' + all(p).map(m => m[1]).join(' ')).toLowerCase().includes(q));
// What's typed is kept for each person until it's sent.
const drafts = this.shared.drafts || {}, draftOf = (p) => drafts['to-' + p.name] || '', draft = draftOf(cur);
const send = () => {
const v = draft.trim();
if (!v) return;
this.share(keepDraft('to-' + cur.name, ''));
this.share(d => ({ sentMessages: { ...d.sentMessages, [cur.name]: ((d.sentMessages || {})[cur.name] || []).concat(v) } }));
};
return {
open: s.open, back: () => this.back(),
threads: listed.map(p => { const m = all(p), on = p === cur; return { ...p, fresh: isUnread(this.shared, p), preview: draftOf(p) && !on ? 'Draft: ' + draftOf(p) : m.length ? m[m.length - 1][1] : 'New conversation', when: sent[p.name] ? 'Now' : p.when, cur: on ? 'true' : 'false', bg: on ? '#f5f6fe' : '#ffffff', avatarBg: on ? '#e4e7fc' : '#f1f3f6', pick: () => this.pick(p.name) }; }),
noThreads: listed.length === 0, q: s.q, onQ: (e) => this.setState({ q: e.target.value }),
cur, empty: all(cur).length === 0,
msgs: all(cur).map(([who, text]) => who === 'me'
  ? { text, align: 'flex-end', bg: '#5266eb', color: '#ffffff', radius: '16px 16px 4px 16px' }
  : { text, align: 'flex-start', bg: '#f1f3f6', color: '#171a33', radius: '16px 16px 16px 4px' }),
draft, picking: s.picking, people: everyone.map(p => ({ name: p.name, label: p.name + ' · ' + p.about })), pickPerson: (e) => { if (e.target.value) this.pick(e.target.value); },
newMsg: () => this.setState({ picking: !s.picking }),
onDraft: (e) => this.share(keepDraft('to-' + cur.name, e.target.value)),
onKey: (e) => { if (e.key === 'Enter') send(); },
send
};
}
}

class Messages extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { newMsg, threads, cur, msgs, draft, onDraft, onKey, send, q, onQ, noThreads, empty, picking, people, pickPerson, open, back } = vals;
    return (
      <div className="b-Messages" style={{ display: 'contents' }}>
      <div style={{ minHeight: "100vh", background: "#f3f4f7" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "stretch", minHeight: "inherit" }}>
          <Sidebar active={"messages"} />{" "}
          <div style={{ flex: "999 1 640px", minWidth: "0" }}>
            <TopBar />{" "}
            <main style={{ maxWidth: "1040px", margin: "0 auto", padding: "40px 40px 64px" }}>
              <div className="inbox-head" data-open={open} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "16px", flexWrap: "wrap" }}>
                <h1 style={{ fontSize: "28px", fontWeight: "500", letterSpacing: "-0.015em" }}>{"Messages"}</h1>{" "}
                <button className="btn btn-primary" onClick={newMsg}>{"New message"}</button></div>{" "}
              {picking ? <label style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px", marginTop: "20px", fontSize: "15px", fontWeight: "600" }}>{"Who is it for?"}
                <select autoFocus defaultValue="" onChange={pickPerson} style={{ flex: "0 1 420px", minWidth: "0", minHeight: "48px", padding: "0 12px", borderRadius: "12px", border: "1px solid #d5d9e0", background: "#ffffff", font: "15px Inter, sans-serif", color: "#171a33" }}>
                  <option value="" disabled>{"Pick a teacher or coordinator"}</option>
                  {L(people).map((p) => <option key={p.name} value={p.name}>{p.label}</option>)}</select></label> : null}{" "}
              <div className="inbox" data-open={open} style={{ display: "flex", flexWrap: "wrap", marginTop: "32px", background: "#ffffff", border: "1px solid #e3e5eb", borderRadius: "16px", overflow: "hidden" }}>
                <div className="threads" style={{ flex: "1 1 300px", maxWidth: "360px", minWidth: "0", borderRight: "1px solid #eef0f3" }}>
                  <div style={{ padding: "16px" }}>
                    <label className="muted" style={{ display: "flex", alignItems: "center", gap: "8px", height: "44px", padding: "0 14px", borderRadius: "12px", background: "#f7f7f9", fontSize: "14px" }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5b6472" strokeWidth="2" aria-hidden="true">
                        <circle cx="11" cy="11" r="7" />
                        <path d="m20 20-3.5-3.5" /></svg>
                      <input aria-label="Search messages" className="soft-hint" placeholder="Search messages" value={q} onChange={onQ} style={{ minWidth: "0", border: "none", background: "transparent", font: "14px Inter, sans-serif", outline: "none", flex: "1" }} /></label></div>{" "}
                  {L(threads).map((t, $index) => (
                    <React.Fragment key={$index}>
                      <button onClick={t?.pick} aria-current={A(t?.cur)} style={{ display: "flex", width: "100%", gap: "12px", padding: "16px 20px", textAlign: "left", border: "none", borderTop: "1px solid #f1f3f6", font: "inherit", color: "#171a33", background: `${T(t?.bg)}`, cursor: "pointer" }}>
                        <span style={{ width: "40px", height: "40px", flex: "none", borderRadius: "50%", background: `${T(t?.avatarBg)}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: "600", color: "#3a47b8" }}>{T(t?.initial)}</span>{" "}
                        <span style={{ flex: "1", minWidth: "0" }}>
                          <span style={{ display: "flex", justifyContent: "space-between", gap: "8px" }}>
                            <span style={{ minWidth: "0", fontSize: "15px", fontWeight: t.fresh ? "700" : "500" }}>{T(t?.name)}</span>
                            <span className="muted" style={{ flex: "none", fontSize: "12px" }}>{T(t?.when)}</span></span>
                          <span className="muted" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", marginTop: "2px", fontSize: "13px" }}>{T(t?.about)}{t.fresh ? <span style={{ flex: "none", padding: "1px 8px", borderRadius: "999px", background: "#5266eb", color: "#ffffff", fontSize: "12px", fontWeight: "600" }}>{"New"}</span> : null}</span>
                          <span style={{ display: "block", marginTop: "4px", fontSize: "14px", fontWeight: t.fresh ? "600" : "400", color: t.fresh ? "#171a33" : "#374151", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{T(t?.preview)}</span></span></button></React.Fragment>
                  ))}{noThreads ? <p className="muted" style={{ padding: "8px 20px 20px", fontSize: "14px" }}>{"No messages match."}</p> : null}</div>{" "}
                <div className="talk" style={{ flex: "999 1 420px", minWidth: "0", display: "flex", flexDirection: "column" }}>
                  <div className="talk-head" style={{ padding: "20px 28px", borderBottom: "1px solid #eef0f3", display: "flex", alignItems: "center", gap: "12px" }}>
                    <button type="button" className="btn talk-back" onClick={back} aria-label="Back to all messages"><Icon d={ICONS.left} size={18} strokeWidth={2} /></button>
                    <span style={{ width: "40px", height: "40px", flex: "none", borderRadius: "50%", background: "#e4e7fc", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "600", color: "#3a47b8" }}>{T(cur?.initial)}</span>{" "}
                    <div style={{ flex: "1", minWidth: "0" }}>
                      <p style={{ fontSize: "16px", fontWeight: "600" }}>{T(cur?.name)}</p>
                      <p className="muted" style={{ fontSize: "13px" }}>{T(cur?.sub)}</p></div>{" "}
                    <DcLink href={R(cur?.href)} className="btn">{T(cur?.action)}</DcLink></div>{" "}
                  <div role="log" ref={this.log} tabIndex={0} aria-label={"Conversation with " + cur.name} style={{ flex: "1", minHeight: "0", overflowY: "auto", padding: "28px", display: "flex", flexDirection: "column", gap: "16px" }}>
                    <p className="muted" style={{ alignSelf: "center", fontSize: "12px" }}>{empty ? "No messages yet. Write the first one below." : T(cur?.day)}</p>{" "}
                    {L(msgs).map((m, $index) => (
                      <React.Fragment key={$index}>
                        <div style={{ maxWidth: "80%", alignSelf: `${T(m?.align)}`, padding: "14px 16px", borderRadius: `${T(m?.radius)}`, background: `${T(m?.bg)}`, color: `${T(m?.color)}`, fontSize: "15px", lineHeight: "1.5" }}><span className="sr-only">{m.align === "flex-end" ? "You: " : cur.name + ": "}</span>{T(m?.text)}</div></React.Fragment>
                    ))}{" "}
                    </div>{" "}
                  <div style={{ padding: "16px 20px", borderTop: "1px solid #eef0f3", display: "flex", gap: "12px", alignItems: "center" }}>
                    <input aria-label="Reply" placeholder="Write a message…" value={T(draft)} onChange={onDraft} onKeyDown={onKey} style={{ flex: "1", minWidth: "0", minHeight: "48px", padding: "0 16px", borderRadius: "12px", border: "1px solid #d5d9e0", font: "15px Inter, sans-serif" }} />{" "}
                    <button className="btn btn-primary" onClick={send} disabled={!draft.trim()} style={{ minHeight: "48px" }}>{"Send"}</button></div>{draft.trim() ? <p className="muted" style={{ padding: "0 20px 14px", fontSize: "13px" }}>{"Not sent yet. We'll keep this draft for you."}</p> : null}</div></div></main></div></div></div>
      </div>
    );
  }
}

export default withQuery(Messages);
