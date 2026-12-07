// «The potato paradox» (problems/potato-paradox): 100 kg at 99% water dries to 98% water; the dry 1 kg is then 2%,
// so 50 kg (checked in Python). The hint is the page's first: find what stayed the same overnight (the dry square);
// no square disappears on screen, so the 50 is not shown.
import { makeShort, LIBRARY } from './beats.mjs';

export default makeShort({
  format: 'puzzle',
  voices: LIBRARY,
  tint: '#EEE6D3', tintSoft: '#F3EFE6', accent: '#A0561A', introTint: '#E8A25A',
  intro: { en: 'The potato paradox', uk: 'Парадокс картоплі' },
  url: { en: 'mathparadoxes.com/potato-paradox', uk: 'mathparadoxes.com/uk/potato-paradox' },
  cover: { beat: 1, at: .7, hook: { en: '99% water, then 98%. *How heavy now?*', uk: '99% води, потім 98%. *Скільки важить?*' } },
  beats: [
    { say: { en: 'A hundred kilos of potatoes. Ninety-nine percent of that is water.',
             uk: 'Сто кілограмів картоплі. Дев\'яносто дев\'ять відсотків — це вода.' },
      show: { title: { en: '100 kg of potatoes, 99% water', uk: '100 кг картоплі, 99% води' },
        visual: { kind: 'potato', label: { en: '99 squares of water · 1 of dry matter', uk: '99 клітинок води · 1 сухої речовини' } } } },
    { say: { en: 'The sack spends a night outside, and some of the water evaporates. In the morning, the potatoes are ninety-eight percent water.',
             uk: 'Мішок ночує надворі, і частина води випаровується. Уранці вода — дев\'яносто вісім відсотків.' },
      show: { title: { en: 'One night outside: now 98% water', uk: 'Ніч надворі: тепер 98% води' },
        visual: { kind: 'potato', steam: true, label: { en: 'Water: 99% → 98%', uk: 'Вода: 99% → 98%' } } } },
    { say: { en: 'How much do the potatoes weigh now?',
             uk: 'Скільки тепер важить картопля?' },
      show: { question: { en: 'How much do the potatoes weigh now?', uk: 'Скільки тепер важить картопля?' },
        options: { en: ['99 kg', '98 kg', '90 kg', '50 kg'], uk: ['99 кг', '98 кг', '90 кг', '50 кг'] }, countdown: true } },
    { say: { en: 'Hint: don\'t watch the water — it changes. Find what stayed the same overnight, and ask what share of the sack it is in the morning.',
             uk: 'Підказка: не стежте за водою — вона змінюється. Знайдіть те, що за ніч не змінилося, і спитайте, яку частку мішка воно становить уранці.' },
      show: { title: { en: 'Hint: what stayed the same overnight?', uk: 'Підказка: що за ніч не змінилося?' }, size: 56,
        visual: { kind: 'potato', dry: true, label: { en: 'Dry matter: 1 kg in the evening, 1 kg in the morning', uk: 'Суха речовина: 1 кг увечері, 1 кг уранці' } } } },
    { say: { en: 'Dry the potatoes yourself on our site. The link is in the profile.',
             uk: 'Висушіть картоплю самі на сайті. Посилання — у профілі.' },
      show: { end: { en: '99% water, then 98%.\nHow heavy is\nthe sack now?', uk: '99% води, потім 98%.\nСкільки тепер\nважить мішок?' },
        play: { en: 'Dry the potatoes yourself:', uk: 'Висушіть картоплю самі:' } } },
  ],
});
