// "Add to calendar" for one volunteer shift: a Google Calendar link and an .ics download.
import { addDays, timesOf } from './co-op-dates';
import { saveIcs } from './files';

/** The office can type any time for a date, so one that can't be read makes an all-day entry. */
export function calFor(role, iso, timeStr) {
  const [a, b] = timesOf(timeStr || '') || [];
  const d = iso.replace(/-/g, '');
  const when = a ? d + 'T' + a + '00/' + d + 'T' + b + '00' : d + '/' + addDays(iso, 1).replace(/-/g, '');
  const title = 'Volunteer shift: ' + role;
  const about = 'Check in on the iPad at the coordinator desk to get credit.';
  const google = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(title) + '&dates=' + when + '&ctz=America/Los_Angeles&details=' + encodeURIComponent(about) + '&location=' + encodeURIComponent('Co-op campus');
  const ics = () => saveIcs([{ uid: d + (a || '') + '-' + role.replace(/\W/g, ''), title, date: iso, start: a, end: b, about }], role.replace(/\W+/g, '-') + '-' + d + '.ics');
  return { google, ics };
}
