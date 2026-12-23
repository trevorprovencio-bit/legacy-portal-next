// Spring 2027 classes to pick from. `only` marks a class outside Lucy's grade.
const o = (name, teacher, spots, price, only) => ({ name, teacher, spots, price, only });
export const CATALOG = {
Mon: [['Period 1–2', '8:45 – 10:55', [o('Second Grade', 'Mrs. Bennett', 4, 350), o('Kindergarten Prep', 'Mrs. Lyle', 6, 350, 'Kindergarten')]], ['Period 3', '11:05 – 12:05', [o('Spanish K–2', 'Sra. Ruiz', 3, 175), o('Sign Language', 'Ms. Ford', 8, 175)]], ['Period 4', '12:50 – 1:50', [o('Math Games 1–3', 'Mrs. Patel', 5, 175), o('Lego Engineering', 'Mr. Shaw', 2, 195)]], ['Period 5', '2:00 – 3:00', [o('Beginner Martial Arts', 'Sensei Cole', 6, 185), o('Music & Movement', 'Ms. Park', 9, 175)]]],
Tue: [['Period 1', '8:45 – 9:45', [o('Marine Biology', 'Ms. Claire', 3, 175), o('Rock Hounds Geology', 'Mr. Dunn', 7, 175)]], ['Period 2', '9:55 – 10:55', [o('Kidokinetics Sports Play', 'Coach Dana', 5, 185), o('Little Chefs', 'Mrs. Harper', 1, 210)]], ['Period 3', '11:05 – 12:05', [o('Harmony Grove Ceramics', 'Mrs. Ortiz', 4, 225), o('Puppet Theater', 'Ms. Lane', 6, 175)]], ['Period 4', '12:50 – 1:50', [o('Wonderful World of Bugs', 'Mr. Hale', 6, 175), o('Space Explorers', 'Mr. Reyes', 3, 175)]], ['Period 5', '2:00 – 3:00', [o('Writing Lab', 'Mrs. Kim', 8, 175), o('Board Game Club', 'Mr. Lowe', 10, 150)]]],
Wed: [['Period 1–2', '8:45 – 10:55', [o('Second Grade', 'Mrs. Bennett', 4, 350), o('Kindergarten Prep', 'Mrs. Lyle', 6, 350, 'Kindergarten')]], ['Period 3', '11:05 – 12:05', [o('Countries & Cultures', 'Mrs. Nguyen', 5, 175), o('Pioneer History', 'Mr. Webb', 7, 175)]], ['Period 4', '12:50 – 1:50', [o('Chess4Kidz', 'Mr. Lowe', 9, 175), o('Coding Basics', 'Ms. Ito', 2, 195)]], ['Period 5', '2:00 – 3:00', [o('Art: Drawing & Painting', 'Ms. Rivera', 3, 195), o('Choir', 'Mrs. Day', 12, 150)]]],
Thu: [['Period 2', '9:55 – 10:55', [o('Study Hall', 'Mr. Grant', 15, 125), o('Reading Buddies', 'Mrs. Cho', 6, 150)]], ['Period 3', '11:05 – 12:05', [o('Science Buddies', 'Mr. Hale', 4, 175), o('Nature Journaling', 'Ms. Bloom', 8, 175)]], ['Period 4', '12:50 – 1:50', [o('Homesteading & Gardening', 'Mrs. Avery', 5, 185), o('Sewing Circle', 'Mrs. Grey', 6, 195)]], ['Period 5', '2:00 – 3:00', [o('Creative Storytelling', 'Mrs. Kim', 7, 175), o('Drama Club', 'Ms. Lane', 4, 175, '6th–8th grade')]]]
};

export const REG_START = { step: 0, track: 1, picks: { 'Tue-0': 0, 'Tue-1': 0, 'Tue-2': 0, 'Tue-3': 0, 'Tue-4': 0 }, read: true, contacts: true, charter: false, done: false };
export const TRACKS = [['12-hour track', 'One parent, about 1 shift a month', 0], ['18-hour track', 'Both tracks; most families pick this', 0], ['Buy out of shifts', 'Pay instead of volunteering', 540]];
export const MEMBERSHIP = 150;

/** The classes picked so far, in week order. */
export function pickedClasses(reg) {
  const out = [];
  Object.keys(CATALOG).forEach((d) => CATALOG[d].forEach(([period, time, opts], pi) => {
    const v = reg.picks[d + '-' + pi];
    if (v != null) out.push({ ...opts[v], day: d, period, time, when: d + ' · ' + time.split(' ')[0] });
  }));
  return out;
}

/** What registration costs today. Charter-funded classes go to the school instead. */
export function regBill(reg) {
  const classes = pickedClasses(reg).reduce((a, p) => a + p.price, 0);
  const track = TRACKS[reg.track][2];
  const toCharter = reg.charter ? classes : 0;
  return { classes, track, toCharter, extras: MEMBERSHIP + track, total: classes - toCharter + MEMBERSHIP + track };
}
