// «Holiday paradoxes» (blog/holiday-paradoxes, section 5): a series string of 100 bulbs at 99% each:
// 0.99^100 = 0.366 (checked in Python). The short asks and gives the article's own reason (all must work at once).
// Footage: Pexels 6415589 «Hanging Christmas lights», 6543336 «White Christmas lights».
import { makeShort } from './beats.mjs';

const P = { box: 'iw:ih:0:0' };
const STRING = { ...P, src: 'pexels/6415589.mp4', at: 10.0, len: 3.5, x: .3, label: 'strings of warm lights' };
const TREE = { ...P, src: 'pexels/6543336.mp4', at: 1.0, len: 3.0, x: .5, label: 'a tree in white lights' };

export default makeShort({
  format: 'holiday',
  intro: 'The fairy lights',
  url: 'mathparadoxes.com/blog/holiday-paradoxes',
  cover: { beat: 1, at: .45, hook: '100 bulbs. *Will it light up?*' },
  beats: [
    { say: 'Remember the old fairy lights?',
      show: { clip: STRING, title: 'Remember old fairy lights?' } },
    { say: 'The bulbs are wired in a row. One bulb burns out… and the whole string goes dark.',
      show: { title: 'One bulb burns out — the whole string goes dark', size: 56,
        visual: { kind: 'bulbs', n: 100, dead: 57, deadAt: .62, label: '100 bulbs in a row', darkLabel: 'One bulb out: all dark',
          cues: [[.62, 'pop', 0], [.68, 'whoosh']] } } },
    { say: 'A string of a hundred bulbs. Each one works with a ninety-nine percent chance. What’s the chance the string lights up?',
      show: { question: '100 bulbs, each works with a 99% chance. What’s the chance the string lights up?',
        options: ['99%', 'About 90%', 'About 37%'], countdown: true } },
    { say: 'Hint: it’s not one bulb’s chance. All hundred have to work — at the same time.',
      show: { clip: TREE, title: 'Hint: all 100 must work at once', size: 60,
        visual: { kind: 'bulbs', n: 100, label: 'each one has to win its 99%' } } },
    { say: 'The same maths decides your group photo — it’s in our article too. The link is in the profile.',
      show: { end: 'Who blinks in\nthe group photo?', play: 'Both are in the article:' } },
  ],
});
