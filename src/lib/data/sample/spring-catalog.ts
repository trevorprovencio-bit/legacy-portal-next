// Spring 2027 registration: the classes on offer and what membership costs.
import type { RegDefaults, SpringClass } from '../types';

export const registration: RegDefaults = { open: true, membership: 150, buyout: 540, charter: true, approval: true };

const c = (id: string, day: number, periods: number[], name: string, teacher: string, spots: number, price: number, lo: number, hi: number): SpringClass => ({ id, day, periods, name, teacher, spots, price, lo, hi });
export const springClasses: SpringClass[] = [
  c('m1', 0, [1, 2], 'Second Grade', 'Mrs. Bennett', 4, 350, 2, 2), c('m2', 0, [1, 2], 'Kindergarten Prep', 'Mrs. Lyle', 6, 350, -1, 0),
  c('m3', 0, [3], 'Spanish K–2', 'Sra. Ruiz', 3, 175, 0, 2), c('m4', 0, [3], 'Sign Language', 'Ms. Ford', 8, 175, 1, 8), c('m5', 0, [3], 'Writing Workshop 6–8', 'Mrs. Kim', 5, 175, 6, 8),
  c('m6', 0, [4], 'Math Games 1–3', 'Mrs. Patel', 5, 175, 1, 3), c('m7', 0, [4], 'Lego Engineering', 'Mr. Shaw', 2, 195, 1, 6),
  c('m8', 0, [5], 'Beginner Martial Arts', 'Sensei Cole', 6, 185, 1, 5), c('m9', 0, [5], 'Music & Movement', 'Ms. Park', 9, 175, 0, 3),
  c('t1', 1, [1], 'Marine Biology', 'Ms. Claire', 3, 175, 1, 5), c('t2', 1, [1], 'Rock Hounds Geology', 'Mr. Hale', 7, 175, 1, 5), c('t3', 1, [1], 'Pre-Algebra', 'Mr. Grant', 4, 195, 6, 8),
  c('t4', 1, [2], 'Kidokinetics Sports Play', 'Coach Dana', 5, 185, 0, 5), c('t5', 1, [2], 'Little Chefs', 'Mrs. Harper', 1, 210, 1, 5), c('t6', 1, [2], 'Earth Science', 'Mr. Dunn', 6, 195, 6, 8),
  c('t7', 1, [3], 'Harmony Grove Ceramics', 'Mrs. Ortiz', 4, 225, 1, 5), c('t8', 1, [3], 'Puppet Theater', 'Ms. Lane', 6, 175, 0, 5), c('t9', 1, [3], 'Literature & Composition', 'Mrs. Kim', 7, 175, 6, 8),
  c('t10', 1, [4], 'Wonderful World of Bugs', 'Mr. Hale', 6, 175, 1, 4), c('t11', 1, [4], 'Space Explorers', 'Mr. Reyes', 3, 175, 1, 5), c('t12', 1, [4], 'Robotics', 'Ms. Ito', 3, 225, 6, 8),
  c('t13', 1, [5], 'Writing Lab', 'Mrs. Kim', 8, 175, 2, 5), c('t14', 1, [5], 'Board Game Club', 'Mr. Lowe', 10, 150, 1, 8), c('t15', 1, [5], 'PE', 'Coach Dana', 9, 150, 6, 8),
  c('w1', 2, [1, 2], 'Second Grade', 'Mrs. Bennett', 4, 350, 2, 2), c('w2', 2, [1, 2], 'Kindergarten Prep', 'Mrs. Lyle', 6, 350, -1, 0), c('w3', 2, [1, 2], 'World History', 'Mr. Webb', 5, 350, 6, 8),
  c('w4', 2, [3], 'Countries & Cultures', 'Mrs. Nguyen', 5, 175, 1, 5), c('w5', 2, [3], 'Pioneer History', 'Mr. Webb', 7, 175, 2, 8),
  c('w6', 2, [4], 'Chess4Kidz', 'Mr. Lowe', 9, 175, 1, 5), c('w7', 2, [4], 'Coding Basics', 'Ms. Ito', 2, 195, 2, 8),
  c('w8', 2, [5], 'Art: Drawing & Painting', 'Ms. Rivera', 3, 195, 1, 5), c('w9', 2, [5], 'Choir', 'Mrs. Day', 12, 150, 1, 8),
  c('h1', 3, [2], 'Study Hall', 'Mr. Grant', 15, 125, 0, 8), c('h2', 3, [2], 'Reading Buddies', 'Mrs. Cho', 6, 150, 0, 3),
  c('h3', 3, [3], 'Science Buddies', 'Mr. Hale', 4, 175, 1, 3), c('h4', 3, [3], 'Nature Journaling', 'Ms. Bloom', 8, 175, 1, 8),
  c('h5', 3, [4], 'Homesteading & Gardening', 'Mrs. Avery', 5, 185, 1, 5), c('h6', 3, [4], 'Sewing Circle', 'Mrs. Grey', 6, 195, 2, 8),
  c('h7', 3, [5], 'Creative Storytelling', 'Mrs. Kim', 7, 175, 0, 3), c('h8', 3, [5], 'Drama Club', 'Ms. Lane', 4, 175, 6, 8),
];
