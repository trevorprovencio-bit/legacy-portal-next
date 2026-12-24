// The Help page: what parents ask most, in plain words. `see` is where to go next.
import type { HelpGroup } from '../types';

export const help: HelpGroup[] = [
  { title: 'Payments', items: [
    { id: 'make-up-fees', ask: 'What is a make-up shift fee?', answer: 'If you’re 15 or more minutes late for a shift, you owe one more of the same length. If you miss a shift, you owe that one and one more. The fee is $22.50 for each of those hours. Payments shows the sum for every fee. If one looks wrong, message the coordinators before you pay it.', see: ['See your fees', '/payments'] },
    { id: 'one-payment', ask: 'How do I pay more than one teacher?', answer: 'Pay once. The portal splits your payment and sends each teacher their share, so there are no separate checks or transfers.', see: ['Go to Payments', '/payments'] },
    { id: 'pay-part', ask: 'Can I pay part of my balance?', answer: 'Yes. Choose Pay part on the Payments page and enter an amount. The oldest charges are paid first.', see: ['Pay part', '/payments/checkout?amount=part'] },
  ] },
  { title: 'Charter schools', items: [
    { id: 'charter-billing', ask: 'How does charter billing work?', answer: 'On the last step of registration, choose who pays for each class: you or the charter school. Classes the school pays for come off your total, and the co-op sends that bill to the school. Pick only classes your charter teacher has approved. Membership is always paid by the family.', see: ['Go to registration', '/registration'] },
    { id: 'charter-packet', ask: 'What is a charter packet?', answer: 'One download with everything your student’s teachers posted: updates, assignments, work samples and attendance. Send it to your charter teacher as proof of learning.', see: ['Build a packet', '/resources/charter-packet'] },
  ] },
  { title: 'Volunteering', items: [
    { id: 'tracks', ask: 'How many hours do we owe, and what is a track?', answer: 'A track is the pair of days your students come: Monday and Wednesday, or Tuesday and Thursday. A family owes 12 hours each semester for one track, or 18 for both.', see: ['See your hours', '/volunteering'] },
    { id: 'missed-shift', ask: 'What if I can’t make my shift?', answer: 'Open Your shifts and tap I can’t make it. That puts it on the swap board. The shift stays yours until another parent takes it. If you miss it, you owe that shift and one more.', see: ['See your shifts', '/volunteering?show=mine'] },
    { id: 'buy-out', ask: 'Can we pay instead of volunteering?', answer: 'Yes. Choose Buy out of shifts on the third step of registration. The price is shown there, and it covers the whole semester.', see: ['Go to registration', '/registration'] },
  ] },
  { title: 'Classes and lunch', items: [
    { id: 'change-class', ask: 'Can I change a class after I register?', answer: 'Yes, if there is a place in the other class. Message the office with the class you want to leave and the one you want to join.', see: ['Message the office', '/messages'] },
    { id: 'absence', ask: 'How do I report an absence?', answer: 'Tap Report an absence on Home and pick the day. Every teacher that day is told at once, and the class list is marked for you.', see: ['Report an absence', '/absence'] },
    { id: 'lunch', ask: 'When do lunch orders close?', answer: 'Friday at noon, for the week after. Lunch is added to your balance.', see: ['Order lunch', '/lunch'] },
  ] },
];
