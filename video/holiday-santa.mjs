// «Holiday paradoxes» (blog/holiday-paradoxes, section 1): Secret Santa, will the presents go round in one circle?
// Checked: P(one cycle | derangement of 10) = 9!/D(10) = 362880/1334961 = 0.2718 (Python, exact; node simulation
// 0.2715). The short asks and gives the article's own picture of a split draw (Olya ↔ Ihor); the number stays there.
// Footage: Pexels (free licence, no AI clips), video/footage/pexels/ (git-ignored):
//   6519523 «Secret Santa at the office» (a drawn name held up), 6519535 «Woman having fun at exchange gift».
// Voice: the podcast's library voices (Lowell; Maksym on the Ukrainian dub track), not the clone; the picture stays English.
import { makeShort, LIBRARY } from './beats.mjs';

const P = { box: 'iw:ih:0:0' };
const DRAW = { ...P, src: 'pexels/6519523.mp4', at: 0.4, len: 3.2, x: .5, label: 'a drawn name held up' };
const GIFT = { ...P, src: 'pexels/6519535.mp4', at: 1.5, len: 3.0, x: .5, label: 'opening a gift' };
const NAMES = ['Anna', 'Max', 'Olya', 'Dan', 'Sofia', 'Tom', 'Ihor', 'Kate', 'Lena', 'Petro'];
const ONE = [3, 5, 6, 7, 0, 9, 8, 1, 4, 2];     // one circle of ten
const BROKEN = [4, 7, 6, 9, 8, 0, 2, 3, 1, 5];  // Olya ↔ Ihor, the other eight in their own circle

export default makeShort({
  format: 'holiday',
  voices: LIBRARY,
  intro: 'Secret Santa',
  url: 'mathparadoxes.com/blog/holiday-paradoxes',
  cover: { beat: 1, at: .9, hook: 'Will the gifts go *round in one circle*?' },
  beats: [
    { say: { en: 'Secret Santa. Ten friends draw names from a hat — and nobody drew themselves.',
             uk: 'Таємний Санта. Десятеро друзів тягнуть імена з шапки — і ніхто не витягнув себе.' },
      show: { clip: DRAW, title: 'Ten friends draw names from a hat' } },
    { say: { en: 'At the party, presents go round in a chain: you give to the name you drew… then it’s their turn.',
             uk: 'На вечірці подарунки йдуть ланцюжком: ви даруєте тому, кого витягли… потім його черга.' },
      show: { clip: { ...DRAW, held: true }, title: 'Presents go round in a chain', size: 60,
        visual: { kind: 'ring', perm: ONE, names: NAMES } } },
    { say: { en: 'What’s the chance the chain goes through all ten — in one circle?',
             uk: 'Яка ймовірність, що ланцюжок пройде через усіх десятьох — одним колом?' },
      show: { question: 'Nobody drew themselves. What’s the chance the presents go round all ten in one circle?',
        options: ['About 90%', 'About 50%', 'About 25%', 'Under 5%'], countdown: true } },
    { say: { en: 'Hint: if Olya drew Ihor, and Ihor drew Olya — the chain closes on the two of them.',
             uk: 'Підказка: якщо Оля витягла Ігоря, а Ігор — Олю, ланцюжок замкнеться на них двох.' },
      show: { clip: GIFT, title: 'Hint: a draw can split', size: 60,
        visual: { kind: 'ring', perm: BROKEN, names: NAMES, label: 'Olya and Ihor drew each other' } } },
    { say: { en: 'Draw it a thousand times in our article, and check your guess. The link is in the profile.',
             uk: 'Витягніть імена тисячу разів у нашій статті й перевірте свою здогадку. Посилання — у профілі.' },
      show: { end: 'Draw it 1,000 times\nand count the circles', play: 'The model is in the article:' } },
  ],
});
