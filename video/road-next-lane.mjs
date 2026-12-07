// «Why the next lane is faster» (blog/road-paradoxes, part 1), a short that leads to the long road video
// (YouTube M0oLUODw4BE, set as the short's related video). Asks, pauses, gives the article's hint; the answer
// (72% of the time, with equal average speeds) stays in the long video and the article.
// Numbers: road-models.mjs lanes — 300 m stretches, 10 / 50 km/h, the pattern creeping back at 15 km/h;
// in a jam 72.2% of the time (checked again in Python: (300/6.94) / (300/6.94 + 300/18.06) = 0.722).
// Footage: Pexels 37505403 (from a car on the motorway), 14359967 (a dense motorway). Voices: library (LIBRARY).
import { makeShort, LIBRARY } from './beats.mjs';

const P = (id, at, len, label, x = .5) => ({ box: 'iw:ih:0:0', src: `pexels/${id}.mp4`, at, len, x, label });
const TAXI = P(37505403, 3, 3.5, 'from a car on the motorway, the next lane passing');
const LANES = { kind: 'lanes', from: 400, rate: 6, labels: { en: ['Your lane', 'Next lane'], uk: ['Ваша смуга', 'Сусідня смуга'] },
  unit: { en: 'km/h', uk: 'км/год' }, span: 120, laneH: 200, carW: 26,
  legend: { en: 'Red: a jam, 10 km/h · green: freer, 50 km/h', uk: 'Червоне: затор, 10 км/год · зелене: вільніше, 50 км/год' } };

export default makeShort({
  format: 'puzzle',
  voices: LIBRARY,
  tint: '#E6DCBC', tintSoft: '#F0EBDD', accent: '#2A6FD1', introTint: '#8DB8FF',
  intro: { en: 'The next lane', uk: 'Сусідня смуга' },
  url: { en: 'mathparadoxes.com/blog/road-paradoxes', uk: 'mathparadoxes.com/uk/blog/road-paradoxes' },
  cover: { beat: 1, at: .8, crop: [620, 1350], hook: { en: 'Is the next lane *really faster?*', uk: 'Сусідня смуга *справді швидша?*' } },
  beats: [
    { say: { en: 'You’re stuck in traffic — and the next lane passes you. Again. And again.',
             uk: 'Ви стоїте в заторі — а сусідня смуга вас обганяє. Знову. І знову.' },
      show: { clip: TAXI, title: { en: 'Why does the next lane always win?', uk: 'Чому сусідня смуга завжди виграє?' } } },
    { say: { en: 'Here’s the catch: on average, both lanes are equally fast. The same jams, the same free stretches — just shifted.',
             uk: 'Але от у чому річ: у середньому обидві смуги однаково швидкі. Ті самі затори, ті самі вільні ділянки — просто зі зсувом.' },
      show: { title: { en: 'Both lanes: the same average speed', uk: 'Обидві смуги: однакова середня швидкість' }, size: 58, visual: LANES } },
    { say: { en: 'So for what share of the time is the next lane faster than yours?',
             uk: 'То яку частку часу сусідня смуга швидша за вашу?' },
      show: { question: { en: 'Equal average speeds. For what share of the time is the next lane faster than yours?',
                          uk: 'Середні швидкості однакові. Яку частку часу сусідня смуга швидша за вашу?' },
        options: { en: ['Less than half', 'Exactly half', 'More than half'], uk: ['Менше половини', 'Рівно половину', 'Більше половини'] },
        countdown: true } },
    { say: { en: 'Hint: count seconds, not metres. How long do you sit in a jam — and how long does a free stretch take?',
             uk: 'Підказка: рахуйте секунди, а не метри. Скільки ви стоїте в заторі — і скільки триває вільна ділянка?' },
      show: { title: { en: 'Hint: count seconds, not metres', uk: 'Підказка: рахуйте секунди, а не метри' }, size: 58, visual: { ...LANES, from: 520 } } },
    { say: { en: 'The answer — and whether changing lanes pays — is in our ten-minute road video. It’s linked right below.',
             uk: 'Відповідь — і чи варто міняти смугу — у нашому десятихвилинному відео про дороги. Посилання — просто під цим відео.' },
      show: { end: { en: 'Equal speeds.\nHow often is the\nnext lane faster?', uk: 'Швидкості однакові.\nЯк часто сусідня\nсмуга швидша?' },
        play: { en: 'Full answer: the road video below, and the article:', uk: 'Відповідь: відео про дороги нижче і стаття:' } } },
  ],
});
