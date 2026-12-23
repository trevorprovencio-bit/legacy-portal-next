// "Add to calendar" for one volunteer shift: a Google Calendar link and an .ics download.
import { saveIcs } from './files';

const to24 = (t, mer) => { const m = /(\d+):(\d+)\s*(AM|PM)?/.exec(t); let h = +m[1]; const ap = m[3] || mer; if (ap === 'PM' && h !== 12) h += 12; if (ap === 'AM' && h === 12) h = 0; return String(h).padStart(2, '0') + m[2]; };
const span = (str) => { const parts = str.split('–').map((x) => x.trim()); const endMer = (/(AM|PM)/.exec(parts[1]) || [])[1]; return [to24(parts[0], endMer), to24(parts[1], endMer)]; };

export function calFor(role, iso, timeStr) {
  const [a, b] = span(timeStr);
  const d = iso.replace(/-/g, '');
  const title = 'Volunteer shift: ' + role;
  const about = 'Sign in at the coordinator desk to get credit.';
  const google = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(title) + '&dates=' + d + 'T' + a + '00/' + d + 'T' + b + '00&ctz=America/Los_Angeles&details=' + encodeURIComponent(about) + '&location=' + encodeURIComponent('Co-op campus');
  const ics = () => saveIcs([{ uid: d + a + '-' + role.replace(/\W/g, ''), title, date: iso, start: a, end: b, about }], role.replace(/\W+/g, '-') + '-' + d + '.ics');
  return { google, ics };
}
