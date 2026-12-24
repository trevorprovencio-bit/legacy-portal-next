'use client';
// Component · Top bar. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import { coop } from '@/lib/data';
import DcLink from '@/components/DcLink';
import { TODAY, coopDates, shortDay } from '@/lib/co-op-dates';
import { siteOf } from '@/lib/site-settings';
import { CLASS_DATA, shortTeacher } from '@/lib/class-data';
import { docHref } from '@/lib/documents';
import { bill, money } from '@/lib/family-bill';
import { classPath } from '@/lib/routes';
import { NEXT_SHIFT_TEXT, myShifts } from '@/lib/shifts';
import { initials } from '@/lib/who';


const CLASS_RESULTS = Object.values(CLASS_DATA).map(c => [c.name, 'Class · ' + c.day.slice(0, 3) + ' · ' + c.kid, classPath(c.name), shortTeacher(c.teacher)]);

const TEACHERS = Object.values(Object.values(CLASS_DATA).reduce((by, c) => { const name = shortTeacher(c.teacher); (by[name] = by[name] || [name, []])[1].push(c.name); return by; }, {})).map(([name, list]) => ['Message ' + name, 'Teacher', '/messages?to=' + encodeURIComponent(name), list.join(' ')]);
// Every word typed has to be in there somewhere. A match in the name comes before one in the other words.
const ranked = (all, q) => { const words = q.split(/\s+/), hits = (text) => words.every(w => text.toLowerCase().includes(w)); return all.filter(([l]) => hits(l)).concat(all.filter(([l, k, , more]) => !hits(l) && hits(l + ' ' + k + ' ' + (more || '')))); };
// Everyday words for things the portal calls something else.
const PLAIN = [
['Offer to swap a shift', 'Action', '/volunteering?show=mine', 'trade switch cancel cant make miss change'],
['Swap board', 'Page', '/volunteering?show=swaps', 'trade switch pick up'],
['Tell a teacher about an absence', 'Action', '/messages', 'absent sick ill late away missing out report'],
['Make-up shift fees', 'Page', '/payments', 'fees fine owe charge late missed penalty'],
['Payments and receipts', 'Page', '/payments', 'fees bill invoice money owe balance history card autopay'],
];

class Component extends DCLogic {
root = React.createRef();
componentDidMount() { super.componentDidMount(); document.addEventListener('keydown', this.onKeys); document.addEventListener('mousedown', this.onOutside); document.addEventListener('focusin', this.onOutside); }
componentWillUnmount() { super.componentWillUnmount(); document.removeEventListener('keydown', this.onKeys); document.removeEventListener('mousedown', this.onOutside); document.removeEventListener('focusin', this.onOutside); }
close = () => this.setState({ open: false, bell: false, q: '' });
onKeys = (e) => {
if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); this.root.current.querySelector('input').focus(); }
// Keys.tsx closes the two menus.
if (e.key === 'Escape' && this.state.q) this.close();
};
onOutside = (e) => { if (this.state.q && !this.root.current.contains(e.target)) this.close(); };
constructor(p) { super(p); this.state = { open: false, q: '', bell: false, hit: 0 }; }
renderVals() {
const all = [...PLAIN, ...(this.shared.isNew ? [] : TEACHERS), ['Home', 'Page', 'Main.dc.html'], ['Help', 'Page', '/help'], ...coop.help.flatMap(g => g.items).map(x => [x.ask, 'Help', '/help?q=' + x.id]), ['Charter packet', 'Download', 'CharterPacket.dc.html'], ['Calendar', 'Page', 'Calendar.dc.html'], ['No school days and breaks', 'Calendar', 'Calendar.dc.html'], ['Schedule', 'Page', 'Schedule.dc.html'], ['Volunteering and shifts', 'Page', 'Volunteering.dc.html'], ['Sign up for a shift', 'Action', 'Volunteering.dc.html'], ['Pay balance', 'Action', 'Checkout.dc.html'], ['Order lunch', 'Action', 'LunchOrder.dc.html'], ['Lunch café menu', 'Page', 'LunchOrder.dc.html'], ['Spirit wear store', 'Store', siteOf(this.shared).links.store], ['Donate', 'Page', siteOf(this.shared).links.donate], ['Messages', 'Page', 'Messages.dc.html'], ['Register for spring 2027', 'Action', 'Registration.dc.html'], ['Events calendar', 'Page', 'Events.dc.html'], ['Campus map', 'PDF', docHref('campus-map')], ['Resources and forms', 'Page', 'Resources.dc.html'], ['Membership handbook', 'PDF', docHref('handbook')], ['Account settings', 'Page', 'Account.dc.html']].concat(coopDates(this.shared).filter(x => x.date >= TODAY).map(x => [x.title, { off: 'No school', event: 'Event', deadline: 'Deadline' }[x.type] + ' · ' + shortDay(x.date), x.type === 'off' ? '/calendar?on=' + x.date : '/events?event=' + x.id]), this.shared.isNew ? [] : CLASS_RESULTS);
const q = this.state.q.trim().toLowerCase();
const res = q ? ranked(all, q).slice(0, 8).map(([label, kind, href]) => ({ label, kind, href })) : [];
const due = bill(this.shared).due, next = myShifts(this.shared)[0], isNew = this.shared.isNew;
return {
isOpen: this.state.open, open: this.state.open ? 'true' : 'false',
toggle: () => this.setState({ open: !this.state.open, bell: false }),
q: this.state.q, onQ: (e) => this.setState({ q: e.target.value, hit: 0, open: false, bell: false }),
searching: this.state.q.trim().length > 0,
results: res.map((x, i) => ({ ...x, id: 'jump-' + i, on: i === this.state.hit })), noResults: res.length === 0, hitId: res.length ? 'jump-' + this.state.hit : undefined,
bellOpen: this.state.bell ? 'true' : 'false', showBell: this.state.bell,
toggleBell: () => { this.setState({ bell: !this.state.bell, open: false }); this.share({ seenNotes: true }); }, unread: !this.shared.seenNotes,
onEnter: (e) => {
if (!res.length) return;
const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
if (by) { e.preventDefault(); this.setState({ hit: (this.state.hit + by + res.length) % res.length }); }
if (e.key === 'Enter') { const hit = this.root.current.querySelector('[role=option][aria-selected=true]'); if (hit) hit.click(); }
},
ini: initials(this.shared), notes: (this.shared.notices || []).concat(isNew ? [{ title: 'Welcome to Cedar Grove', sub: 'See what to do before the first day', href: '/' }] : [
...coop.family.notices,
{ title: next.role + ' in 3 weeks', sub: NEXT_SHIFT_TEXT.split(' – ')[0], href: 'Volunteering.dc.html' }
], due > 0 ? [{ title: money(due) + ' is due', sub: bill(this.shared).since ? 'Past due since ' + bill(this.shared).since : 'See what it covers', href: 'Checkout.dc.html' }] : []),
actions: [['Pay balance', 'Checkout.dc.html'], ['Sign up for a shift', 'Volunteering.dc.html'], ['Order lunch', 'LunchOrder.dc.html'], ['Message a teacher', 'Messages.dc.html'], ['See events', 'Events.dc.html'], ['Register for spring', 'Registration.dc.html'], ['Charter packet', 'CharterPacket.dc.html']].map(([label, href]) => ({ label, href }))
};
}
}

