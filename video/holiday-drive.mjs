// «Holiday paradoxes» (blog/holiday-paradoxes, section 4): 120 km there at 60, back at 90: 240 km / (2 h + 1 h 20) =
// 72 km/h (checked in Python). The hint shows the hours of each leg (as the article's own answer does), not the average.
// Footage: Pexels 11005883 «View from car driving in winter», 10548742 «Traffic jam at night».
// Voice: the podcast's library voices (Lowell; Maksym on the Ukrainian dub track), not the clone; the picture stays English.
import { makeShort, LIBRARY } from './beats.mjs';

const P = { box: 'iw:ih:0:0' };
const SNOW = { ...P, src: 'pexels/11005883.mp4', at: 20.0, len: 3.5, x: .5, label: 'a snowy country road from the car' };
const JAM = { ...P, src: 'pexels/10548742.mp4', at: 5.0, len: 3.0, x: .45, label: 'a traffic jam at night' };
const LEGS = [{ speed: 60, label: 'There, in traffic: 60 km/h', time: '2 h' }, { speed: 90, label: 'Back, clear road: 90 km/h', time: '1 h 20 min' }];
const TRIP = { kind: 'road', km: 120, from: 'You', to: 'Parents', legs: LEGS };

export default makeShort({
  format: 'holiday',
  voices: LIBRARY,
  intro: 'The drive home',
  url: 'mathparadoxes.com/blog/holiday-paradoxes',
  cover: { beat: 1, at: .7, hook: '60 there, 90 back. *Average?*' },
  beats: [
    { say: { en: 'Driving to your parents for the holidays. A hundred and twenty kilometres.',
             uk: 'Їдете до батьків на свята. Сто двадцять кілометрів.' },
      show: { clip: SNOW, title: 'Driving to your parents for the holidays' } },
    { say: { en: 'On the way there you’re stuck in traffic, at sixty kilometres an hour. The way back is clear: ninety.',
             uk: 'Туди ви стоїте в заторах, шістдесят кілометрів на годину. Назад дорога вільна: дев’яносто.' },
      show: { clip: JAM, title: '120 km there and back', size: 60, visual: TRIP } },
    { say: { en: 'What was your average speed for the whole trip?',
             uk: 'Якою була ваша середня швидкість за всю поїздку?' },
      show: { question: '60 km/h there, 90 km/h back. What was your average speed for the whole trip?',
        options: ['75 km/h', '72 km/h', '80 km/h'], countdown: true } },
    { say: { en: 'Hint: count the hours, not the kilometres. Which way took longer?',
             uk: 'Підказка: рахуйте години, а не кілометри. Яка дорога забрала більше часу?' },
      show: { title: 'Hint: count the hours, not the kilometres', size: 56, visual: { ...TRIP, times: true } } },
    { say: { en: 'Try your own speeds in our article. The link is in the profile.',
             uk: 'Спробуйте свої швидкості в нашій статті. Посилання — у профілі.' },
      show: { end: 'Try your own speeds', play: 'The calculator is in the article:' } },
  ],
});
