'use client';
// Charter packet. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';
import { pdf, saveBlob, zip } from '@/lib/files';
import Sidebar from '@/components/shell/Sidebar';
import { originals } from '@/lib/class-files';
import { TODAY, shortDay } from '@/lib/co-op-dates';
import { CLASS_DATA } from '@/lib/class-data';
import { wrap } from '@/lib/files';
import { filesFor, fullName, isNew, postsOf, recordOf } from '@/lib/teaching';
import TopBar from './TopBar';

// First and last day of each time period.
const SPAN = { new: ['2026-11-14', TODAY], month: ['2026-12-01', TODAY], sem: ['2026-09-08', TODAY], nov: ['2026-09-08', '2026-11-13'], oct: ['2026-09-08', '2026-10-09'] };
// Long sections run on to another page.
const paginate = (lines) => {
const pages = [[]]; let room = 660;
lines.forEach(l => { const h = l[0] + (l[0] > 14 ? 14 : 8); if (h > room) { pages.push([]); room = 660; } pages[pages.length - 1].push(l); room -= h; });
return pages;
};
import { Icon, ICONS } from '@/components/ui';

class Component extends DCLogic {
constructor(p) { super(p); this.state = { kid: 'Lucy', period: 'new', fmt: 'pdf', email: true, inc: { syl: true, work: true, upd: true, photos: false, hours: true }, step: 'form', pct: 0 }; }
componentWillUnmount() { super.componentWillUnmount(); clearInterval(this.timer); }
// `s` is a packet's settings: the form's, or a past packet's.
data(s = this.state) {
const L = [['Spanish K–2', 'Sra. Ruiz', 'SpanishK2'], ['Math Games 1–3', 'Mrs. Patel', 'MathGames13'], ['Beginner Martial Arts', 'Sensei Cole', 'BeginnerMartialArts'], ['Marine Biology', 'Ms. Claire', 'MarineBiology'], ['Kidokinetics Sports Play', 'Coach Dana', 'KidokineticsSportsPlay'], ['Harmony Grove Ceramics', 'Mrs. Ortiz', 'HarmonyGroveCeramics'], ['Wonderful World of Bugs', 'Mr. Hale', 'WonderfulWorldofBugs'], ['Writing Lab', 'Mrs. Kim', 'WritingLab'], ['Second Grade', 'Mrs. Bennett', 'SecondGrade', 2], ['Countries & Cultures', 'Mrs. Nguyen', 'CountriesAndCultures'], ['Chess4Kidz', 'Mr. Lowe', 'Chess4Kidz'], ['Art: Drawing & Painting', 'Ms. Rivera', 'ArtDrawingAndPainting'], ['Study Hall', 'Mr. Grant', 'StudyHall'], ['Science Buddies', 'Mr. Hale', 'ScienceBuddies'], ['Homesteading & Gardening', 'Mrs. Avery', 'HomesteadingAndGardening'], ['Creative Storytelling', 'Mrs. Kim', 'CreativeStorytelling']];
const O = [['Writing Workshop 6–8', 'Mrs. Kim', 'WritingWorkshop68'], ['Pre-Algebra', 'Mr. Grant', 'PreAlgebra'], ['Earth Science', 'Mr. Dunn', 'EarthScience'], ['Literature & Composition', 'Mrs. Kim', 'LiteratureAndComposition'], ['Robotics', 'Ms. Ito', 'Robotics'], ['PE', 'Coach Dana', 'PE'], ['World History', 'Mr. Webb', 'WorldHistory', 2], ['Drama Club', 'Ms. Lane', 'DramaClub']];
const P = { new: ['New since last packet', 'Nov 14 – Dec 15', 4], month: ['December so far', 'Dec 1 – Dec 15', 2], sem: ['Whole fall semester', 'Sep 8 – Dec 15', 14], nov: ['Fall so far', 'Sep 8 – Nov 13', 10], oct: ['Fall so far', 'Sep 8 – Oct 9', 5] };
const CT = { Lucy: { name: 'Ms. Hart', ini: 'H', role: 'Charter teacher, Anytown Charter', email: 'hart@example.com' }, Owen: { name: 'Mr. Lopez', ini: 'L', role: 'Charter teacher, Anytown Charter', email: 'lopez@example.com' } };
const w = P[s.period][2], inc = s.inc;
const list = s.kid === 'Lucy' ? L : O;
const per = { syl: 2, work: w, upd: w, photos: w * 2 };
const [from, to] = SPAN[s.period], within = x => x.date >= from && x.date <= to;
// The sample counts, plus what teachers added on the teacher side: files, updates and photos for this student.
const classes = list.map(([name, teacher, slug, hrs]) => {
const posts = postsOf(this.shared, name).filter(within), files = filesFor(this.shared, name, fullName(s.kid)).filter(within);
const more = { syl: files.filter(f => f.kind === 'Syllabus').length, work: files.filter(f => f.kind !== 'Syllabus').length, upd: posts.filter(isNew).length, photos: posts.reduce((n, p) => n + (p.photos || []).length, 0) };
return { name, teacher, slug, hrs: hrs || 1, posts, files, more, record: recordOf(this.shared, name, fullName(s.kid), from, to), n: Object.keys(per).reduce((n, k) => n + (inc[k] ? per[k] + more[k] : 0), 0) };
});
const sum = k => classes.reduce((n, c) => n + per[k] + c.more[k], 0);
const hours = classes.reduce((n, c) => n + c.record.hours, 0);
const files = classes.reduce((n, c) => n + c.n, 0) + (inc.hours ? 1 : 0);
return { P, CT, w, classes, hours, files, counts: { syl: sum('syl'), work: sum('work'), upd: sum('upd'), photos: sum('photos') }, attached: classes.reduce((n, c) => n + this.attached(c, inc).length, 0) };
}
pageCount(s) { const p = this.pages(s); return p.cover.length + p.classes.flat().length + p.hours.length; }
fileName(s = this.state) { return s.kid + '-Carter-' + { new: 'Nov14-Dec15', month: 'December-2026', sem: 'Fall-2026', nov: 'Sep8-Nov13', oct: 'Sep8-Oct9' }[s.period] + '-charter-packet.' + s.fmt; }
// The teacher's own files that go in a ZIP: uploads, and photos when they are turned on.
attached(c, inc) {
return c.files.filter(f => inc[f.kind === 'Syllabus' ? 'syl' : 'work']).concat(inc.photos ? c.posts.flatMap(p => (p.photos || []).map(x => ({ id: x.id, file: x.name }))) : []);
}
pages(s) {
const d = this.data(s), ct = d.CT[s.kid], per = d.P[s.period];
const grade = s.kid === 'Lucy' ? '2nd grade' : '6th grade';
const inc = s.inc;
const cover = [[26, 'Charter packet', 1], [14, s.kid + ' Carter - ' + grade], [12, 'Cedar Grove Co-op'], [12, per[0] + ': ' + per[1] + ', 2026'], [12, 'Prepared for ' + ct.name + ' (' + ct.role + ')'], [12, ' '], [14, 'Contents', 1]].concat(d.classes.map(c => [11, c.name + ' - ' + c.teacher + ' - ' + c.n + ' items'])).concat(inc.hours ? [[11, 'Attendance and hours log - ' + d.hours + ' class hours']] : []);
const fileLines = (c, syllabus) => c.files.filter(f => (f.kind === 'Syllabus') === syllabus).flatMap(f => wrap(11, shortDay(f.date) + ': ' + f.name + ' (' + f.kind.toLowerCase() + ', ' + f.file + ')'));
const classPage = c => [[20, c.name, 1], [12, 'Teacher: ' + c.teacher + '  -  ' + c.hrs + ' class hour' + (c.hrs > 1 ? 's' : '') + ' per week'], [12, ' ']]
.concat(inc.syl ? [[13, 'Syllabus and curriculum outline', 1], ...wrap(11, CLASS_DATA[c.name].about), [11, 'Course goals, unit list and weekly topics for fall 2026.'], [11, 'Unit 1: Getting started   Unit 2: Core skills   Unit 3: Projects   Unit 4: Review'], ...fileLines(c, true)] : [])
.concat(inc.work ? [[13, 'Assignments and work samples (' + (d.w + c.more.work) + ')', 1], ...fileLines(c, false)].concat(Array.from({ length: Math.min(d.w, 6) }, (_, i) => [11, 'Week ' + (i + 1) + ': assignment and scanned work sample'])) : [])
.concat(inc.upd ? [[13, 'Teacher updates (' + (d.w + c.more.upd) + ')', 1], [11, 'Weekly recaps of what the class covered, as posted by ' + c.teacher + '.'], ...c.posts.flatMap(p => [...wrap(11, shortDay(p.date) + ': ' + p.title, 1), ...p.body.split('\n').flatMap(x => wrap(11, x))])] : [])
.concat(inc.photos ? [[13, 'Class photos (' + (d.w * 2 + c.more.photos) + ')', 1], [11, 'Photos of your student only.']] : []);
const hoursPage = [[20, 'Attendance and hours log', 1], [12, per[1] + ', 2026 - ' + d.w + ' weeks'], [12, ' ']].concat(d.classes.map(c => [11, c.name + ': ' + c.record.attended + ' of ' + c.record.held + ' days, ' + c.record.hours + (c.record.hours === 1 ? ' hour' : ' hours')])).concat([[12, ' '], [13, 'Total: ' + d.hours + ' class hours', 1]]);
return { d, inc, cover: paginate(cover), classes: d.classes.map(c => paginate(classPage(c))), hours: inc.hours ? paginate(hoursPage) : [] };
}
async blob(s, fmt = s.fmt) {
const { d, inc, cover, classes, hours } = this.pages(s);
if (fmt === 'pdf') return new Blob([pdf([...cover, ...classes.flat(), ...hours])], { type: 'application/pdf' });
const folder = s.kid + '-Carter-charter-packet/';
const entries = [[folder + '00 Contents.pdf', pdf(cover)]];
for (const [i, c] of d.classes.entries()) {
const name = folder + String(i + 1).padStart(2, '0') + ' ' + c.name.replace(/[^A-Za-z0-9 ]+/g, ' ').replace(/ +/g, ' ').trim();
entries.push([name + '.pdf', pdf(classes[i])], ...(await originals(this.attached(c, inc))).map(x => [name + ' files/' + x.name, x.data]));
}
if (hours.length) entries.push([folder + 'Attendance and hours.pdf', pdf(hours)]);
return new Blob(zip(entries), { type: 'application/zip' });
}
async download(s = this.state) { saveBlob(await this.blob(s), this.fileName(s)); }
async preview() { window.open(URL.createObjectURL(await this.blob(this.state, 'pdf')), '_blank'); }
build() {
clearInterval(this.timer);
this.setState({ step: 'building', pct: 0 });
this.timer = setInterval(() => {
const pct = Math.min(100, this.state.pct + 7);
if (pct >= 100) { clearInterval(this.timer); const s = this.state; this.setState({ step: 'done', pct: 100 }); this.share(d => ({ packets: [{ kid: s.kid, period: s.period, fmt: s.fmt, email: s.email, inc: s.inc }].concat(d.packets || []) })); }
else this.setState({ pct });
}, 110);
}
renderVals() {
const s = this.state, d = this.data(), ct = d.CT[s.kid], per = d.P[s.period];
const radio = on => ({ on: on ? 'true' : 'false', border: on ? '#5266eb' : '#e3e5eb', bg: on ? '#f5f6fe' : '#ffffff', ring: on ? '6px solid #5266eb' : '2px solid #b8bdc8' });
const box = on => ({ on: on ? 'true' : 'false', boxBg: on ? '#5266eb' : '#ffffff', boxBorder: on ? '1px solid #5266eb' : '2px solid #b8bdc8', tick: on ? 1 : 0 });
const n = d.classes.length;
const PARTS = [['syl', 'Syllabi and curriculum outlines', 'Course plans and unit lists from each teacher', d.counts.syl], ['work', 'Assignments and work samples', 'Everything assigned, plus scans of turned-in work', d.counts.work], ['upd', 'Teacher updates and weekly recaps', 'What each class covered, as teachers posted it', d.counts.upd], ['photos', 'Class photos', 'Off by default, since group photos show other kids', d.counts.photos], ['hours', 'Attendance and hours log', 'Days attended and class hours per class', 1]];
const pct = s.pct, stepText = pct < 35 ? 'Collecting files from ' + n + ' classes' : pct < 70 ? 'Adding the attendance and hours log' : s.fmt === 'pdf' ? 'Putting everything into one PDF' : 'Sorting files into a folder per class';
const made = this.shared.packets || [], all = { syl: true, work: true, upd: true, photos: false, hours: true };
const histBase = [{ title: s.kid + ' · Sep 8 – Nov 13', sub: 'PDF · sent to ' + ct.name + ' on Nov 14', cfg: { kid: s.kid, period: 'nov', fmt: 'pdf', inc: all } }, { title: s.kid + ' · Sep 8 – Oct 9', sub: 'PDF · sent to ' + ct.name + ' on Oct 10', cfg: { kid: s.kid, period: 'oct', fmt: 'pdf', inc: all } }];
const histNew = made.filter(m => m.kid === s.kid).map(m => ({ cfg: m, title: s.kid + ' · ' + d.P[m.period][1], sub: (m.fmt === 'pdf' ? 'PDF' : 'ZIP') + ' · ' + (m.email ? 'sent to ' + ct.name + ' today' : 'made today') }));
return {
kid: s.kid, ct, total: { files: d.files }, hours: d.hours, hoursOn: s.inc.hours, classCount: n,
kidLine: s.kid === 'Lucy' ? 'Lucy · 2nd grade' : 'Owen · 6th grade', periodRange: per[1], periodLabel: per[0] + ', ' + per[1],
showForm: s.step === 'form', building: s.step === 'building', done: s.step === 'done', pct, stepText,
kids: [['Lucy', 'L', '#5266eb'], ['Owen', 'O', '#0b6b52']].map(([k, ini, dot]) => ({ label: k, ini, dot, on: s.kid === k ? 'true' : 'false', bg: s.kid === k ? '#ffffff' : 'transparent', shadow: s.kid === k ? '0 1px 2px rgba(23,26,51,0.1)' : 'none', weight: s.kid === k ? 600 : 500, pick: () => { clearInterval(this.timer); this.setState({ kid: k, step: 'form', pct: 0 }); } })),
periods: ['new', 'month', 'sem'].map(k => ({ label: d.P[k][0], sub: d.P[k][1] + (k === 'new' ? ' · picks up after the Nov 14 packet' : ''), ...radio(s.period === k), pick: () => this.setState({ period: k }) })),
parts: PARTS.map(([k, label, sub, c]) => ({ label, sub, count: s.inc[k] ? c + (c === 1 ? ' file' : ' files') : 'Off', ...box(s.inc[k]), pick: () => this.setState({ inc: { ...s.inc, [k]: !s.inc[k] } }) })),
formats: [['pdf', 'One PDF', 'Easiest to send or print'], ['zip', 'ZIP folder', 'A file per class, originals kept']].map(([k, label, sub]) => ({ label, sub, ...radio(s.fmt === k), pick: () => this.setState({ fmt: k }) })),
emailOn: s.email ? 'true' : 'false', emailBox: s.email ? '#5266eb' : '#ffffff', emailBorder: s.email ? '1px solid #5266eb' : '2px solid #b8bdc8', emailTick: s.email ? 1 : 0,
toggleEmail: () => this.setState({ email: !s.email }),
build: () => this.build(), download: () => this.download(), reset: () => this.setState({ step: 'form', pct: 0 }),
sent: s.email, nothing: d.files === 0, preview: () => this.preview(), fileName: this.fileName(), fileExt: s.fmt.toUpperCase(), fileBg: s.fmt === 'pdf' ? '#d8473b' : '#5b6472',
fileMeta: s.step !== 'done' ? '' : s.fmt === 'pdf' ? this.pageCount(s) + ' pages · one section per class' : (n + 1 + (s.inc.hours ? 1 : 0)) + ' PDFs · one per class' + (d.attached ? ', plus ' + d.attached + (d.attached === 1 ? ' original file' : ' original files') : ''),
rows: d.classes.map(c => ({ name: c.name, teacher: c.teacher, n: c.n, href: c.slug === 'MarineBiology' ? 'ClassPage.dc.html' : 'Class-' + c.slug + '.dc.html' })),
history: histNew.concat(histBase).map(h => ({ ...h, download: () => this.download(h.cfg) }))
};
}
}

