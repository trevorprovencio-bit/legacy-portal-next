// What the sample YouTube, Instagram and how-to pages show.
import type { HowTo } from '../types';

/** Picture, title, length and what it's about. */
export const clips: [string, string, string, string][] = [
  ['img/penguins-2.jpg', 'Marine Biology meets the penguins', '3:12', 'Ms. Claire’s class compares five penguin species and lines them up by height.'],
  ['img/science.jpg', 'Inside the science lab', '4:05', 'Earth Science students run their first experiment of the semester.'],
  ['img/drawing.jpg', 'Drawing and painting showcase', '2:48', 'A walk through the fall art wall with Ms. Rivera.'],
  ['img/plant.jpg', 'From seed to salad', '5:20', 'The gardening class plants, waters and picks its first harvest.'],
];
/** Picture, description, day and caption. */
export const socialPhotos: [string, string, string, string][] = [
  ['img/popcorn.jpg', 'Popcorn for movie night', 'Dec 14', 'Parent’s Night Out is Jan 9. Popcorn is on us.'], ['img/balloons.jpg', 'Colorful balloons', 'Dec 11', 'Happy birthday to everyone born in December!'], ['img/penguins-1.jpg', 'Penguins on a rock', 'Dec 7', 'Week 1 of the penguin unit.'],
  ['img/science.jpg', 'A student doing a science experiment', 'Dec 3', 'Goggles on, hands steady.'], ['img/plant.jpg', 'Hands holding a young plant', 'Nov 19', 'New sprouts in the garden beds.'], ['img/drawing.jpg', 'A student drawing in class', 'Nov 12', 'Sketchbook day in the art studio.'],
];
export const howTos: HowTo[] = [
  { title: 'Sign up for a volunteer shift', steps: ['Open Volunteering.', 'Pick a day, then choose Sign up on an open shift.', 'Choose who is going. The hours count right away.'], href: '/volunteering', cta: 'Open Volunteering' },
  { title: 'Order lunch for the week', steps: ['Open Order lunch and pick a student.', 'Choose a meal for each day.', 'Place the order before Friday at noon. It is added to your balance.'], href: '/lunch', cta: 'Order lunch' },
  { title: 'Register for spring classes', steps: ['Renew your membership.', 'Choose how your family volunteers.', 'Pick classes for each student, then review and pay.'], href: '/registration', cta: 'Open Registration' },
  { title: 'Send work to your charter teacher', steps: ['Open Charter packet and pick a student.', 'Choose the dates and what to include.', 'Build the packet, then download it.'], href: '/resources/charter-packet', cta: 'Open Charter packet' },
];