export default class TopBar extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { q, onQ, searching, results, noResults, toggle, open, isOpen, actions, toggleBell, bellOpen, showBell, notes, unread, onEnter, ini, hitId } = vals;
    return (
      <div className="b-TopBar" style={{ display: 'contents' }}>
      <header ref={this.root} className="topbar" style={{ display: "flex", alignItems: "center", gap: "12px", minHeight: "64px", padding: "0 40px", background: "#ffffff", borderBottom: "1px solid #e3e5eb", fontFamily: "Inter, system-ui, sans-serif", color: "#171a33" }}>
        <DcLink href={"/"} className="top-logo" aria-label="CG, Cedar Grove Co-op home">{"CG"}</DcLink>
        <span className="jump" style={{ position: "relative", flex: "1 1 280px", maxWidth: "520px", display: "flex" }}>
          <label style={{ flex: "1", display: "flex", alignItems: "center", gap: "10px", height: "40px", padding: "0 12px", borderRadius: "10px", border: "1px solid #e3e5eb", background: "#ffffff" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6b7080" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" /></svg>{" "}
            <input role="combobox" aria-expanded={searching && !noResults} aria-controls="jump-list" aria-autocomplete="list" aria-activedescendant={hitId} aria-label="Search or jump to" placeholder="Search or jump to" value={T(q)} onChange={onQ} onKeyDown={onEnter} style={{ flex: "1", minWidth: "0", border: "none", outline: "none", font: "14px Inter, sans-serif", color: "#171a33" }} />{" "}
            <span className="keys" style={{ display: "flex", gap: "4px" }} aria-hidden="true">
              <span style={{ minWidth: "20px", height: "20px", borderRadius: "5px", border: "1px solid #e3e5eb", fontSize: "11px", color: "#5f6474", display: "flex", alignItems: "center", justifyContent: "center" }}>{"⌘"}</span>
              <span style={{ minWidth: "20px", height: "20px", borderRadius: "5px", border: "1px solid #e3e5eb", fontSize: "11px", color: "#5f6474", display: "flex", alignItems: "center", justifyContent: "center" }}>{"K"}</span></span></label>{" "}
          {searching ? (<>
            <span id="jump-list" role={noResults ? "status" : "listbox"} aria-label={noResults ? undefined : "Results"} style={{ position: "absolute", zIndex: "20", top: "48px", left: "0", right: "0", padding: "6px", borderRadius: "14px", background: "#ffffff", border: "1px solid #e3e5eb", boxShadow: "0 12px 32px rgba(23,26,51,0.14)", display: "flex", flexDirection: "column" }}>
              {L(results).map((x, $index) => (
                <React.Fragment key={$index}>
                  <DcLink role="option" id={x.id} aria-selected={x.on} tabIndex={-1} href={R(x?.href)} onClick={this.close} style={{ background: x.on ? "#f1f1f4" : "transparent", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", minHeight: "44px", padding: "0 12px", borderRadius: "10px", color: "#171a33", textDecoration: "none", fontSize: "14px" }}>
                    <span>{T(x?.label)}</span>
                    <span style={{ fontSize: "12px", color: "#555b6c" }}>{T(x?.kind)}</span></DcLink></React.Fragment>
              ))}{" "}
              {noResults ? (<>
                <span style={{ padding: "12px", fontSize: "14px", color: "#555b6c" }}>{"No matches. Try another word, or "}<DcLink href={"/help"} onClick={this.close} style={{ fontWeight: "600", color: "#3f51d6" }}>{"ask in Help"}</DcLink>{"."}</span></>) : null}</span></>) : null}</span>{" "}
        <span className="gap" style={{ flex: "1" }}></span>{" "}
        <span className="quick" style={{ position: "relative" }}>
          <button onClick={toggle} data-pop="" aria-expanded={A(open)} style={{ display: "inline-flex", alignItems: "center", gap: "6px", height: "40px", padding: "0 16px", borderRadius: "999px", border: "1px solid #e3e5eb", background: "#ffffff", font: "500 14px Inter, sans-serif", color: "#4555d9", cursor: "pointer" }}>{"Quick actions"}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4555d9" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="m6 9 6 6 6-6" /></svg></button>{" "}
          {isOpen ? (<>
            <nav aria-label="Quick actions" style={{ position: "absolute", zIndex: "20", top: "48px", right: "0", width: "240px", padding: "6px", borderRadius: "14px", background: "#ffffff", border: "1px solid #e3e5eb", boxShadow: "0 12px 32px rgba(23,26,51,0.14)", display: "flex", flexDirection: "column" }}>
              {L(actions).map((q, $index) => (
                <React.Fragment key={$index}>
                  <DcLink href={R(q?.href)} onClick={this.close} style={{ display: "flex", alignItems: "center", minHeight: "40px", padding: "0 12px", borderRadius: "10px", color: "#171a33", textDecoration: "none", fontSize: "14px" }}>{T(q?.label)}</DcLink></React.Fragment>
              ))}</nav></>) : null}</span>{" "}
        <span style={{ position: "relative" }}>
          <button onClick={toggleBell} data-pop="" aria-expanded={A(bellOpen)} aria-label={unread ? "Notifications, " + notes.length + " new" : "Notifications"} style={{ position: "relative", width: "40px", height: "40px", border: "none", background: "transparent", borderRadius: "999px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5b6072" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
              <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0" /></svg>
            {unread ? <span style={{ position: "absolute", top: "9px", right: "10px", width: "7px", height: "7px", borderRadius: "50%", background: "#e5484d" }}></span> : null}</button>{" "}
          {showBell ? (<>
            <span style={{ position: "absolute", zIndex: "20", top: "48px", right: "0", width: "320px", maxWidth: "calc(100vw - 80px)", padding: "8px", borderRadius: "14px", background: "#ffffff", border: "1px solid #e3e5eb", boxShadow: "0 12px 32px rgba(23,26,51,0.14)", display: "flex", flexDirection: "column" }}>
              <span style={{ padding: "8px 10px", fontSize: "13px", fontWeight: "600", color: "#555b6c" }}>{"Notifications"}</span>{" "}
              {L(notes).map((n, $index) => (
                <React.Fragment key={$index}>
                  <DcLink href={R(n?.href)} onClick={this.close} style={{ display: "block", padding: "10px", borderRadius: "10px", color: "#171a33", textDecoration: "none" }}>
                    <span style={{ display: "block", fontSize: "14px", fontWeight: "600" }}>{T(n?.title)}</span>
                    <span style={{ display: "block", marginTop: "2px", fontSize: "13px", color: "#555b6c" }}>{T(n?.sub)}</span></DcLink></React.Fragment>
              ))}</span></>) : null}</span>{" "}
        <DcLink href={"/account"} aria-label={ini + ", your account"} style={{ width: "36px", height: "36px", borderRadius: "50%", background: "#e4e7fc", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", fontWeight: "600", color: "#3a47b8", textDecoration: "none" }}>{ini}</DcLink></header>
      </div>
    );
  }
}
