// «Ramp lights» (blog/road-paradoxes, part 4), a short that leads to the long road video
// (YouTube M0oLUODw4BE, set as the short's related video). A true story with a guess; the outcome stays in the
// long video and the article.
// Facts as in the article and the long video: Minneapolis–St Paul, autumn 2000, all 430 ramp meters switched off
// for several weeks (Cambridge Systematics, «Twin Cities Ramp Meter Evaluation», 2001). The hint is the article's
// own: near Toronto the flow through a bottleneck dropped about 10% once a queue had formed — the mechanism, not
// the Minneapolis result.
// Footage: Pexels 6733154 (an on-ramp joins the motorway), 14359967 (a dense motorway). Voices: library (LIBRARY).
import { makeShort, LIBRARY } from './beats.mjs';

const P = (id, at, len, label, x = .5) => ({ box: 'iw:ih:0:0', src: `pexels/${id}.mp4`, at, len, x, label });
const RAMP = P(6733154, 2, 3.5, 'a curving on-ramp joins the motorway');
const DENSE = P(14359967, 1, 3.5, 'a dense motorway, all lanes crawling');

export default makeShort({
  format: 'puzzle',
  voices: LIBRARY,
  tint: '#E6DCBC', tintSoft: '#F0EBDD', accent: '#2A6FD1', introTint: '#8DB8FF',
  intro: { en: 'Ramp lights', uk: 'Світлофори на в’їздах' },
  url: { en: 'mathparadoxes.com/blog/road-paradoxes', uk: 'mathparadoxes.com/uk/blog/road-paradoxes' },
  cover: { beat: 0, at: .9, crop: [880, 1560], hook: { en: '430 ramp lights off. *Faster or slower?*', uk: '430 світлофорів вимкнули. *Швидше чи повільніше?*' } },
  beats: [
    { say: { en: 'Minneapolis, autumn two thousand. The city switches off all four hundred and thirty traffic lights on its motorway on-ramps.',
             uk: 'Міннеаполіс, осінь двохтисячного. Місто вимикає всі чотириста тридцять світлофорів на в’їздах на автостради.' },
      show: { clip: RAMP, title: { en: '430 ramp lights, switched off for weeks', uk: '430 світлофорів на в’їздах вимкнули на тижні' },
        sub: { en: 'Minneapolis–St Paul, autumn 2000', uk: 'Міннеаполіс — Сент-Пол, осінь 2000' } } },
    { say: { en: 'Drivers hated waiting at them. Now nobody waits on the ramps at all — everyone goes straight in.',
             uk: 'Водії ненавиділи на них чекати. Тепер на в’їздах не чекає ніхто — всі заїжджають одразу.' },
      show: { clip: DENSE, title: { en: 'No more waiting on the ramps', uk: 'На в’їздах більше ніхто не чекає' } } },
    { say: { en: 'So — did the motorways get faster, or slower?',
             uk: 'То що — автостради стали швидшими чи повільнішими?' },
      show: { question: { en: 'With the ramp lights off, did trips on the motorways get faster or slower?',
                          uk: 'Без світлофорів на в’їздах поїздки автострадами стали швидшими чи повільнішими?' },
        options: { en: ['Faster', 'About the same', 'Slower'], uk: ['Швидшими', 'Приблизно так само', 'Повільнішими'] },
        countdown: true } },
    { say: { en: 'Hint: near Toronto, once a queue had formed at a bottleneck, the road carried about ten percent fewer cars.',
             uk: 'Підказка: біля Торонто, щойно на вузькому місці з’являлася черга, дорога пропускала приблизно на десять відсотків менше машин.' },
      show: { stat: '−10%', label: { en: 'cars per hour through a bottleneck once a queue forms', uk: 'машин за годину через вузьке місце, щойно з’являється черга' },
        source: { en: 'Motorways near Toronto', uk: 'Автостради біля Торонто' } } },
    { say: { en: 'What happened in Minneapolis is in our ten-minute road video. It’s linked right below.',
             uk: 'Що сталося в Міннеаполісі — у нашому десятихвилинному відео про дороги. Посилання — просто під цим відео.' },
      show: { end: { en: 'Ramp lights off.\nFaster or slower?', uk: 'Світлофори вимкнули.\nШвидше чи повільніше?' },
        play: { en: 'Full answer: the road video below, and the article:', uk: 'Відповідь: відео про дороги нижче і стаття:' } } },
  ],
});
