'use client';
// Checkout. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import { coop } from '@/lib/data';
import { TODAY, shortDay } from '@/lib/co-op-dates';
import DcLink from '@/components/DcLink';
import { SavedCheck } from '@/components/Saved';
import { allocate, bill, coversOf, feeText, money, receiptNo } from '@/lib/family-bill';
import { newId } from '@/lib/shared';
import { paidBySchool, pickedClasses, readyToPay, regBill, regIsOpen, regOf } from '@/lib/spring-catalog';
import { heldBack } from '@/lib/approval';
import { kidsOf } from '@/lib/timetable';
import { listNames } from '@/lib/who';
import withQuery from '@/components/WithQuery';
import Sidebar from '@/components/shell/Sidebar';
import TopBar from './TopBar';
import { Icon, ICONS } from '@/components/ui';

// The check every real card number passes (Luhn), so a slip of one digit is caught.
const passes = (digits) => [...digits].reverse().reduce((sum, x, i) => { const n = i % 2 ? +x * 2 : +x; return sum + (n > 9 ? n - 9 : n); }, 0) % 10 === 0;
// Spaces and the slash are put in as the card is typed. Phone keypads have no slash.
const TIDY = {
num: (v) => v.replace(/\D/g, '').slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 '),
exp: (v) => { const d = v.replace(/^(\d)\s*\//, '0$1/').replace(/\D/g, '').slice(0, 4); return d.length > 2 ? d.slice(0, 2) + ' / ' + d.slice(2) : d; },
cvc: (v) => v.replace(/\D/g, '').slice(0, 4),
zip: (v) => v.replace(/\D/g, '').slice(0, 5),
};

class Component extends DCLogic {
constructor(p) { super(p); this.state = { amt: p.query.amount === 'part' ? 'part' : 'full', other: '', method: 0, card: { num: '', exp: '', cvc: '', zip: '' }, bad: {}, paid: null }; }
form = React.createRef();
/** The card form is only checked, never saved. */
// What's wrong with each field of a new card, all at once.
cardErrors() {
const c = this.state.card, digits = c.num.replace(/\D/g, ''), m = /^(\d{2})\s*\/?\s*(\d{2})$/.exec(c.exp.trim()), bad = {};
if (digits.length < 13 || digits.length > 19) bad.num = 'Enter the full card number.';
else if (!passes(digits)) bad.num = 'Check the card number. One of the digits looks wrong.';
if (!m || +m[1] < 1 || +m[1] > 12) bad.exp = 'Enter the month and year, like 08 / 28.';
else if (+m[2] * 12 + +m[1] < 26 * 12 + 12) bad.exp = 'This card has expired.';
if (!/^\d{3,4}$/.test(c.cvc.trim())) bad.cvc = 'Enter 3 or 4 digits.';
if (!/^\d{5}$/.test(c.zip.trim())) bad.zip = 'Enter 5 digits.';
return bad;
}
renderVals() {
const s = this.state, forReg = this.props.query.for === 'registration';
const reg = regOf(this.shared), b = bill(this.shared), rb = regBill(this.shared), booked = pickedClasses(this.shared);
// Someone who opens this address before finishing the steps goes back to Registration, and pays nothing yet.
const canReg = forReg && !reg.done && !heldBack(this.shared) && regIsOpen(this.shared), unfinished = canReg && !readyToPay(this.shared);
const due = forReg ? (canReg && !unfinished ? rb.total : 0) : b.due;
const minus = /-/.test(s.other), typed = minus ? 0 : Math.round((parseFloat(String(s.other).replace(/[^0-9.]/g, '')) || 0) * 100) / 100, otherN = typed > due ? 0 : typed;
const amounts = forReg ? [['full', 'Registration total', 'Classes, membership and volunteer hours', due]] : [['full', 'Full balance', 'Everything due today', due]]
.concat(b.fees > 0 && b.fees < due ? [['fees', 'Make-up fees only', 'For ' + b.feeCount + (b.feeCount === 1 ? ' volunteer shift' : ' volunteer shifts'), b.fees]] : [], [['part', 'Other amount', 'Pay part now, the rest later', otherN || null]]);
// A new family has no saved card or bank account yet, so the demo offers a sample card.
const M = this.shared.isNew ? [['Sample card ending 4242', 'For trying the demo'], ['New card', 'Debit or credit']] : [[coop.family.card.label, coop.family.card.note], ['New card', 'Debit or credit'], ['Bank account', coop.family.bank.note]];
const sel = (on) => ({ on: on ? 'true' : 'false', border: on ? '1px solid #5266eb' : '1px solid #e3e5eb', bg: on ? '#f5f6fe' : '#ffffff', dot: on ? '6px solid #5266eb' : '2px solid #c4c9d4' });
const chosen = amounts.find(x => x[0] === s.amt) || amounts[0], pay = chosen[3] || 0;
let split, items, covers;
if (forReg) {
const classes = booked.filter(c => !paidBySchool(this.shared, c));
const fees = [['Family membership', rb.membership]].concat(rb.track ? [['Shift buy-out', rb.track]] : []);
split = classes.map(c => ({ ini: c.teacher.split(' ').pop()[0], who: c.teacher, what: c.kid + ' · ' + c.name, n: c.price })).concat({ ini: 'CG', who: 'Cedar Grove Co-op', what: fees.map(x => x[0]).join(' and '), n: rb.extras });
items = classes.map(c => [c.kid + ' · ' + c.name, c.price]).concat(fees);
} else {
const parts = allocate(b, pay); covers = coversOf(parts);
const own = parts.filter(x => x.group !== 'classes'), fees = own.filter(x => x.group === 'fees').length;
split = parts.filter(x => x.group === 'classes').map(x => ({ ini: x.ini, who: x.who, what: x.label, n: x.n }));
if (own.length) split.push({ ini: 'CG', who: 'Cedar Grove Co-op', what: (fees ? [feeText(fees)] : []).concat(own.filter(x => x.group === 'extras').map(x => x.label)).join(', '), n: own.reduce((t, x) => t + x.n, 0) });
items = b.items.map(x => [x.label, x.left]);
}
const teachers = new Set(split.filter(x => x.ini !== 'CG').map(x => x.who)).size, co = split.some(x => x.ini === 'CG');
const goesTo = [teachers ? teachers + (teachers === 1 ? ' teacher' : ' teachers') : '', co ? 'Cedar Grove' : ''].filter(Boolean).join(' and ');
const inClass = kidsOf(this.shared).map(k => k.name).filter(n => booked.some(c => c.kid === n));
const bySchool = forReg ? booked.filter(c => paidBySchool(this.shared, c)) : [];
return {
schoolNote: bySchool.length ? [...new Set(bySchool.map(c => paidBySchool(this.shared, c)))].join(' and ') + ' will be billed ' + money(rb.toCharter) + ' for ' + listNames([...new Set(bySchool.map(c => c.kid + '’s ' + c.name))]) + '.' : '',
registered: inClass.join(' and ') + (inClass.length === 1 ? ' is' : ' are') + ' registered for spring 2027.', forReg, back: forReg ? '/registration' : '/payments', backLabel: forReg ? 'Registration' : 'Payments',
paying: !s.paid && due > 0, nothing: !s.paid && due === 0, unfinished, paid: s.paid,
amounts: amounts.map(([k, label, note, n]) => ({ label, note, amt: n == null ? '' : money(n), ...sel(k === chosen[0]), pick: () => this.setState({ amt: k }) })),
methods: M.map(([label, note], i) => ({ label, note, ...sel(i === s.method), pick: () => this.setState({ method: i, bad: {} }) })),
isOther: chosen[0] === 'part', isNewCard: s.method === 1,
otherNote: minus ? 'Enter an amount above $0.' : typed > due ? 'You owe ' + money(due) + ', so that’s the most you can pay.' : 'Anything up to ' + money(due) + '.', otherBad: minus || typed > due, other: s.other, setOther: (e) => this.setState({ other: e.target.value }),
card: s.card, // Someone fixing a digit in the middle is left alone until they're back at the end.
setCard: (k) => (e) => this.setState({ card: { ...s.card, [k]: e.target.selectionStart === e.target.value.length ? TIDY[k](e.target.value) : e.target.value }, bad: { ...s.bad, [k]: '' } }), bad: s.bad,
split: split.map(x => ({ ...x, amt: money(x.n) })), items: items.map(([label, n]) => ({ label, amt: money(n) })), total: money(due),
payAmt: money(pay), payLabel: pay ? 'Pay ' + money(pay) : 'Enter an amount to pay', cantPay: pay <= 0,
pay: () => {
const bad = s.method === 1 ? this.cardErrors() : {}, [wrong] = Object.keys(bad);
if (wrong) { this.setState({ bad }); this.form.current?.querySelector('[name="' + wrong + '"]')?.focus(); return; }
const digits = s.card.num.replace(/\D/g, '');
const method = s.method === 1 ? 'the card ending ' + digits.slice(-4) : s.method === 2 ? coop.family.bank.label : this.shared.isNew ? 'the sample card' : M[0][0];
this.setState({ paid: { amt: money(pay), method, goesTo, remaining: money(due - pay), receipt: receiptNo(this.shared, (this.shared.payments || []).length) } });
this.share(d => ({ payments: (d.payments || []).concat({ id: newId('payment'), amt: pay, label: forReg ? 'Spring registration' : 'Payment', reg: forReg, covers }), ...(forReg ? { reg: { ...reg, done: true, booked } } : {}) }));
window.scrollTo(0, 0);
requestAnimationFrame(() => document.querySelector('main h1')?.focus());
}
};
}
}

class Checkout extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { registered, paying, amounts, isOther, other, setOther, methods, isNewCard, split, payAmt, pay, payLabel, paid, forReg, back, backLabel, nothing, unfinished, card, setCard, items, total, cantPay, schoolNote, otherNote, otherBad, bad } = vals;
    return (
      <div className="b-Checkout" style={{ display: 'contents' }}>
      <div style={{ minHeight: "100vh", background: "#f3f4f7" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "stretch", minHeight: "inherit" }}>
          <Sidebar active={"payments"} />{" "}
          <div style={{ flex: "999 1 640px", minWidth: "0" }}>
            <TopBar />{" "}
            <main style={{ maxWidth: "1040px", margin: "0 auto", padding: "40px 40px 64px" }}>
              {paying ? (<>
                <DcLink href={back} className="link"><Icon d={ICONS.left} size={16} className="ic-back" />{backLabel}</DcLink>{" "}
                <h1 style={{ marginTop: "12px", fontSize: "28px", fontWeight: "500", letterSpacing: "-0.015em" }}>{"Make a payment"}</h1>{" "}
                <div style={{ display: "flex", flexWrap: "wrap", gap: "24px", alignItems: "flex-start", marginTop: "28px" }}>
                  <div className="pay-main" style={{ flex: "2 1 480px", minWidth: "0", display: "flex", flexDirection: "column", gap: "24px" }}>
                    <section className="card">
                      <h2 style={{ fontSize: "18px" }}>{"How much?"}</h2>{" "}
                      <div role="radiogroup" aria-label="How much" style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "16px" }}>
                        {L(amounts).map((a, $index) => (
                          <React.Fragment key={$index}>
                            <button className="opt" onClick={a?.pick} role="radio" tabIndex={B(a?.on) ? 0 : -1} aria-checked={A(a?.on)} style={{ border: `${T(a?.border)}`, background: `${T(a?.bg)}` }}>
                              <span style={{ width: "18px", height: "18px", flex: "none", borderRadius: "50%", border: `${T(a?.dot)}`, boxSizing: "border-box" }}></span>
                              <span style={{ flex: "1" }}>
                                <span style={{ display: "block", fontWeight: "600" }}>{T(a?.label)}</span>
                                <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{T(a?.note)}</span></span>
                              <span style={{ fontWeight: "600" }}>{T(a?.amt)}</span></button></React.Fragment>
                        ))}</div>{" "}
                      {isOther ? (<>
                        <label className="field" style={{ marginTop: "16px", maxWidth: "240px" }}>{"Amount"}
                          <input className="input" value={T(other)} onChange={setOther} inputMode="decimal" placeholder="0.00" aria-invalid={otherBad || undefined} aria-describedby="other-note" /></label><p id="other-note" role="status" style={{ marginTop: "8px", fontSize: "14px", color: otherBad ? "#b3261e" : "#4d5564" }}>{otherNote}</p></>) : null}</section>{" "}
                    <section className="card">
                      <h2 style={{ fontSize: "18px" }}>{"Pay with"}</h2>{" "}
                      <div role="radiogroup" aria-label="Pay with" style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "16px" }}>
                        {L(methods).map((m, $index) => (
                          <React.Fragment key={$index}>
                            <button className="opt" onClick={m?.pick} role="radio" tabIndex={B(m?.on) ? 0 : -1} aria-checked={A(m?.on)} style={{ border: `${T(m?.border)}`, background: `${T(m?.bg)}` }}>
                              <span style={{ width: "18px", height: "18px", flex: "none", borderRadius: "50%", border: `${T(m?.dot)}`, boxSizing: "border-box" }}></span>
                              <span style={{ flex: "1" }}>
                                <span style={{ display: "block", fontWeight: "600" }}>{T(m?.label)}</span>
                                <span className="muted" style={{ display: "block", marginTop: "2px", fontSize: "13px" }}>{T(m?.note)}</span></span></button></React.Fragment>
                        ))}</div>{" "}
                      {isNewCard ? (<>
                        <p className="muted" style={{ marginTop: "16px", fontSize: "14px" }}>{"This is a demo, so please don't use a real card. Try 4242 4242 4242 4242."}</p>
                        <div ref={this.form} style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "12px", marginTop: "12px" }}>
                          <label className="field" style={{ gridColumn: "span 3" }}>{"Card number"}
                            <input className="input" placeholder="1234 1234 1234 1234" name="num" aria-invalid={!!bad.num || undefined} aria-describedby={bad.num ? "num-error" : undefined} value={card.num} onChange={setCard("num")} inputMode="numeric" autoComplete="off" />{bad.num ? <span id="num-error" className="field-error">{bad.num}</span> : null}</label>{" "}
                          <label className="field">{"Expires"}
                            <input className="input" placeholder="MM / YY" name="exp" aria-invalid={!!bad.exp || undefined} aria-describedby={bad.exp ? "exp-error" : undefined} value={card.exp} onChange={setCard("exp")} inputMode="numeric" autoComplete="off" />{bad.exp ? <span id="exp-error" className="field-error">{bad.exp}</span> : null}</label>{" "}
                          <label className="field">{"CVC"}
                            <input className="input" placeholder="123" name="cvc" aria-invalid={!!bad.cvc || undefined} aria-describedby={bad.cvc ? "cvc-error" : undefined} value={card.cvc} onChange={setCard("cvc")} inputMode="numeric" autoComplete="off" />{bad.cvc ? <span id="cvc-error" className="field-error">{bad.cvc}</span> : null}</label>{" "}
                          <label className="field">{"ZIP"}
                            <input className="input" placeholder="92078" name="zip" aria-invalid={!!bad.zip || undefined} aria-describedby={bad.zip ? "zip-error" : undefined} value={card.zip} onChange={setCard("zip")} inputMode="numeric" autoComplete="off" />{bad.zip ? <span id="zip-error" className="field-error">{bad.zip}</span> : null}</label></div></>) : null}{" "}
                      <label style={{ display: "flex", alignItems: "center", gap: "12px", minHeight: "48px", marginTop: "12px", fontSize: "15px" }}>
                        <SavedCheck id="autopay" style={{ width: "20px", height: "20px", accentColor: "#5266eb" }} />{"Use autopay for class fees each month"}</label></section>{" "}
                    <section className="card pay-split">
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "12px", flexWrap: "wrap" }}>
                        <h2 style={{ fontSize: "18px" }}>{"Where your payment goes"}</h2>
                        <span style={{ fontSize: "13px", fontWeight: "600", color: "#1d6b3a" }}>{"One payment, split for you"}</span></div>{" "}
                      <p className="muted" style={{ marginTop: "6px", fontSize: "14px", lineHeight: "1.5" }}>{"Each teacher is paid directly into their own account. No more Zelle, Venmo or checks to each one."}</p>{" "}
                      <div style={{ marginTop: "12px" }}>
                        {L(split).map((p, $index) => (
                          <React.Fragment key={$index}>
                            <div className="line" style={{ alignItems: "center" }}>
                              <span style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                                <span style={{ width: "32px", height: "32px", flex: "none", borderRadius: "50%", background: "#e4e7fc", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", fontWeight: "600", color: "#3a47b8" }}>{T(p?.ini)}</span>
                                <span>
                                  <span style={{ display: "block", fontWeight: "500" }}>{T(p?.who)}</span>
                                  <span className="muted" style={{ display: "block", fontSize: "13px" }}>{T(p?.what)}</span></span></span>
                              <span style={{ fontWeight: "600" }}>{T(p?.amt)}</span></div></React.Fragment>
                        ))}</div></section></div>{" "}
                  <aside className="card pay-sum" style={{ flex: "1 1 300px", minWidth: "0" }}>
                    <h2 style={{ fontSize: "18px" }}>{"Summary"}</h2>{" "}
                    <details className="explain" style={{ marginTop: "8px" }}>
                      <summary style={{ display: "inline-flex", alignItems: "center", gap: "6px", minHeight: "44px", cursor: "pointer", fontSize: "14px", fontWeight: "500", color: "#3a47b8" }}>{"What it's for · " + items.length + (items.length === 1 ? " item" : " items")}<Icon d={ICONS.down} size={16} strokeWidth={2} /></summary>
                    {L(items).map((x, i) => (
                      <div className="line" key={i}>
                        <span>{x.label}</span>
                        <span>{x.amt}</span></div>
                    ))}{" "}</details>{" "}
                    <div className="line">
                      <span>{"Total due"}</span>
                      <span>{total}</span></div>{" "}
                    <div className="line" style={{ fontSize: "17px", fontWeight: "600" }}>
                      <span>{"Paying today"}</span>
                      <span>{T(payAmt)}</span></div>{" "}
                    {schoolNote ? <p style={{ marginTop: "8px", padding: "12px 14px", borderRadius: "12px", background: "#f5f6fe", fontSize: "14px", lineHeight: "1.5" }}>{schoolNote}</p> : null}
                    <div className="phone-bar" style={{ marginTop: "16px" }}><button className="btn btn-primary" onClick={pay} disabled={cantPay} style={{ width: "100%", minHeight: "52px", fontSize: "16px" }}>{T(payLabel)}</button></div>{" "}
                    <p className="muted" style={{ marginTop: "12px", fontSize: "13px", lineHeight: "1.5" }}>{"You'll get an emailed receipt."}</p></aside></div></>) : null}{" "}
              {nothing ? (<>
                <section className="card" style={{ maxWidth: "560px", margin: "40px auto 0", padding: "48px 40px", textAlign: "center" }}>
                  <h1 style={{ fontSize: "26px", fontWeight: "500" }}>{unfinished ? "Finish registering first" : "Nothing to pay"}</h1>{" "}
                  <p className="muted" style={{ marginTop: "8px", fontSize: "16px" }}>{unfinished ? "Confirm the handbook and emergency contacts, and pick at least one class. Then you can pay." : heldBack(this.shared) && forReg ? "You can register once the office approves your family." : forReg && !regOf(this.shared).done ? "Spring registration is closed right now." : forReg ? "Spring registration is already paid." : "Your balance is $0.00."}</p>{" "}
                  <DcLink href={unfinished ? "/registration" : "/payments"} className="btn btn-primary" style={{ marginTop: "28px" }}>{unfinished ? "Go to Registration" : "View payments"}</DcLink></section></>) : null}{" "}
              {paid ? (<>
                <section className="card" style={{ maxWidth: "560px", margin: "40px auto 0", padding: "48px 40px", textAlign: "center" }}>
                  <span style={{ width: "56px", height: "56px", margin: "0 auto", borderRadius: "50%", background: "#e7f6ec", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#1d6b3a" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m5 12 5 5 9-10" /></svg></span>{" "}
                  <h1 tabIndex={-1} style={{ outline: "none", marginTop: "20px", fontSize: "26px", fontWeight: "500" }}>{"Payment received"}</h1>{" "}
                  <p className="muted" style={{ marginTop: "8px", fontSize: "16px" }}>{paid.amt}{" paid with "}{paid.method}{" on " + shortDay(TODAY) + " and sent to "}{paid.goesTo}{". Receipt #"}{paid.receipt}{" is in your email."}</p>{" "}
                  <p style={{ marginTop: "4px", fontSize: "15px" }}>{forReg ? registered : "Remaining balance: " + paid.remaining}</p>{" "}
                  <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "8px", marginTop: "28px" }}>
                    <DcLink href={"/"} className="btn btn-primary">{"Back to Home"}</DcLink>
                    <DcLink href={forReg ? "/schedule?term=spring" : "/payments"} className="btn">{forReg ? "See spring schedule" : "View payments"}</DcLink></div></section></>) : null}</main></div></div></div>
      </div>
    );
  }
}

export default withQuery(Checkout);
