// One photo per class, shown at the top of its page. All are free to use under the Unsplash License.
// None has words in it. `from` is where each came from.
import type { Photo } from '../types';

export const covers: Record<string, Photo & { from: string }> = {
  "Spanish K–2": { src: 'img/classes/spanish.jpg', alt: 'Colorful paper flags strung across a street', from: 'https://unsplash.com/photos/a-bunch-of-colorful-flags-hanging-from-a-building-p6yUwuk65BU' },
  "Math Games 1–3": { src: 'img/classes/math-games.jpg', alt: 'A stack of bright dice on a table', from: 'https://unsplash.com/photos/blue-yellow-and-red-dice-75Q9BTbN3Yw' },
  "Beginner Martial Arts": { src: 'img/classes/martial-arts.jpg', alt: 'Hands tying a yellow belt', from: 'https://unsplash.com/photos/a-person-tying-a-belt-around-another-persons-waist-ZNPGU3NqxfA' },
  "Marine Biology": { src: 'img/classes/marine-biology.jpg', alt: 'A sea turtle swimming over a reef', from: 'https://unsplash.com/photos/a-sea-turtle-swimming-in-the-ocean-9R_bNdo4-2I' },
  "Kidokinetics Sports Play": { src: 'img/classes/sports-play.jpg', alt: 'A soccer ball on the grass', from: 'https://unsplash.com/photos/a-football-ball-on-the-grass-XnNkkw9H9Jc' },
  "Harmony Grove Ceramics": { src: 'img/classes/ceramics.jpg', alt: 'Hands shaping a clay bowl on a pottery wheel', from: 'https://unsplash.com/photos/hands-shaping-clay-on-a-pottery-wheel-5fO9grtkVYo' },
  "Wonderful World of Bugs": { src: 'img/classes/bugs.jpg', alt: 'A ladybug on a leaf, up close', from: 'https://unsplash.com/photos/red-ladybug-perched-on-green-leaf-in-close-up-photography-during-daytime-Ap0alm8xpxw' },
  "Writing Lab": { src: 'img/classes/writing-lab.jpg', alt: 'An open notebook with a pencil on it', from: 'https://unsplash.com/photos/an-open-notebook-with-a-pen-and-pencil-on-a-table-y_XVFOh1b_k' },
  "Second Grade": { src: 'img/classes/second-grade.jpg', alt: 'A row of colored pencils', from: 'https://unsplash.com/photos/colored-pencils-arranged-in-a-diagonal-line-ETfmDG2YIEY' },
  "Countries & Cultures": { src: 'img/classes/countries.jpg', alt: 'Two folded paper cranes', from: 'https://unsplash.com/photos/two-yellow-red-blue-papers-Ay7Nkvc49ag' },
  "Chess4Kidz": { src: 'img/classes/chess.jpg', alt: 'Wooden chess pieces on a board', from: 'https://unsplash.com/photos/a-chess-board-with-pieces-of-chess-on-it-9GYOPnHryD0' },
  "Art: Drawing & Painting": { src: 'img/classes/art.jpg', alt: 'A watercolor set, a brush and a glass of water', from: 'https://unsplash.com/photos/clear-drinking-glass-beside-white-ceramic-plate-on-white-table-cloth-bMC1uROX53I' },
  "Study Hall": { src: 'img/classes/study-hall.jpg', alt: 'An open book by a window', from: 'https://unsplash.com/photos/open-book-with-pages-shaped-like-a-heart-Wt230q30TGk' },
  "Science Buddies": { src: 'img/classes/science-buddies.jpg', alt: 'Test tubes of colored water in a rack', from: 'https://unsplash.com/photos/a-wooden-shelf-filled-with-different-colored-liquids-1Al0dsuyRs4' },
  "Homesteading & Gardening": { src: 'img/classes/gardening.jpg', alt: 'Seedlings coming up in dark soil', from: 'https://unsplash.com/photos/a-close-up-of-a-group-of-small-green-plants-Zg0m32COaZU' },
  "Creative Storytelling": { src: 'img/classes/storytelling.jpg', alt: 'Hand puppets on a small striped stage', from: 'https://unsplash.com/photos/a-group-of-people-standing-on-top-of-a-red-and-white-flag-d1LULsM_LY4' },
  "Writing Workshop 6–8": { src: 'img/classes/writing-workshop.jpg', alt: 'A pen on a blank notepad', from: 'https://unsplash.com/photos/fountain-pen-on-spiral-book-xG8IQMqMITM' },
  "Pre-Algebra": { src: 'img/classes/pre-algebra.jpg', alt: 'A ruler, a compass and a pen', from: 'https://unsplash.com/photos/a-pen-and-a-tablet-Ams91Wo635s' },
  "Earth Science": { src: 'img/classes/earth-science.jpg', alt: 'Layers of red rock in a canyon', from: 'https://unsplash.com/photos/brown-rock-formation-under-blue-sky-during-daytime-VRY-odqNmPY' },
  "Literature & Composition": { src: 'img/classes/literature.jpg', alt: 'Books stacked in long rows', from: 'https://unsplash.com/photos/brown-wooden-book-shelf-with-books-o2fc-C-Uotw' },
  "Robotics": { src: 'img/classes/robotics.jpg', alt: 'A small wheeled robot built from a metal kit', from: 'https://unsplash.com/photos/red-and-black-plastic-toy-oC44xa9xiAA' },
  "PE": { src: 'img/classes/pe.jpg', alt: 'A gym net, up close', from: 'https://unsplash.com/photos/a-white-net-with-a-blue-background-pThtRJLPngQ' },
  "World History": { src: 'img/classes/world-history.jpg', alt: 'Columns of the Roman Forum', from: 'https://unsplash.com/photos/temple-of-saturn-in-roman-forum-8gehtNmBY3A' },
  "Drama Club": { src: 'img/classes/drama.jpg', alt: 'A red stage curtain', from: 'https://unsplash.com/photos/red-theater-curtain-WW1jsInXgwM' },
};
