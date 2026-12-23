// Makes real PDF, ZIP and calendar files in the browser, with no server.

/** Pages are lists of [font size, text, bold?] lines. */
export function pdf(pages) {
const clean = t => String(t).replace(/[–—]/g, '-').replace(/·/g, '-').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/…/g, '...').replace(/[^\x20-\x7e]/g, '').replace(/[\\()]/g, m => '\\' + m);
const objs = ['<< /Type /Catalog /Pages 2 0 R >>', '', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>'];
const kids = [];
pages.forEach(lines => {
let y = 740, body = 'BT\n';
lines.forEach(([size, text, bold]) => { y -= size + (size > 14 ? 14 : 8); body += '/' + (bold ? 'F2' : 'F1') + ' ' + size + ' Tf 1 0 0 1 64 ' + y + ' Tm (' + clean(text) + ') Tj\n'; });
body += 'ET';
objs.push('<< /Length ' + body.length + ' >>\nstream\n' + body + '\nendstream');
const c = objs.length;
objs.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ' + c + ' 0 R >>');
kids.push(objs.length + ' 0 R');
});
objs[1] = '<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + kids.length + ' >>';
let out = '%PDF-1.4\n'; const offs = [];
objs.forEach((o, i) => { offs.push(out.length); out += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
const x = out.length;
out += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n' + offs.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('');
out += 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + x + '\n%%EOF';
return new TextEncoder().encode(out);
}

/** Entries are [file name, bytes]. Returns the parts for a Blob. */
export function zip(entries) {
const T = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0; }
const crc = d => { let c = 0xFFFFFFFF; for (let i = 0; i < d.length; i++) c = T[(c ^ d[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
const u16 = v => [v & 255, (v >>> 8) & 255], u32 = v => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255];
entries.forEach(([name, data]) => {
const nm = enc.encode(name), c = crc(data), sz = data.length;
const head = [0x50, 0x4b, 3, 4, ...u16(20), ...u16(0), ...u16(0), ...u16(0), ...u16(0x5b8f), ...u32(c), ...u32(sz), ...u32(sz), ...u16(nm.length), ...u16(0)];
parts.push(new Uint8Array(head), nm, data);
cen.push(new Uint8Array([0x50, 0x4b, 1, 2, ...u16(20), ...u16(20), ...u16(0), ...u16(0), ...u16(0), ...u16(0x5b8f), ...u32(c), ...u32(sz), ...u32(sz), ...u16(nm.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(off)]), nm);
off += head.length + nm.length + sz;
});
const cenLen = cen.reduce((n, a) => n + a.length, 0);
const end = new Uint8Array([0x50, 0x4b, 5, 6, ...u16(0), ...u16(0), ...u16(entries.length), ...u16(entries.length), ...u32(cenLen), ...u32(off), ...u16(0)]);
return [...parts, ...cen, end];
}

/** Breaks long text into lines that fit the PDF page. */
export function wrap(size, text, bold) {
const max = Math.floor(970 / size), out = [];
let line = '';
String(text).split(' ').forEach(w => { if ((line + ' ' + w).trim().length > max) { out.push(line); line = w; } else line = (line + ' ' + w).trim(); });
return out.concat(line).map(t => [size, t, bold]);
}

export function saveBlob(blob, name) {
const a = document.createElement('a');
a.href = URL.createObjectURL(blob); a.download = name;
document.body.appendChild(a); a.click(); a.remove();
setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/** Commas, semicolons and backslashes must be escaped in calendar text. */
export const icsText = (t) => String(t).replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n');

/** events: { uid, title, date: 'YYYY-MM-DD', start: '0845', end: '0945', about, where, rrule, exdates }. No start means all day. */
export function saveIcs(events, name) {
const next = (d) => new Date(Date.parse(d + 'T00:00:00Z') + 864e5).toISOString().slice(0, 10);
const c = (d) => d.replace(/-/g, '');
const tz = ';TZID=America/Los_Angeles:';
const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Co-op portal prototype//EN'].concat(...events.map(e => ['BEGIN:VEVENT', 'UID:' + e.uid + '@coop-prototype', 'DTSTAMP:20261215T120000Z']
.concat(e.start ? ['DTSTART' + tz + c(e.date) + 'T' + e.start + '00', 'DTEND' + tz + c(e.date) + 'T' + e.end + '00'] : ['DTSTART;VALUE=DATE:' + c(e.date), 'DTEND;VALUE=DATE:' + c(next(e.date))])
.concat(e.rrule ? ['RRULE:' + e.rrule] : [], (e.exdates || []).map(x => 'EXDATE' + tz + c(x) + 'T' + e.start + '00'))
.concat(['SUMMARY:' + icsText(e.title), 'LOCATION:' + icsText(e.where || 'Co-op campus'), 'DESCRIPTION:' + icsText(e.about || ''), 'END:VEVENT']))).concat('END:VCALENDAR').join('\r\n');
saveBlob(new Blob([body], { type: 'text/calendar' }), name);
}
