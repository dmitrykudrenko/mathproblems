// «Survivorship bias» (problems/survivorship-bias): the page's squadron, holes per 100 on returning planes
// 42 fuselage / 40 wings / 10 tail / 4 engines / 4 cockpit, armour for two parts; options are the page's four.
// The hint is the page's: holes are counted only on the planes that came back. A puzzle, not a TRUE STORY:
// the numbers are the page's model, not Wald's data.
import { makeShort, LIBRARY } from './beats.mjs';

// labels next to their parts on the big plane: [label, holes, x, y relative to the plane's centre]
const COUNTS = {
  en: [['Fuselage', 42, 330, 140], ['Wings', 40, 200, -110], ['Tail', 10, 540, 300], ['Engines', 4, 880, -110], ['Cockpit', 4, 540, -330]],
  uk: [['Фюзеляж', 42, 330, 140], ['Крила', 40, 200, -110], ['Хвіст', 10, 540, 300], ['Двигуни', 4, 880, -110], ['Кабіна', 4, 540, -330]],
};

export default makeShort({
  format: 'puzzle',
  voices: LIBRARY,
  tint: '#DCE6E1', tintSoft: '#EAEFEC', accent: '#B23A2E', introTint: '#E8735F',
  intro: { en: 'Where to put the armour', uk: 'Куди ставити броню' },
  url: { en: 'mathparadoxes.com/survivorship-bias', uk: 'mathparadoxes.com/uk/survivorship-bias' },
  cover: { beat: 1, at: .9, hook: { en: 'Armour for two parts. *Which two?*', uk: 'Броня на дві частини. *На які?*' } },
  beats: [
    { say: { en: 'World War Two. Bombers come back from every raid full of bullet holes.',
             uk: 'Друга світова. Бомбардувальники повертаються з кожного вильоту в дірках від куль.' },
      show: { title: { en: 'Bombers come back full of holes', uk: 'Бомбардувальники повертаються в дірках' },
        visual: { kind: 'plane' } } },
    { say: { en: 'Out of every hundred holes: forty-two in the fuselage, forty in the wings, ten in the tail — and just four on the engines, and four in the cockpit.',
             uk: 'Зі ста дірок: сорок дві — у фюзеляжі, сорок — у крилах, десять — у хвості, і лише по чотири — на двигунах і в кабіні.' },
      show: { title: { en: 'Holes per 100, by part', uk: 'Дірок на 100, за частинами' },
        visual: { kind: 'plane', counts: COUNTS } } },
    { say: { en: 'There is armour for only two parts. Where should it go?',
             uk: 'Броні вистачає лише на дві частини. Куди її поставити?' },
      show: { question: { en: 'There is armour for only two parts. Where should it go?', uk: 'Броні вистачає лише на дві частини. Куди її поставити?' },
        options: { en: ['Fuselage and wings', 'Wings and tail', 'Engines and cockpit', 'Evenly everywhere'], uk: ['Фюзеляж і крила', 'Крила і хвіст', 'Двигуни і кабіна', 'Рівномірно всюди'] }, countdown: true } },
    { say: { en: 'Hint: the holes were counted only on the planes that came back.',
             uk: 'Підказка: дірки рахували лише на тих літаках, що повернулися.' },
      show: { title: { en: 'Hint: who was inspected?', uk: 'Підказка: кого оглядали?' }, size: 56,
        visual: { kind: 'plane', sortie: true, lost: { en: 'Did not come back', uk: 'Не повернулися' }, back: { en: 'Only these planes were inspected', uk: 'Оглядали лише ці літаки' } } } },
    { say: { en: 'Place the armour yourself on our site, and see how many planes come home. The link is in the profile.',
             uk: 'Розставте броню самі на сайті — і подивіться, скільки літаків повернеться. Посилання — у профілі.' },
      show: { end: { en: 'Armour for two parts.\nWhich two\nwould you pick?', uk: 'Броня на дві частини.\nЯкі дві\nви оберете?' },
        play: { en: 'Place the armour yourself:', uk: 'Розставте броню самі:' } } },
  ],
});
