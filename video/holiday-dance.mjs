// «Holiday paradoxes» (blog/holiday-paradoxes, section 3): who starts dancing (Granovetter, AJS 1978). Thresholds
// 0…99: everyone dances (checked: the cascade reaches 100); guest 1 tired (threshold 2): one dancer (checked).
// The short plays the first party, asks about the second and never plays it.
// Footage: Pexels 2487916 «Ball and light in a disco hall», 7269154 «People dancing in a party».
// Voice: the podcast's library voices (Lowell; Maksym on the Ukrainian dub track), not the clone; the picture stays English.
import { makeShort, LIBRARY } from './beats.mjs';

const P = { box: 'iw:ih:0:0' };
const BALL = { ...P, src: 'pexels/2487916.mp4', at: 1.0, len: 3.2, x: .5, label: 'a disco ball, nobody dancing' };
const CROWD = { ...P, src: 'pexels/7269154.mp4', at: 4.0, len: 3.0, x: .5, label: 'a full dance floor' };

export default makeShort({
  format: 'holiday',
  voices: LIBRARY,
  intro: 'Who starts dancing',
  url: 'mathparadoxes.com/blog/holiday-paradoxes',
  cover: { beat: 2, at: .7, hook: 'One tired guest. *How many dance?*' },
  beats: [
    { say: { en: 'The music is on… and the dance floor is empty. Nobody wants to go first.',
             uk: 'Музика грає… а танцпол порожній. Ніхто не хоче починати першим.' },
      show: { clip: BALL, title: 'The music is on. The floor is empty.' } },
    { say: { en: 'A hundred guests. One will dance alone, the next needs one dancer, the next two… up to ninety-nine. And one by one — everyone dances.',
             uk: 'Сто гостей. Один танцюватиме сам, наступному треба одного танцюриста, ще наступному — двох… і так до дев’яноста дев’яти. І один за одним — танцюють усі.' },
      show: { clip: CROWD, title: 'Each number: how many must dance first', size: 56, sub: 'Granovetter’s threshold model, 1978',
        visual: { kind: 'dance', run: true, runAt: .35, unit: 'dancing', cues: [[.35, 'pluck'], [.95, 'chime']] } } },
    { say: { en: 'Same party. But the guest whose number was one arrives tired — and now needs two.',
             uk: 'Та сама вечірка. Але гість, чиє число було один, приходить утомлений — і тепер йому треба двох.' },
      show: { title: 'Same party. One guest arrives tired.', size: 60,
        visual: { kind: 'dance', tired: true, tiredAt: .45, label: 'Everyone else is the same', cues: [[.45, 'pop', 2]] } } },
    { say: { en: 'How many people will dance now?',
             uk: 'Скільки людей танцюватиме тепер?' },
      show: { question: 'One guest now needs two dancers instead of one. How many people will dance now?',
        options: ['99: one guest changes nothing', 'About half', 'One'], countdown: true } },
    { say: { en: 'Hint: play the chain step by step — from the very first dancer.',
             uk: 'Підказка: пройдіть ланцюжок крок за кроком — від найпершого танцюриста.' },
      show: { title: 'Hint: play it step by step from the first dancer', size: 56, visual: { kind: 'dance', tired: true, tiredAt: 0, hi: [0, 2] } } },
    { say: { en: 'Start the music for both parties in our article. The link is in the profile.',
             uk: 'Увімкніть музику для обох вечірок у нашій статті. Посилання — у профілі.' },
      show: { end: 'Start the music\nfor both parties', play: 'The model is in the article:' } },
  ],
});
