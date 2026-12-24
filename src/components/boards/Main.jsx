'use client';
// Home. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import { familyName, parentNames } from '@/lib/who';
import DcLink from '@/components/DcLink';
import { NOW, TODAY, addDays, coopDates, dateById, dayText, longDay, shortDay, weekday } from '@/lib/co-op-dates';
import { classPath } from '@/lib/routes';
import { PHOTOS, siteOf } from '@/lib/site-settings';
import { regIsOpen } from '@/lib/spring-catalog';
import { clock, dayPlan, fallClasses, kidOf, kidsOf, minutes } from '@/lib/timetable';
import { docHref } from '@/lib/documents';
import { LUNCH_WEEK, NIGHT_OUT_PRICE, bill, feeText, money } from '@/lib/family-bill';
import { calFor } from '@/lib/shift-calendar';
import { unreadCount } from '@/lib/messages';
import { awayOn } from '@/lib/absences';
import { NEXT_SHIFT, NEXT_SHIFT_TEXT, goalOf, hoursNote, hoursOf, myShifts, openShifts, toggleOffer } from '@/lib/shifts';
import { latestUpdates } from '@/lib/teaching';
import Sidebar from '@/components/shell/Sidebar';
import TopBar from './TopBar';
import { Icon, ICONS } from '@/components/ui';

