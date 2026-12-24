'use client';
// Says what's wrong with a form in our own words, under each field, instead of the browser's pop-up bubbles.
// It works for every <form> with required fields. A field can say what it needs with data-need="Enter your first name."
import { useEffect } from 'react';

type Box = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

function problem(el: Box) {
  const v = el.validity, type = el.type;
  if (el.dataset.need && (v.valueMissing || v.patternMismatch)) return el.dataset.need;
  if (v.valueMissing) return el instanceof HTMLSelectElement ? 'Choose one.' : type === 'date' ? 'Pick a date.' : 'Fill this in.';
  if (v.typeMismatch && type === 'email') return 'Enter a full email address, like name@example.com.';
  if (type === 'date') return 'Pick a date in this school year.';
  if (v.rangeUnderflow) return 'Enter ' + (el as HTMLInputElement).min + ' or more.';
  if (v.rangeOverflow) return 'Enter ' + (el as HTMLInputElement).max + ' or less.';
  return 'Check this one.';
}
// Only the notes made here. A screen's own notes belong to React, and taking those out breaks the page.
const noteOf = (el: Box) => el.closest('label')?.querySelector<HTMLElement>(':scope > .field-error[id^="field-error-"]');

function show(el: Box) {
  const label = el.closest('label');
  if (!label) return;
  let note = noteOf(el);
  if (!note) {
    note = document.createElement('span');
    note.className = 'field-error';
    note.id = 'field-error-' + Math.random().toString(36).slice(2);
    label.append(note);
  }
  note.textContent = problem(el);
  el.setAttribute('aria-invalid', 'true');
  el.setAttribute('aria-describedby', note.id);
}
function clear(el: Box) {
  const note = noteOf(el);
  if (!note) return;
  note.remove();
  el.removeAttribute('aria-invalid');
  el.removeAttribute('aria-describedby');
}

let first: Box | null = null;
function onInvalid(e: Event) {
  const el = e.target as Box;
  if (!el.closest('label')) return; // leave the browser's own message where ours has no place to go
  e.preventDefault();
  show(el);
  // The browser reports every field in turn. Go to the first one.
  if (!first) { first = el; setTimeout(() => { first?.focus(); first = null; }); }
}
const onInput = (e: Event) => { const el = e.target as Box; if (el.validity?.valid) clear(el); else if (noteOf(el)) noteOf(el)!.textContent = problem(el); };
/** An email or phone number that's only half typed is pointed out on leaving the field. */
const onLeave = (e: Event) => { const el = e.target as Box; if (el.form && el.value && !el.validity.valid && (el.type === 'email' || el.type === 'tel')) show(el); };
/** Buttons can fill a form in too. */
const onClick = () => requestAnimationFrame(() => document.querySelectorAll<Box>('[aria-describedby^="field-error-"]').forEach((el) => { if (el.validity.valid) clear(el); }));

export default function FormErrors() {
  useEffect(() => {
    const on: [string, (e: Event) => void][] = [['invalid', onInvalid], ['input', onInput], ['focusout', onLeave], ['click', onClick]];
    on.forEach(([name, f]) => document.addEventListener(name, f, true));
    return () => on.forEach(([name, f]) => document.removeEventListener(name, f, true));
  }, []);
  return null;
}
