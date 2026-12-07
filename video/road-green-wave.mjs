// «The green wave» (blog/road-paradoxes, part 3), a short that leads to the long road video
// (YouTube M0oLUODw4BE, set as the short's related video). Asks, pauses, gives a hint; the answer stays in the
// long video and the article.
// Numbers: road-models.mjs wave — eight lights on 2.8 km, 70 s cycle, 35 s green, a wave set for 50 km/h:
// 50 → 205 s, 0 stops; 70 → 202 s, 4 stops (3 s sooner). Checked again in Python with instant speeds:
// 50 and 70 both arrive at 201.6 s, so "barely any sooner" holds without the acceleration model too.
// The pictures show the wave and the 50 km/h line only; the 70 km/h line (the answer) is in the long video.
// Footage: Pexels 28314270 (a city crossing, the lights green). Voices: library (LIBRARY).
import { makeShort, LIBRARY } from './beats.mjs';

const P = (id, at, len, label, x = .5) => ({ box: 'iw:ih:0:0', src: `pexels/${id}.mp4`, at, len, x, label });
const CITY = P(28314270, 0, 3.5, 'a city crossing, the lights green');
const WAVE = { kind: 'wave', tmax: 300, cars: [{ kmh: 50, hi: true, label: { en: '50 km/h', uk: '50 км/год' } }],
  xlabel: { en: 'time →', uk: 'час →' }, ylabel: { en: 'distance ↑', uk: 'відстань ↑' }, rpad: 190, top: 90, h: 1400 };

export default makeShort({
  format: 'puzzle',
  voices: LIBRARY,
  tint: '#E6DCBC', tintSoft: '#F0EBDD', accent: '#2A6FD1', introTint: '#8DB8FF',
  intro: { en: 'The green wave', uk: 'Зелена хвиля' },
  url: { en: 'mathparadoxes.com/blog/road-paradoxes', uk: 'mathparadoxes.com/uk/blog/road-paradoxes' },
  cover: { beat: 1, at: .9, hook: { en: 'Drive 70 on a 50 wave. *How much sooner?*', uk: '70 на хвилі для 50. *На скільки швидше?*' } },
  beats: [
    { say: { en: 'A long street. Eight traffic lights — and a green wave set for fifty kilometres an hour.',
             uk: 'Довга вулиця. Вісім світлофорів — і зелена хвиля, налаштована на п’ятдесят кілометрів на годину.' },
      show: { clip: CITY, title: { en: '8 lights, a green wave for 50 km/h', uk: '8 світлофорів, зелена хвиля на 50 км/год' } } },
    { say: { en: 'Drive at fifty, and every light turns green just as you arrive. Here it is: rows of green and red, and your car as a line.',
             uk: 'Їдете п’ятдесят — і кожен світлофор вмикає зелений саме тоді, коли ви під’їжджаєте. Ось вона: рядки зеленого й червоного, а ваша машина — лінія.' },
      show: { title: { en: 'At 50: green at every light', uk: 'На 50: зелений на кожному світлофорі' }, size: 58, visual: WAVE } },
    { say: { en: 'But you’re in a hurry. Seventy, all the way. Two point eight kilometres — how much sooner do you reach the end?',
             uk: 'Але ви поспішаєте. Сімдесят, усю дорогу. Два і вісім кілометра — наскільки раніше ви доїдете до кінця?' },
      show: { question: { en: 'You drive 70 instead of 50. How much sooner do you reach the end of the 2.8 km street?',
                          uk: 'Ви їдете 70 замість 50. Наскільки раніше ви доїдете до кінця вулиці в 2,8 км?' },
        options: { en: ['About a minute sooner', 'About 30 seconds sooner', 'Barely any sooner'],
                   uk: ['Приблизно на хвилину', 'Приблизно на 30 секунд', 'Майже не раніше'] },
        countdown: true } },
    { say: { en: 'Hint: at seventy you reach each light before its green does. What happens to you there?',
             uk: 'Підказка: на сімдесяти ви під’їжджаєте до кожного світлофора раніше за зелений. Що з вами там стається?' },
      show: { title: { en: 'Hint: you arrive before the green does', uk: 'Підказка: ви приїжджаєте раніше за зелений' }, size: 58, visual: WAVE } },
    { say: { en: 'The answer is in our ten-minute road video — with what slower drivers pay. It’s linked right below.',
             uk: 'Відповідь — у нашому десятихвилинному відео про дороги, разом із тим, скільки втрачають повільніші. Посилання — просто під цим відео.' },
      show: { end: { en: '70 on a 50 wave.\nHow much sooner?', uk: '70 на хвилі для 50.\nНаскільки раніше?' },
        play: { en: 'Full answer: the road video below, and the article:', uk: 'Відповідь: відео про дороги нижче і стаття:' } } },
  ],
});