class Component extends DCLogic {
constructor(p) { super(p); this.state = { all: false, promo: true, cal: false, calMenu: false }; }
renderVals() {
const d = this.shared, kids = kidsOf(d), one = this.state.all ? null : kidOf(d);
const s = this.state, site = siteOf(d), bannerDate = dateById(d, site.banner.date);
const b = bill(d), hours = hoursOf(myShifts(d)), goal = goalOf(d), registered = !!(d.reg && d.reg.done);
// What's on now and what comes next, for each child.
const toGo = (k) => dayPlan(fallClasses(k.name), 1).filter(x => !x.lunch && minutes(x.end) > minutes(NOW) && !awayOn(d, k.name, TODAY, x.name));
const status = (k, c) => { if (c.lunch) return ''; if (awayOn(d, k.name, TODAY, c.name)) return 'Away'; if (minutes(c.start) <= minutes(NOW)) return minutes(c.end) > minutes(NOW) ? 'Now' : 'done'; const next = toGo(k).find(x => minutes(x.start) > minutes(NOW)); return next && next.name === c.name && next.start === c.start ? 'Next' : ''; };
return {
due: b.due > 0 ? money(b.due) + ' due' : null, dueNote: b.fees > 0 ? 'Includes ' + feeText(b.feeCount) + ' · past due' : 'See what it covers in Payments',
registered, hours, goal, note: hoursNote(hours, goal), hoursPct: (goal ? Math.min(100, hours / goal * 100) : 100) + '%', openNow: openShifts(d).length + ' open this spring', lunchNote: Object.values(d.lunch || {}).some(Boolean) ? 'Ordered for ' + LUNCH_WEEK : 'Closes Fri at noon', msgNote: unreadCount(d) ? unreadCount(d) + ' new' : 'Teachers and coordinators',
views: kids.map(k => ({ label: k.name, grade: ' · ' + k.grade, ini: k.ini, dot: k.dot, on: !!one && one.name === k.name, pick: () => { this.share({ kid: k.name }); this.setState({ all: false }); } })).concat({ label: 'Whole family', ini: familyName(d)[0], dot: '#171a33', on: !one, pick: () => this.setState({ all: true }) }).map(v => ({ ...v, on: v.on ? 'true' : 'false', bg: v.on ? '#ffffff' : 'transparent', weight: v.on ? 600 : 500, shadow: v.on ? '0 1px 2px rgba(23,26,51,0.1)' : 'none' })),
todayTitle: one ? one.name + "'s classes today" : "Today's classes",
updates: latestUpdates(d, one ? [one.name] : kids.map(k => k.name)).slice(0, one ? 2 : 3).map((u, i) => ({ ini: u.initial, bg: i ? '#f1f3f6' : '#e4e7fc', color: i ? '#374151' : '#3a47b8', meta: (one ? '' : u.kid + ' · ') + [u.cls, u.teacher, u.when].join(' · '), title: u.title, body: u.body, href: classPath(u.cls) })),
nextUp: kids.filter(k => fallClasses(k.name).some(c => c.day === 1)).map(k => { const c = toGo(k)[0], now = c && minutes(c.start) <= minutes(NOW), away = !c && dayPlan(fallClasses(k.name), 1).some(x => awayOn(d, k.name, TODAY, x.name)); return { k, text: c ? c.name : away ? 'Away today' : 'Done for today', sub: c ? (now ? 'Now, until ' + clock(c.end) : 'Next, ' + clock(c.start)) + ' · ' + c.room : '', href: c ? classPath(c.name) : '/schedule' }; }),
showPromo: s.promo, hidePromo: () => this.setState({ promo: false }),
sh: (() => { const c = calFor(NEXT_SHIFT.role, NEXT_SHIFT.iso, NEXT_SHIFT.time); const st = this.state; return { offered: !!(d.offered || {})[NEXT_SHIFT.id], offer: () => this.share(x => toggleOffer(x, NEXT_SHIFT.id)), calLabel: st.cal ? 'Added' : 'Add to calendar', calOpen: st.calMenu ? 'true' : 'false', calMenu: !!st.calMenu, gcal: c.google, calToggle: () => this.setState({ calMenu: !st.calMenu }), calDone: () => this.setState({ calMenu: false, cal: true }), calIcs: () => { c.ics(); this.setState({ calMenu: false, cal: true }); } }; })(),
today: (one ? [one] : kids).flatMap(k => dayPlan(fallClasses(k.name), 1).map(c => ({ ...c, at: status(k, c), kid: c.lunch ? '' : k.name, showKid: !one && !c.lunch, kidBg: k.soft, kidColor: k.ink, time: clock(c.start), href: c.lunch ? '/lunch' : classPath(c.name), where: c.room })))
.filter((c, i, all) => !c.lunch || all.findIndex(x => x.lunch) === i).sort((a, b) => a.first - b.first),
bar: site.bar, banner: site.banner, bannerAlt: (PHOTOS.find(x => x[0] === site.banner.photo) || PHOTOS[0])[1],
bannerWhen: bannerDate ? [dayText(bannerDate.date), bannerDate.time, bannerDate.id === 'pno' ? '$' + NIGHT_OUT_PRICE + ' per student' : ''].filter(Boolean).join(' · ') : '', bannerHref: bannerDate ? '/events?event=' + bannerDate.id : '',
regOpen: regIsOpen(d), coming: coopDates(d).filter(x => x.type !== 'off' && x.date > TODAY).slice(0, 5).map(x => ({ ...x, mon: shortDay(x.date).slice(0, 3).toUpperCase(), day: shortDay(x.date).slice(4), when: [weekday(x.date).slice(0, 3), x.time].filter(Boolean).join(' · ') })),
};
}
}

