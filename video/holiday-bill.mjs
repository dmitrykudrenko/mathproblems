// «Holiday paradoxes» (blog/holiday-paradoxes, section 2): splitting the bill equally (Gneezy, Haruvy, Yafe,
// Economic Journal 2004). The short asks and gives the article's dessert arithmetic ($15 split six ways = $2.50);
// the experiment's result (37 / 51 / 82 shekels) stays in the article.
// Footage: Pexels 8922355 «Group of friends having dinner together», 6816190 «Man paying using his credit card on a restaurant».
// Voice: the podcast's library voices (Lowell; Maksym on the Ukrainian dub track), not the clone; the picture stays English.
import { makeShort, LIBRARY } from './beats.mjs';

const P = { box: 'iw:ih:0:0' };
const DINNER = { ...P, src: 'pexels/8922355.mp4', at: 4.5, len: 3.5, x: .55, label: 'a waiter serving a table' };
const PAY = { ...P, src: 'pexels/6816190.mp4', at: 2.0, len: 3.0, x: .3, label: 'paying by card' };

export default makeShort({
  format: 'holiday',
  voices: LIBRARY,
  intro: 'Splitting the bill',
  url: 'mathparadoxes.com/blog/holiday-paradoxes',
  cover: { beat: 2, at: .8, hook: 'Split the bill. *Order more*?' },
  beats: [
    { say: { en: 'Six friends at a restaurant agree to split the bill equally — so nobody has to work out who ordered what.',
             uk: 'Шестеро друзів у ресторані домовляються ділити рахунок порівну — щоб не рахувати, хто що замовив.' },
      show: { clip: DINNER, title: 'Six friends. One bill, split equally.' } },
    { say: { en: 'Compared with everyone paying for themselves… do people order more, the same, or less?',
             uk: 'Порівняно з тим, коли кожен платить за себе… люди замовляють більше, стільки ж чи менше?' },
      show: { question: 'When the bill is split equally instead of each paying their own, what happens to the orders?',
        options: ['People order more', 'The same', 'Less'], countdown: true } },
    { say: { en: 'Hint: a fifteen-dollar dessert. Split six ways, it costs you two dollars fifty… and the others pay the rest.',
             uk: 'Підказка: десерт за п’ятнадцять доларів. Поділений на шістьох, він коштує вам два долари п’ятдесят… а решту платять інші.' },
      show: { title: 'Hint: what does your dessert cost you?', size: 60,
        visual: { kind: 'split', price: '$15', n: 6, share: '$2.50', whole: 'your dessert', yours: 'what it costs you', note: 'the other five pay the rest',
          cues: [[.35, 'whoosh'], [.45, 'pop', 3]] } } },
    { say: { en: 'Economists tested this with real diners, in groups of six. What do you think they found?',
             uk: 'Економісти перевірили це на справжніх відвідувачах, у групах по шестеро. Як гадаєте, що вони виявили?' },
      show: { clip: PAY, title: 'Economists tested it with real diners', sub: 'Gneezy, Haruvy, Yafe · Economic Journal, 2004' } },
    { say: { en: 'Write your guess in the comments. The answer, and the numbers, are in our article. The link is in the profile.',
             uk: 'Напишіть свою здогадку в коментарях. Відповідь і цифри — у нашій статті. Посилання — у профілі.' },
      show: { end: 'More, the same\nor less?', play: 'The experiment is in the article:' } },
  ],
});
