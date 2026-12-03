// «Holiday paradoxes» (blog/holiday-paradoxes, section 2): splitting the bill equally (Gneezy, Haruvy, Yafe,
// Economic Journal 2004). The short asks and gives the article's dessert arithmetic ($15 split six ways = $2.50);
// the experiment's result (37 / 51 / 82 shekels) stays in the article.
// Footage: Pexels 8922355 «Group of friends having dinner together», 6816190 «Man paying using his credit card on a restaurant».
import { makeShort } from './beats.mjs';

const P = { box: 'iw:ih:0:0' };
const DINNER = { ...P, src: 'pexels/8922355.mp4', at: 4.5, len: 3.5, x: .55, label: 'a waiter serving a table' };
const PAY = { ...P, src: 'pexels/6816190.mp4', at: 2.0, len: 3.0, x: .3, label: 'paying by card' };

export default makeShort({
  format: 'holiday',
  intro: 'Splitting the bill',
  url: 'mathparadoxes.com/blog/holiday-paradoxes',
  cover: { beat: 2, at: .8, hook: 'Split the bill. *Order more*?' },
  beats: [
    { say: 'Six friends at a restaurant agree to split the bill equally — so nobody has to work out who ordered what.',
      show: { clip: DINNER, title: 'Six friends. One bill, split equally.' } },
    { say: 'Compared with everyone paying for themselves… do people order more, the same, or less?',
      show: { question: 'When the bill is split equally instead of each paying their own, what happens to the orders?',
        options: ['People order more', 'The same', 'Less'], countdown: true } },
    { say: 'Hint: a fifteen-dollar dessert. Split six ways, it costs you two dollars fifty… and the others pay the rest.',
      show: { title: 'Hint: what does your dessert cost you?', size: 60,
        visual: { kind: 'split', price: '$15', n: 6, share: '$2.50', whole: 'your dessert', yours: 'what it costs you', note: 'the other five pay the rest',
          cues: [[.35, 'whoosh'], [.45, 'pop', 3]] } } },
    { say: 'Economists tested this with real diners, in groups of six. What do you think they found?',
      show: { clip: PAY, title: 'Economists tested it with real diners', sub: 'Gneezy, Haruvy, Yafe · Economic Journal, 2004' } },
    { say: 'Write your guess in the comments. The answer, and the numbers, are in our article. The link is in the profile.',
      show: { end: 'More, the same\nor less?', play: 'The experiment is in the article:' } },
  ],
});