export default class Main extends Component {
  render() {
    const vals = this.renderVals() || {};
    // The bar at the top already says registration is open, so it isn't said twice.
    const askReg = !vals.registered && vals.regOpen && !(vals.bar.on && vals.bar.href === "/registration");
    const { nextUp, bar, banner, bannerAlt, bannerWhen, bannerHref, regOpen, coming, views, showPromo, hidePromo, todayTitle, today, updates, sh, due, dueNote, registered, hours, goal, note, hoursPct, openNow, lunchNote, msgNote } = vals;
    return (
      <div className="b-Main" style={{ display: 'contents' }}>
      <div style={{ minHeight: "100vh", background: "#f3f4f7" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "stretch", minHeight: "inherit" }}>
          <Sidebar active={"home"} />{" "}
          <div style={{ flex: "999 1 640px", minWidth: "0" }}>
            <TopBar />{" "}
            <main style={{ maxWidth: "1040px", margin: "0 auto", padding: "40px 40px 64px" }}>
              {bar.on && !(registered && bar.href === "/registration") ? <DcLink href={bar.href} className="home-bar" style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "44px", padding: "12px 18px", borderRadius: "999px", background: "#2e2466", textDecoration: "none", color: "#ffffff", fontSize: "14px", boxShadow: "0 6px 20px rgba(46, 36, 102, 0.25)" }}>
                <span style={{ flex: "none", height: "24px", padding: "0 10px", display: "inline-flex", alignItems: "center", borderRadius: "999px", background: "rgba(255, 255, 255, 0.16)", color: "#ffffff", fontSize: "12px", fontWeight: "600" }}>{"New"}</span>{" "}
                <span style={{ flex: "1" }}>{bar.text}</span>{" "}
                <span style={{ flex: "none", color: "#ffffff", fontWeight: "600" }}>{bar.button}</span></DcLink> : null}{" "}
              {registered ? <p className="home-booked" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px 10px", marginBottom: "28px", fontSize: "15px" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "8px", color: "#14532d", fontWeight: "500" }}><Icon d={ICONS.tick} size={18} strokeWidth={2.4} />{"Your spring classes are booked"}</span>
                <DcLink href={"/schedule?term=spring"} className="link">{"See spring schedule"}</DcLink></p> : null}{" "}
              <header>
                <h1 style={{ fontSize: "32px", fontWeight: "500", letterSpacing: "-0.02em" }}>{"Welcome back, " + parentNames(this.shared)[0]}</h1>{" "}
                <p className="muted" style={{ marginTop: "8px", fontSize: "16px" }}>{longDay(TODAY) + ". Here's what's coming up for the " + familyName(this.shared) + " family."}</p></header>{" "}
              {nextUp.length ? <section aria-label="Next class" className="home-next">
                {nextUp.map((n) => (
                  <DcLink key={n.k.name} href={n.href}>
                    <span aria-hidden="true" className="ini" style={{ background: n.k.dot }}>{n.k.ini}</span>
                    <span><b>{n.k.name + ": " + n.text}</b>{n.sub ? <span className="muted">{n.sub}</span> : null}</span></DcLink>
                ))}</section> : null}{" "}
              <div className="home-who" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "14px", marginTop: "28px", paddingTop: "24px", borderTop: "1px solid #e3e5eb" }}>
                <span className="eyebrow">{"Showing"}</span>{" "}
                <div role="group" aria-label="Viewing" style={{ display: "flex", padding: "3px", borderRadius: "999px", background: "#e6e8ee" }}>
                  {L(views).map((v, $index) => (
                    <React.Fragment key={$index}>
                      <button onClick={v?.pick} aria-pressed={A(v?.on)} style={{ display: "inline-flex", alignItems: "center", gap: "8px", minHeight: "38px", padding: "0 14px 0 6px", border: "none", borderRadius: "999px", background: `${T(v?.bg)}`, boxShadow: `${T(v?.shadow)}`, font: `${T(v?.weight)} 13px Inter, sans-serif`, color: "#171a33", cursor: "pointer" }}>
                        <span aria-hidden="true" style={{ width: "26px", height: "26px", flex: "none", borderRadius: "50%", background: `${T(v?.dot)}`, color: "#ffffff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: "700" }}>{T(v?.ini)}</span><span>{T(v?.label)}{v.grade ? <span className="grade">{v.grade}</span> : null}</span></button></React.Fragment>
                  ))}</div></div>{" "}
              <h2 className="home-shortcuts" style={{ margin: "40px 0 14px", fontSize: "18px" }}>{"Shortcuts"}</h2>{" "}
              <nav aria-label="Shortcuts" className="home-tiles" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(148px, 1fr))", gap: "12px", marginBottom: "48px" }}>
                <DcLink href={"/payments"} className="tile">
                  <span className="tile-ic">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#4555d9" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="2" y="5" width="20" height="14" rx="3" />
                      <path d="M2 10h20" /></svg></span>
                  <span style={{ display: "block", marginTop: "14px", fontSize: "14px", fontWeight: "600", lineHeight: "1.3" }}>{"Payments"}</span>
                  <span className="muted" style={{ display: "block", marginTop: "4px", fontSize: "12px" }}>{due || "All paid up"}</span></DcLink>{" "}
                <DcLink href={"/volunteering"} className="tile">
                  <span className="tile-ic">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#4555d9" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></svg></span>
                  <span style={{ display: "block", marginTop: "14px", fontSize: "14px", fontWeight: "600", lineHeight: "1.3" }}>{"Sign up for a shift"}</span>
                  <span className="muted" style={{ display: "block", marginTop: "4px", fontSize: "12px" }}>{openNow}</span></DcLink>{" "}
                <DcLink href={"/lunch"} className="tile">
                  <span className="tile-ic">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#4555d9" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M7 3v8a3 3 0 0 0 3 3v7M7 3v5m3-5v5m7-5c-2 0-3 2-3 5s1 4 3 4v9" /></svg></span>
                  <span style={{ display: "block", marginTop: "14px", fontSize: "14px", fontWeight: "600", lineHeight: "1.3" }}>{"Order lunch"}</span>
                  <span className="muted" style={{ display: "block", marginTop: "4px", fontSize: "12px" }}>{lunchNote}</span></DcLink>{" "}
                <DcLink href={"/messages"} className="tile">
                  <span className="tile-ic">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#4555d9" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" /></svg></span>
                  <span style={{ display: "block", marginTop: "14px", fontSize: "14px", fontWeight: "600", lineHeight: "1.3" }}>{"Message a teacher"}</span>
                  <span className="muted" style={{ display: "block", marginTop: "4px", fontSize: "12px" }}>{msgNote}</span></DcLink>{" "}
                <DcLink href={"/resources/charter-packet"} className="tile">
                  <span className="tile-ic">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#4555d9" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 4v11m-5-5 5 5 5-5M5 20h14" /></svg></span>
                  <span style={{ display: "block", marginTop: "14px", fontSize: "14px", fontWeight: "600", lineHeight: "1.3" }}>{"Charter packet"}</span>
                  <span className="muted" style={{ display: "block", marginTop: "4px", fontSize: "12px" }}>{"For your charter teacher"}</span></DcLink>{" "}
                {nextUp.length ? <DcLink href={"/absence"} className="tile">
                  <span className="tile-ic" style={{ color: "#4555d9" }}><Icon d={ICONS.calendarOff} size={24} strokeWidth={1.8} /></span>
                  <span style={{ display: "block", marginTop: "14px", fontSize: "14px", fontWeight: "600", lineHeight: "1.3" }}>{"Report an absence"}</span>
                  <span className="muted" style={{ display: "block", marginTop: "4px", fontSize: "12px" }}>{"Tell every teacher at once"}</span></DcLink>
                : <DcLink href={"/help"} className="tile">
                  <span className="tile-ic" style={{ color: "#4555d9" }}><Icon d={ICONS.help} size={24} strokeWidth={1.8} /></span>
                  <span style={{ display: "block", marginTop: "14px", fontSize: "14px", fontWeight: "600", lineHeight: "1.3" }}>{"Get help"}</span>
                  <span className="muted" style={{ display: "block", marginTop: "4px", fontSize: "12px" }}>{"Answers and who to ask"}</span></DcLink>}</nav>{" "}
              {due || askReg ? <><h2 className="home-todo-title" style={{ margin: "0 0 14px", fontSize: "18px" }}>{"Needs your attention"}</h2>{" "}
              <section aria-label="To do" className="home-todo" style={{ display: "flex", flexWrap: "wrap", gap: "16px", marginBottom: "40px" }}>
                {due ? <div style={{ flex: "1 1 340px", display: "flex", alignItems: "center", gap: "16px", padding: "18px 20px", borderRadius: "14px", border: "1px solid #f6e3b8", background: "#fff7e6" }}>
                  <div style={{ flex: "1" }}>
                    <p style={{ fontSize: "16px", fontWeight: "600" }}>{due}</p>
                    <p style={{ marginTop: "4px", fontSize: "14px", color: "#6b4a00" }}>{dueNote}</p></div>{" "}
                  <DcLink href={"/payments/checkout"} className="btn btn-primary">{"Pay now"}</DcLink></div> : null}{" "}
                {!askReg ? null : <div style={{ flex: "1 1 340px", display: "flex", alignItems: "center", gap: "16px", padding: "18px 20px", borderRadius: "14px", border: "1px solid #e3e5eb", background: "#ffffff" }}>
                  <div style={{ flex: "1" }}>
                    <p style={{ fontSize: "16px", fontWeight: "600" }}>{"Spring 2027 registration is open"}</p>
                    <p className="muted" style={{ marginTop: "4px", fontSize: "14px" }}>{"Renew membership, then pick classes"}</p></div>{" "}
                  <DcLink href={"/registration"} className="btn">{"Start"}</DcLink></div>}</section></> : null}{" "}
              {showPromo && banner.on ? (<>
                <section aria-label="Featured" className="home-promo" style={{ position: "relative", overflow: "hidden", marginBottom: "40px", borderRadius: "16px", minHeight: "300px", display: "flex", alignItems: "flex-end", background: "#171a33" }}>
                  <img src={P(banner.photo)} alt={bannerAlt} style={{ position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover" }} />{" "}
                  <div aria-hidden="true" style={{ position: "absolute", inset: "0", background: "linear-gradient(90deg, rgba(14,16,34,0.88) 0%, rgba(14,16,34,0.7) 45%, rgba(14,16,34,0.15) 100%)" }}></div>{" "}
                  <div style={{ position: "relative", maxWidth: "460px", padding: "40px 40px 32px", color: "#ffffff" }}>
                    <p style={{ fontSize: "13px", fontWeight: "500", color: "#c9cff7" }}>{"Featured event"}</p>{" "}
                    <h2 style={{ marginTop: "8px", fontSize: "32px", letterSpacing: "-0.02em", color: "#ffffff" }}>{banner.title}</h2>{" "}
                    <p style={{ marginTop: "10px", fontSize: "16px", lineHeight: "1.55", color: "#e7e8f2" }}>{banner.text}</p>{" "}
                    <p style={{ marginTop: "6px", fontSize: "14px", color: "#d3d5e4" }}>{bannerWhen}</p>{" "}
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "22px" }}>
                      {bannerHref ? <DcLink href={bannerHref} className="btn" style={{ background: "#ffffff", borderColor: "#ffffff", color: "#171a33" }}>{banner.date === "pno" ? "Register" : "See details"}</DcLink> : null}
                      <DcLink href={"/events"} className="btn" style={{ background: "transparent", borderColor: "rgba(255,255,255,0.5)", color: "#ffffff" }}>{"All events"}</DcLink></div>{" "}
                    </div>{" "}
                  <button aria-label="Hide this promo" onClick={hidePromo} style={{ position: "absolute", top: "14px", right: "14px", width: "36px", height: "36px", borderRadius: "999px", border: "none", background: "rgba(255,255,255,0.85)", font: "500 18px Inter, sans-serif", color: "#3d4256", cursor: "pointer" }}><Icon d={ICONS.close} size={18} /></button></section></>) : null}{" "}
              <h2 className="home-week" style={{ margin: "0 0 14px", fontSize: "18px" }}>{"This week"}</h2>{" "}
              <div className="home-cols" style={{ display: "flex", flexWrap: "wrap", gap: "24px", alignItems: "flex-start" }}>
                <div className="home-cols" style={{ flex: "2 1 560px", minWidth: "0", display: "flex", flexDirection: "column", gap: "24px" }}>
                  <section aria-label="Today" className="card home-today">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "14px" }}>
                      <h2 style={{ fontSize: "18px" }}>{T(todayTitle)}</h2>{" "}
                      <DcLink href={"/schedule"} className="link">{"Full week"}</DcLink></div>{" "}
                    {today.length ? null : <p className="muted" style={{ fontSize: "15px" }}>{"No classes today."}</p>}
                    {L(today).map((c, $index) => (
                      <React.Fragment key={$index}>
                        <DcLink href={R(c?.href)} className="row" style={{ textDecoration: "none", color: "#171a33" }}>
                          <span className="muted when" style={{ width: "112px", flex: "none", fontSize: "14px" }}>{T(c?.time)}</span>{" "}
                          <span style={{ flex: "1", fontSize: "16px", fontWeight: "500", color: c.at === "done" ? "#4d5564" : "inherit" }}>{T(c?.name)}
                            {c.at && c.at !== "done" ? <span className="at" data-at={c.at}>{c.at}</span> : null}
                            {c?.showKid ? (<>
                              <span style={{ marginLeft: "8px", padding: "2px 8px", borderRadius: "999px", background: `${T(c?.kidBg)}`, color: `${T(c?.kidColor)}`, fontSize: "12px", fontWeight: "600" }}>{T(c?.kid)}</span></>) : null}</span>{" "}
                          <span className="muted" style={{ fontSize: "14px" }}>{T(c?.where)}</span></DcLink></React.Fragment>
                    ))}</section>{" "}
                  <section aria-label="Latest from teachers" className="card home-updates">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "14px" }}>
                      <h2 style={{ fontSize: "18px" }}>{"Class updates"}</h2>{" "}
                      <DcLink href={"/classes"} className="link">{"All updates"}</DcLink></div>{" "}
                    {L(updates).map((u, $index) => (
                      <React.Fragment key={$index}>
                        <DcLink href={R(u?.href)} style={{ display: "flex", gap: "16px", padding: "16px 0", borderTop: "1px solid #eef0f3", textDecoration: "none", color: "#171a33" }}>
                          <span style={{ width: "40px", height: "40px", flex: "none", borderRadius: "50%", background: `${T(u?.bg)}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: "600", color: `${T(u?.color)}` }}>{T(u?.ini)}</span>{" "}
                          <span style={{ flex: "1" }}>
                            <span className="muted" style={{ display: "block", fontSize: "13px" }}>{T(u?.meta)}</span>
                            <span style={{ display: "block", marginTop: "4px", fontSize: "16px", fontWeight: "600" }}>{T(u?.title)}</span>
                            <span className="muted" style={{ display: "block", marginTop: "4px", fontSize: "15px" }}>{T(u?.body)}</span></span></DcLink></React.Fragment>
                    ))}</section></div>{" "}
                <div className="home-cols" style={{ flex: "1 1 300px", minWidth: "0", display: "flex", flexDirection: "column", gap: "24px" }}>
                  <section aria-label="Next shift" className="card home-shift">
                    <h2 style={{ fontSize: "18px" }}>{"Your next volunteer shift"}</h2>{" "}
                    <p style={{ marginTop: "12px", fontSize: "16px", fontWeight: "600" }}>{NEXT_SHIFT.role}</p>{" "}
                    <p style={{ marginTop: "6px", fontSize: "15px", color: "#374151" }}>{NEXT_SHIFT_TEXT}</p>{" "}
                    <p className="muted" style={{ marginTop: "4px", fontSize: "14px" }}>{NEXT_SHIFT.who + " · reminder set for " + shortDay(addDays(NEXT_SHIFT.iso, -3))}</p>{" "}
                    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", gap: "8px", marginTop: "20px" }}>
                      <span style={{ position: "relative", display: "flex", minWidth: "0" }}>
                        <button className="btn" onClick={sh?.calToggle} data-pop="" aria-expanded={A(sh?.calOpen)} style={{ width: "100%", boxSizing: "border-box", padding: "0 12px" }}>{T(sh?.calLabel)}</button>{" "}
                        {sh?.calMenu ? (<>
                          <span role="group" aria-label="Calendar apps" style={{ position: "absolute", zIndex: "30", top: "calc(100% + 6px)", left: "0", width: "220px", padding: "6px", borderRadius: "14px", background: "#ffffff", border: "1px solid #e3e5eb", boxShadow: "0 12px 32px rgba(23,26,51,0.14)", display: "flex", flexDirection: "column" }}>
                            <span style={{ padding: "8px 10px 4px", fontSize: "12px", fontWeight: "600", color: "#555b6c" }}>{"Add to your calendar"}</span>{" "}
                            <DcLink href={R(sh?.gcal)} target="_blank" rel="noopener" onClick={sh?.calDone} style={{ display: "flex", alignItems: "center", minHeight: "40px", padding: "0 10px", borderRadius: "10px", color: "#171a33", textDecoration: "none", fontSize: "14px" }}>{"Google Calendar"}</DcLink>{" "}
                            <button onClick={sh?.calIcs} style={{ display: "flex", alignItems: "center", minHeight: "40px", padding: "0 10px", border: "none", borderRadius: "10px", background: "transparent", color: "#171a33", font: "14px Inter, sans-serif", textAlign: "left", cursor: "pointer" }}>{"Apple Calendar"}</button>{" "}
                            <button onClick={sh?.calIcs} style={{ display: "flex", alignItems: "center", minHeight: "40px", padding: "0 10px", border: "none", borderRadius: "10px", background: "transparent", color: "#171a33", font: "14px Inter, sans-serif", textAlign: "left", cursor: "pointer" }}>{"Outlook"}</button></span></>) : null}</span>{" "}
                      <button type="button" className="btn" onClick={sh?.offer} style={{ boxSizing: "border-box", padding: "0 12px", whiteSpace: "nowrap" }}>{sh.offered ? "Take it back" : "I can't make it"}</button></div>{" "}
                    <p role="status" style={{ marginTop: sh.offered ? "12px" : "0", fontSize: "14px", color: "#3a47b8" }}>{sh.offered ? "Offered to other parents. It's yours until someone takes it." : ""}</p>{" "}
                    <div style={{ marginTop: "24px", paddingTop: "20px", borderTop: "1px solid #eef0f3" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}>
                        <span style={{ fontWeight: "600" }}>{"Spring hours"}</span>
                        <span className="muted">{hours}{(goal ? " of " + goal : "") + " signed up"}</span></div>{" "}
                      <div aria-hidden="true" style={{ marginTop: "10px", height: "8px", borderRadius: "999px", background: "#eceef2", overflow: "hidden" }}>
                        <div style={{ width: hoursPct, height: "100%", borderRadius: "999px", background: "#b9c1f6" }}></div></div>{" "}
                      <p style={{ marginTop: "10px", fontSize: "14px", fontWeight: note.done ? "600" : "400", color: note.done ? "#14532d" : "#4d5564" }}>{note.text}</p>{" "}
                      <DcLink href={"/volunteering"} className="link" style={{ display: "inline-block", marginTop: "14px" }}>{note.done ? "See your shifts" : "Find a shift"}</DcLink></div></section>{" "}
                  <section aria-label="Events" className="card home-coming">
                    <h2 style={{ fontSize: "18px" }}>{"Coming up"}</h2>{" "}
                    {coming.map((e) => (
                      <div key={e.id} className="home-date" style={{ display: "flex", gap: "14px", marginTop: "16px" }}>
                        <div style={{ width: "52px", flex: "none", alignSelf: "flex-start", textAlign: "center", padding: "8px 0", borderRadius: "12px", background: "#f3f4f7" }}>
                          <p className="muted" style={{ fontSize: "12px", fontWeight: "600" }}>{e.mon}</p>
                          <p style={{ fontSize: "20px", fontWeight: "700" }}>{e.day}</p></div>{" "}
                        <div style={{ minWidth: "0" }}>
                          <p style={{ fontSize: "16px", fontWeight: "600" }}>{e.title}</p>
                          <p className="muted" style={{ marginTop: "2px", fontSize: "14px" }}>{e.when}</p>
                          {e.href ? <DcLink href={e.href} className="link" style={{ display: "inline-block", marginTop: "6px" }}>{(e.cta || "See details")}</DcLink> : null}</div></div>
                    ))}{" "}
                    <DcLink href={"/calendar"} className="link" style={{ display: "inline-block", marginTop: "18px" }}>{"Full calendar"}</DcLink></section></div></div>{" "}
              <section aria-label="More from the co-op" className="home-more" style={{ marginTop: "48px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "14px" }}>
                  <h2 style={{ fontSize: "18px" }}>{"More from the co-op"}</h2>
                  <DcLink href={"/resources"} className="link">{"See all"}</DcLink></div>{" "}
                <div className="stack" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "20px" }}>
                  <article style={{ background: "#ffffff", border: "1px solid #e3e5eb", borderRadius: "14px", overflow: "hidden", display: "flex", flexDirection: "column" }}>
                    <img src={P("img/plant.jpg")} alt="Hands holding a young plant" style={{ aspectRatio: "16 / 9", display: "block", width: "100%", objectFit: "cover" }} />
                    <div style={{ flex: "1", display: "flex", flexDirection: "column", alignItems: "flex-start", padding: "18px 20px 20px" }}>
                      <p style={{ fontSize: "16px", fontWeight: "500" }}>{"Give to the co-op"}</p>
                      <p className="muted" style={{ marginTop: "4px", fontSize: "14px" }}>{"Classroom supplies, campus and scholarships"}</p>
                      <DcLink href={siteOf(this.shared).links.donate} className="btn" style={{ marginTop: "16px", minHeight: "40px", padding: "0 16px", fontSize: "14px", textDecoration: "none" }}>{"Donate"}</DcLink></div></article>{" "}
                  <article style={{ background: "#ffffff", border: "1px solid #e3e5eb", borderRadius: "14px", overflow: "hidden", display: "flex", flexDirection: "column" }}>
                    <img src={P("img/drawing.jpg")} alt="A student drawing at her desk in class" style={{ aspectRatio: "16 / 9", display: "block", width: "100%", objectFit: "cover" }} />
                    <div style={{ flex: "1", display: "flex", flexDirection: "column", alignItems: "flex-start", padding: "18px 20px 20px" }}>
                      <p style={{ fontSize: "16px", fontWeight: "500" }}>{"Help with class fees"}</p>
                      <p className="muted" style={{ marginTop: "4px", fontSize: "14px" }}>{"Scholarships for the spring semester"}</p>
                      <DcLink href={siteOf(this.shared).links.scholarship} className="btn" style={{ marginTop: "16px", minHeight: "40px", padding: "0 16px", fontSize: "14px", textDecoration: "none" }}>{"Apply"}</DcLink></div></article>{" "}
                  <article style={{ background: "#ffffff", border: "1px solid #e3e5eb", borderRadius: "14px", overflow: "hidden", display: "flex", flexDirection: "column" }}>
                    <img src={P("img/balloons.jpg")} alt="Colorful balloons" style={{ aspectRatio: "16 / 9", display: "block", width: "100%", objectFit: "cover" }} />
                    <div style={{ flex: "1", display: "flex", flexDirection: "column", alignItems: "flex-start", padding: "18px 20px 20px" }}>
                      <p style={{ fontSize: "16px", fontWeight: "500" }}>{"Birthdays on campus"}</p>
                      <p className="muted" style={{ marginTop: "4px", fontSize: "14px" }}>{"Party packages for your student’s class"}</p>
                      <DcLink href={siteOf(this.shared).links.birthday} className="btn" style={{ marginTop: "16px", minHeight: "40px", padding: "0 16px", fontSize: "14px", textDecoration: "none" }}>{"See packages"}</DcLink></div></article></div></section></main></div></div></div>
      </div>
    );
  }
}
