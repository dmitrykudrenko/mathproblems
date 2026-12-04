// «Holiday paradoxes» (blog/holiday-paradoxes, section 4): 31 December, 5% more shoppers. M/M/1 wait ∝ ρ/(1 − ρ):
// 0.9/0.1 = 9 → 0.945/0.055 = 17.2, ×1.91 (checked in Python). The hint shows the free share of the hour
// (10% → 5.5%), which the article states too; the multiple stays in the article.
// Footage: Pexels 4249560 «People paying at the counter in the supermarket», 8421356 «People at the cashier counter».
import { makeShort } from './beats.mjs';

const P = { box: 'iw:ih:0:0' };
const CHECKOUT = { ...P, src: 'pexels/4249560.mp4', at: 0.3, len: 3.5, x: .45, label: 'a row of busy checkouts' };
const CASHIER = { ...P, src: 'pexels/8421356.mp4', at: 0.5, len: 3.0, x: .5, label: 'a cashier serving' };
const NORMAL = { load: .9, label: 'A normal day', note: 'busy 90% · free 10%' };

export default makeShort({
  format: 'holiday',
  intro: 'The New Year’s Eve queue',
  url: 'mathparadoxes.com/blog/holiday-paradoxes',
  cover: { beat: 0, at: .9, crop: [660, 1560], hook: '5% more shoppers. *How much longer?*' },
  beats: [
    { say: 'December the thirty-first, at the supermarket. Everyone came for the same things.',
      show: { clip: CHECKOUT, title: 'December 31st at the supermarket' } },
    { say: 'On a normal day, the cashier is busy ninety percent of the time.',
      show: { clip: CASHIER, title: 'The cashier is busy 90% of the time', size: 60,
        visual: { kind: 'busy', rows: [NORMAL] } } },
    { say: 'Before the holiday, five percent more shoppers come. How much longer will you wait in the queue?',
      show: { question: 'Before the holiday, 5% more shoppers come. How much longer will you wait in the queue?',
        options: ['5% longer', '20% longer', 'Almost twice as long'], countdown: true } },
    { say: 'Hint: the queue only clears when the cashier is free. Look at the free minutes, not the busy ones.',
      show: { title: 'Hint: the queue clears only in the free minutes', size: 56,
        visual: { kind: 'busy', rows: [NORMAL, { load: .945, label: 'December 31st', note: 'busy 94.5% · free 5.5%' }] } } },
    { say: 'Move the load yourself in our article. The link is in the profile.',
      show: { end: 'Move the load\nand watch the queue', play: 'The queue model is in the article:' } },
  ],
});
