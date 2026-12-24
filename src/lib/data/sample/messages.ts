// Conversations in Messages: the Carters' own, and the note every new family gets.
import type { Thread } from '../types';

export const threads: Thread[] = [
  { initial: 'C', name: 'Ms. Claire', about: 'Marine Biology', sub: 'Marine Biology · Tuesdays, Period 1', when: 'Dec 14', day: 'Monday, Dec 14', href: '/classes', action: 'View class',
    msgs: [['them', 'Hi Daniel! Lucy did a great job presenting her penguin facts last week. She picked the emperor penguin.'], ['me', 'Thanks for letting us know! She practiced it all weekend.'], ['them', 'It showed. She even remembered that emperors huddle to stay warm.'], ['me', 'Ha, we heard that one at dinner too. Anything we should bring next week?'], ['them', 'Nope! We start sea turtles, and all materials are provided.'], ['me', 'Perfect, thank you Ms. Claire!']] },
  { initial: 'V', name: 'Volunteer coordinators', about: 'Volunteer shifts', sub: 'Parent Participation Commitment', when: 'Dec 11', day: 'Friday, Dec 11', href: '/volunteering', action: 'Open volunteering',
    msgs: [['them', 'Reminder: you are on Lunch Monitor Wed, Jan 6, 11:45 AM. Sign in at the coordinator desk when you arrive.'], ['me', 'Got it, thank you.']] },
  { initial: 'CG', name: 'Cedar Grove Co-op', about: 'Announcements', sub: 'Messages to all families', when: 'Dec 9', day: 'Wednesday, Dec 9', href: '/events', action: 'See events',
    msgs: [['them', "Spring 2027 registration is open! Renew your membership first, then pick classes. Parent's Night Out is Sat, Jan 9."]] },
  { initial: 'K', name: 'Mrs. Kim', about: 'Writing Lab', sub: 'Writing Lab · Tuesdays, Period 5', when: 'Dec 3', day: 'Thursday, Dec 3', href: '/classes/writing-lab', action: 'View class',
    msgs: [['them', 'Poetry week starts Tuesday. Please send a favorite short poem your student can read aloud.']] }
];

export const welcome: Thread = { initial: 'CG', name: 'Cedar Grove Co-op', about: 'The office', sub: 'The office', when: 'Dec 15', day: 'Tuesday, Dec 15', href: '/', action: 'First-day list', msgs: [['them', "Welcome to Cedar Grove! Home shows what to do before your first day. Reply here with any question, big or small."]] };