export default class CharterPacket extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { kids, showForm, periods, parts, formats, emailOn, toggleEmail, emailBox, emailBorder, emailTick, ct, build, kid, total, building, stepText, pct, done, periodLabel, classCount, fileBg, fileExt, fileName, fileMeta, sent, download, reset, history, kidLine, periodRange, rows, hoursOn, hours, nothing, preview } = vals;
    return (
      <div className="b-CharterPacket" style={{ display: 'contents' }}>
      <div style={{ minHeight: "100vh", background: "#f3f4f7" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "stretch", minHeight: "inherit" }}>
          <Sidebar active={"resources"} />{" "}
          <div style={{ flex: "999 1 640px", minWidth: "0" }}>
            <TopBar />{" "}
            <main style={{ maxWidth: "1040px", margin: "0 auto", padding: "40px 40px 64px" }}>
              <DcLink href={"/resources"} style={{ fontSize: "14px", fontWeight: "500", textDecoration: "none" }}><Icon d={ICONS.left} size={16} className="ic-back" />{"Resources"}</DcLink>{" "}
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "20px", marginTop: "16px" }}>
                <div style={{ maxWidth: "600px" }}>
                  <h1 style={{ fontSize: "28px", fontWeight: "500", letterSpacing: "-0.015em" }}>{"Charter packet"}</h1>
                  <p className="muted" style={{ marginTop: "8px", fontSize: "16px", lineHeight: "1.5" }}>{"Everything your student's teachers posted, bundled into one download you can hand to your charter teacher."}</p></div>{" "}
                <div role="group" aria-label="Student" style={{ display: "flex", padding: "3px", borderRadius: "999px", background: "#e6e8ee" }}>
                  {L(kids).map((v, $index) => (
                    <React.Fragment key={$index}>
                      <button onClick={v?.pick} aria-pressed={A(v?.on)} style={{ display: "inline-flex", alignItems: "center", gap: "8px", minHeight: "38px", padding: "0 14px 0 6px", border: "none", borderRadius: "999px", background: `${T(v?.bg)}`, boxShadow: `${T(v?.shadow)}`, font: `${T(v?.weight)} 13px Inter, sans-serif`, color: "#171a33", cursor: "pointer" }}>
                        <span aria-hidden="true" style={{ width: "26px", height: "26px", borderRadius: "50%", background: `${T(v?.dot)}`, color: "#ffffff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: "700" }}>{T(v?.ini)}</span>{T(v?.label)}</button></React.Fragment>
                  ))}</div></div>{" "}
              <div className="stack" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(280px, 360px)", gap: "24px", marginTop: "32px", alignItems: "start" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
                  {showForm ? (<>
                    <section className="card">
                      <p className="step">
                        <span className="num">{"1"}</span>{"Time period"}</p>{" "}
                      <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "16px" }}>
                        {L(periods).map((o, $index) => (
                          <React.Fragment key={$index}>
                            <button role="radio" aria-checked={A(o?.on)} onClick={o?.pick} className="opt" style={{ border: `1px solid ${T(o?.border)}`, background: `${T(o?.bg)}` }}>
                              <span className="dot" style={{ border: `${T(o?.ring)}` }}></span>
                              <span style={{ flex: "1" }}>
                                <span style={{ display: "block", fontSize: "15px", fontWeight: "600" }}>{T(o?.label)}</span>
                                <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{T(o?.sub)}</span></span></button></React.Fragment>
                        ))}</div></section>{" "}
                    <section className="card">
                      <p className="step">
                        <span className="num">{"2"}</span>{"What to include"}</p>{" "}
                      <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "16px" }}>
                        {L(parts).map((o, $index) => (
                          <React.Fragment key={$index}>
                            <button role="checkbox" aria-checked={A(o?.on)} onClick={o?.pick} className="opt" style={{ border: "1px solid #e3e5eb", background: "#ffffff" }}>
                              <span className="box" style={{ background: `${T(o?.boxBg)}`, border: `${T(o?.boxBorder)}` }}>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ opacity: `${T(o?.tick)}` }}>
                                  <path d="m5 12 5 5 9-10" /></svg></span>
                              <span style={{ flex: "1" }}>
                                <span style={{ display: "block", fontSize: "15px", fontWeight: "600" }}>{T(o?.label)}</span>
                                <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{T(o?.sub)}</span></span>
                              <span className="muted" style={{ fontSize: "13px" }}>{T(o?.count)}</span></button></React.Fragment>
                        ))}</div></section>{" "}
                    <section className="card">
                      <p className="step">
                        <span className="num">{"3"}</span>{"Format and delivery"}</p>{" "}
                      <div role="radiogroup" aria-label="Format" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginTop: "16px" }}>
                        {L(formats).map((o, $index) => (
                          <React.Fragment key={$index}>
                            <button role="radio" aria-checked={A(o?.on)} onClick={o?.pick} className="opt" style={{ border: `1px solid ${T(o?.border)}`, background: `${T(o?.bg)}` }}>
                              <span className="dot" style={{ border: `${T(o?.ring)}` }}></span>
                              <span style={{ flex: "1" }}>
                                <span style={{ display: "block", fontSize: "15px", fontWeight: "600" }}>{T(o?.label)}</span>
                                <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{T(o?.sub)}</span></span></button></React.Fragment>
                        ))}</div>{" "}
                      <button role="checkbox" aria-checked={A(emailOn)} onClick={toggleEmail} className="opt" style={{ marginTop: "16px", border: "1px solid #e3e5eb", background: "#f7f8fa" }}>
                        <span className="box" style={{ background: `${T(emailBox)}`, border: `${T(emailBorder)}` }}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ opacity: `${T(emailTick)}` }}>
                            <path d="m5 12 5 5 9-10" /></svg></span>
                        <span aria-hidden="true" style={{ width: "36px", height: "36px", flex: "none", borderRadius: "50%", background: "#fdeee4", color: "#a4501c", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: "600" }}>{T(ct?.ini)}</span>
                        <span style={{ flex: "1" }}>
                          <span style={{ display: "block", fontSize: "15px", fontWeight: "600" }}>{"Also email it to "}{T(ct?.name)}</span>
                          <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{T(ct?.role)}{" · "}{T(ct?.email)}</span></span></button>{" "}
                      <p className="muted" style={{ marginTop: "8px", fontSize: "13px" }}>{"Charter teachers are saved on each student in "}
                        <DcLink href={"/account"}>{"Account"}</DcLink>{"."}</p>{" "}
                      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px", marginTop: "24px" }}>
                        <button onClick={build} disabled={nothing} className="btn btn-primary" style={{ minHeight: "48px", padding: "0 28px", fontSize: "15px" }}>{"Build "}{T(kid)}{"'s packet"}</button>{" "}
                        <span className="muted" style={{ fontSize: "14px" }}>{T(total?.files)}{nothing ? " files · pick at least one thing to include" : " files"}</span></div></section></>) : null}{" "}
                  {building ? (<>
                    <section className="card" aria-live="polite" style={{ padding: "40px 32px" }}>
                      <p style={{ fontSize: "20px", fontWeight: "600" }}>{"Building "}{T(kid)}{"'s packet…"}</p>{" "}
                      <p className="muted" style={{ marginTop: "8px", fontSize: "15px" }}>{T(stepText)}</p>{" "}
                      <div style={{ height: "10px", marginTop: "24px", borderRadius: "999px", background: "#eef0f3", overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${T(pct)}%`, borderRadius: "999px", background: "#5266eb", transition: "width 0.15s linear" }}></div></div>{" "}
                      <p className="muted" style={{ marginTop: "10px", fontSize: "13px" }}>{T(pct)}{"%"}</p></section></>) : null}{" "}
                  {done ? (<>
                    <section className="card" aria-live="polite" style={{ padding: "36px 32px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                        <span aria-hidden="true" style={{ width: "44px", height: "44px", flex: "none", borderRadius: "50%", background: "#e3f5ec", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f8a6a" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                            <path d="m5 12 5 5 9-10" /></svg></span>{" "}
                        <div>
                          <p style={{ fontSize: "20px", fontWeight: "600" }}>{T(kid)}{"'s packet is ready"}</p>
                          <p className="muted" style={{ marginTop: "4px", fontSize: "14px" }}>{T(periodLabel)}{" · "}{T(total?.files)}{" files from "}{T(classCount)}{" classes"}</p></div></div>{" "}
                      <div style={{ display: "flex", alignItems: "center", gap: "14px", marginTop: "24px", padding: "16px 18px", borderRadius: "12px", border: "1px solid #e3e5eb" }}>
                        <span aria-hidden="true" style={{ width: "40px", height: "48px", flex: "none", borderRadius: "6px", background: `${T(fileBg)}`, color: "#ffffff", display: "inline-flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: "6px", boxSizing: "border-box", fontSize: "10px", fontWeight: "700" }}>{T(fileExt)}</span>{" "}
                        <span style={{ flex: "1", minWidth: "0" }}>
                          <span style={{ display: "block", fontSize: "15px", fontWeight: "600", overflowWrap: "anywhere" }}>{T(fileName)}</span>
                          <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{T(fileMeta)}</span></span></div>{" "}
                      {sent ? (<>
                        <p style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "16px", fontSize: "14px", color: "#0b6b52" }}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0b6b52" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M4 6h16v12H4z" />
                            <path d="m4 7 8 6 8-6" /></svg>{"Emailed to "}{T(ct?.name)}{" at "}{T(ct?.email)}</p></>) : null}{" "}
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", marginTop: "24px" }}>
                        <button onClick={download} className="btn btn-primary" style={{ minHeight: "48px", padding: "0 24px", fontSize: "15px" }}>
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M12 4v11m-5-5 5 5 5-5M5 20h14" /></svg>{"Download "}{T(fileExt)}</button>{" "}
                        <button onClick={preview} className="btn" style={{ minHeight: "48px" }}>{"Preview"}</button>{" "}
                        <button onClick={reset} className="btn" style={{ minHeight: "48px", borderColor: "transparent", color: "#4555d9" }}>{"Make another"}</button></div>{" "}
                      <p className="muted" style={{ marginTop: "20px", fontSize: "13px", lineHeight: "1.5" }}>{"Saved to past packets below. Next time, \"New since last packet\" picks up where this one ends."}</p></section></>) : null}{" "}
                  <section className="card">
                    <h2 style={{ fontSize: "18px" }}>{"Past packets"}</h2>{" "}
                    {L(history).map((h, $index) => (
                      <React.Fragment key={$index}>
                        <div style={{ display: "flex", alignItems: "center", gap: "14px", minHeight: "60px", borderTop: "1px solid #eef0f3" }}>
                          <span style={{ flex: "1" }}>
                            <span style={{ display: "block", fontSize: "15px", fontWeight: "500" }}>{T(h?.title)}</span>
                            <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{T(h?.sub)}</span></span>{" "}
                          <button onClick={h?.download} className="btn" style={{ minHeight: "36px", padding: "0 14px", fontSize: "13px" }}>{"Download"}</button></div></React.Fragment>
                    ))}</section></div>{" "}
                <aside className="card" aria-label="What's inside" style={{ position: "sticky", top: "88px", padding: "24px" }}>
                  <h2 style={{ fontSize: "18px" }}>{"What's inside"}</h2>{" "}
                  <p style={{ marginTop: "8px", fontSize: "32px", fontWeight: "500", letterSpacing: "-0.01em" }}>{T(total?.files)}{" "}
                    <span style={{ fontSize: "16px", fontWeight: "500", color: "#4d5564" }}>{"files"}</span></p>{" "}
                  <p className="muted" style={{ marginTop: "2px", fontSize: "13px" }}>{T(kidLine)}{" · "}{T(periodRange)}</p>{" "}
                  <div style={{ marginTop: "16px" }}>
                    {L(rows).map((r, $index) => (
                      <React.Fragment key={$index}>
                        <DcLink href={R(r?.href)} style={{ display: "flex", alignItems: "center", gap: "12px", minHeight: "48px", borderTop: "1px solid #eef0f3", color: "#171a33", textDecoration: "none" }}>
                          <span style={{ flex: "1", minWidth: "0" }}>
                            <span style={{ display: "block", fontSize: "14px", fontWeight: "500" }}>{T(r?.name)}</span>
                            <span className="muted" style={{ display: "block", fontSize: "12px" }}>{T(r?.teacher)}</span></span>
                          <span className="muted" style={{ fontSize: "13px" }}>{T(r?.n)}</span></DcLink></React.Fragment>
                    ))}{" "}
                    {hoursOn ? (<>
                      <div style={{ display: "flex", alignItems: "center", gap: "12px", minHeight: "48px", borderTop: "1px solid #eef0f3" }}>
                        <span style={{ flex: "1" }}>
                          <span style={{ display: "block", fontSize: "14px", fontWeight: "500" }}>{"Attendance and hours log"}</span>
                          <span className="muted" style={{ display: "block", fontSize: "12px" }}>{T(hours)}{" class hours"}</span></span>
                        <span className="muted" style={{ fontSize: "13px" }}>{"1"}</span></div></>) : null}</div></aside></div></main></div></div></div>
      </div>
    );
  }
}
