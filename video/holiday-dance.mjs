// «Holiday paradoxes» (blog/holiday-paradoxes, section 3): who starts dancing (Granovetter, AJS 1978). Thresholds
// 0…99: everyone dances (checked: the cascade reaches 100); guest 1 tired (threshold 2): one dancer (checked).
// The short plays the first party, asks about the second and never plays it.
// Footage: Pexels 2487916 «Ball and light in a disco hall», 7269154 «People dancing in a party».
import { makeShort } from './beats.mjs';

const P = { box: 'iw:ih:0:0' };
const BALL = { ...P, src: 'pexels/2487916.mp4', at: 1.0, len: 3.2, x: .5, label: 'a disco ball, nobody dancing' };
const CROWD = { ...P, src: 'pexels/7269154.mp4', at: 4.0, len: 3.0, x: .5, label: 'a full dance floor' };

export default makeShort({
  format: 'holiday',
  intro: 'Who starts dancing',
  url: 'mathparadoxes.com/blog/holiday-paradoxes',
  cover: { beat: 2, at: .7, hook: 'One tired guest. *How many dance?*' },
  beats: [
    { say: 'The music is on… and the dance floor is empty. Nobody wants to go first.',
      show: { clip: BALL, title: 'The music is on. The floor is empty.' } },
    { say: 'A hundred guests. One will dance alone, the next needs one dancer, the next two… up to ninety-nine. And one by one — everyone dances.',
      show: { clip: CROWD, title: 'Each number: how many must dance first', size: 56, sub: 'Granovetter’s threshold model, 1978',
        visual: { kind: 'dance', run: true, runAt: .35, unit: 'dancing', cues: [[.35, 'pluck'], [.95, 'chime']] } } },
    { say: 'Same party. But the guest whose number was one arrives tired — and now needs two.',
      show: { title: 'Same party. One guest arrives tired.', size: 60,
        visual: { kind: 'dance', tired: true, tiredAt: .45, label: 'Everyone else is the same', cues: [[.45, 'pop', 2]] } } },
    { say: 'How many people will dance now?',
      show: { question: 'One guest now needs two dancers instead of one. How many people will dance now?',
        options: ['99: one guest changes nothing', 'About half', 'One'], countdown: true } },
    { say: 'Hint: play the chain step by step — from the very first dancer.',
      show: { title: 'Hint: play it step by step from the first dancer', size: 56, visual: { kind: 'dance', tired: true, tiredAt: 0, hi: [0, 2] } } },
    { say: 'Start the music for both parties in our article. The link is in the profile.',
      show: { end: 'Start the music\nfor both parties', play: 'The model is in the article:' } },
  ],
});
