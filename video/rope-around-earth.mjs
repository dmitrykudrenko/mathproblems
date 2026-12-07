// «Rope around the Earth» (problems/rope-around-earth): +1 m of rope lifted evenly; the gap is 1/(2π) m ≈ 15.9 cm
// for any sphere (checked in Python). Options follow the page's ant / cat / person scale (a mouse walks under,
// a 25 cm cat only squeezes). The hint is the page's: the same metre round a coin gives the same gap. No number.
import { makeShort, LIBRARY } from './beats.mjs';

export default makeShort({
  format: 'puzzle',
  voices: LIBRARY,
  tint: '#D9F2F5', tintSoft: '#EAF4F5', accent: '#0E7C8C', introTint: '#4CC9D9',
  intro: { en: 'Rope around the Earth', uk: 'Мотузка навколо Землі' },
  url: { en: 'mathparadoxes.com/rope-around-earth', uk: 'mathparadoxes.com/uk/rope-around-earth' },
  cover: { beat: 1, at: .9, hook: { en: 'One extra metre. *How big is the gap?*', uk: 'Один зайвий метр. *Яка щілина?*' } },
  beats: [
    { say: { en: 'A rope is tied tightly around the Earth, along the equator — forty thousand kilometres long.',
             uk: 'Мотузку туго обв\'язали навколо Землі по екватору — сорок тисяч кілометрів.' },
      show: { title: { en: 'A rope around the equator', uk: 'Мотузка навколо екватора' },
        visual: { kind: 'rope', label: { en: '40,075 km', uk: '40 075 км' } } } },
    { say: { en: 'Now we add just one metre of rope — and lift it evenly, the same height all around.',
             uk: 'Тепер додаємо лише один метр — і піднімаємо мотузку рівномірно, на однакову висоту всюди.' },
      show: { title: { en: 'One more metre, lifted evenly', uk: 'Ще один метр, піднятий рівномірно' },
        visual: { kind: 'rope', lift: true, label: { en: '40,075 km + 1 m', uk: '40 075 км + 1 м' } } } },
    { say: { en: 'How big is the gap under the rope? Who could get under it?',
             uk: 'Якою буде щілина під мотузкою? Хто під нею пролізе?' },
      show: { question: { en: 'How big is the gap under the rope? Who could get under it?', uk: 'Якою буде щілина під мотузкою? Хто під нею пролізе?' },
        options: { en: ['Not even a hair', 'An ant', 'A mouse', 'A person'], uk: ['Навіть волосина ні', 'Мураха', 'Миша', 'Людина'] }, countdown: true } },
    { say: { en: 'Hint: forget the forty thousand kilometres. Add one metre to a rope around a coin — the gap comes out exactly the same.',
             uk: 'Підказка: забудьте про сорок тисяч кілометрів. Додайте метр до мотузки навколо монети — щілина вийде точно така сама.' },
      show: { title: { en: 'Hint: the size of the Earth cancels out', uk: 'Підказка: розмір Землі скорочується' }, size: 56,
        visual: { kind: 'rope', mode: 'both', coin: { en: 'A coin', uk: 'Монета' }, earth: { en: 'The Earth', uk: 'Земля' }, plus: { en: '+1 m each: the same gap', uk: '+1 м кожній: та сама щілина' } } } },
    { say: { en: 'Work out the gap, then check it on our site. The link is in the profile.',
             uk: 'Порахуйте щілину й перевірте себе на сайті. Посилання — у профілі.' },
      show: { end: { en: 'A coin or the Earth:\nthe same gap.\nHow big is it?', uk: 'Монета чи Земля:\nщілина та сама.\nЯка вона?' },
        play: { en: 'Lift the rope yourself:', uk: 'Підніміть мотузку самі:' } } },
  ],
});
