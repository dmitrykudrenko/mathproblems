// «One nail», a GLOSSARY short told like «Own bomb»: a bonus per nail, then for weight, then Hanoi 1902 and Goodhart's law
// (figures and the definition from glossary/goodhart-law; the curve is the page's toy model). What became of the rats
// stays on the page. Wordless loop opening (loop.mjs); library voices, never the clone.
import { makeShort, LIBRARY } from './beats.mjs';

export default makeShort({
  format: 'word', voices: LIBRARY,
  tint: '#F3EEDC', tintSoft: '#F2EFE6', accent: '#0F8F80',
  intro: { en: 'One nail', uk: 'Один цвях' },
  url: { en: 'mathparadoxes.com/glossary/goodhart-law', uk: 'mathparadoxes.com/uk/glossary/goodhart-law' },
  loop: { hook: 'nail', cover: 3.2 },
  cover: { hook: { en: 'You get what you *pay for*', uk: 'За що платиш, *те й отримаєш*' } },
  beats: [
    { say: { en: '[amused] You get what you pay for. [deadpan] Literally.', uk: '[amused] За що пла́тиш — те й отри́маєш. [deadpan] Буква́льно.' }, show: { hold: 2.6 } },
    { say: { en: 'A boss promised Mister Average a bonus for every nail.', uk: 'Дире́ктор пообіця́в Па́нові Сере́дньому пре́мію за ко́жен цвях.' },
      show: { visual: { kind: 'nails', phase: 'count' } } },
    { say: { en: 'Mister Average makes a million. [mischievously] Each one smaller than a pin.',
             uk: 'Пан Сере́дній ро́бить мільйо́н. [mischievously] Ко́жен дрібні́ший за шпи́льку.' },
      show: { visual: { kind: 'nails', phase: 'tiny' } } },
    { say: { en: '[annoyed] «Fine!» says the boss. «Then I’ll pay by weight!»', uk: '[annoyed] «Га́разд! — ка́же дире́ктор. — То́ді плачу́ за вагу́!»' },
      show: { visual: { kind: 'nails', phase: 'weight', kg: { en: 'kg', uk: 'кг' } } } },
    { say: { en: 'Next day he gets one nail. It weighs a ton. [proudly] «Target met!»', uk: 'Насту́пного дня приво́зять оди́н цвях. Ва́жить то́нну. [proudly] «План ви́конано!»' },
      show: { hold: 3.6, visual: { kind: 'nails', phase: 'giant', line: { en: 'Target met!', uk: 'План виконано!' } } } },
    { say: { en: '[storytelling] In nineteen oh two, a whole city fell for it. Hanoi was fighting rats and paid for every tail. [amazed] One day in June, people brought in twenty thousand.',
             uk: '[storytelling] А в ти́сяча дев’ятсо́т дру́гому на це попа́лося ці́ле мі́сто. Хано́й боро́вся зі щура́ми й плати́в за ко́жен хвіст. [amazed] І одного́ че́рвневого дня лю́ди прине́сли два́дцять ти́сяч.' },
      show: { title: { en: 'Hanoi, 1902: tails per day', uk: 'Ханой, 1902: хвостів за день' }, size: 54,
        visual: { kind: 'tails', n: { en: ['7,442', '20,114'], uk: ['7 442', '20 114'] }, days: { en: ['19 May', '12 June'], uk: ['19 травня', '12 червня'] } } } },
    { say: { en: '[curious] And the rats? What happened to them?', uk: '[curious] А що ста́лося зі щура́ми?' },
      show: { question: { en: 'Pay for every rat tail. What happens to the rats?', uk: 'Платимо за кожен щурячий хвіст. Що станеться зі щурами?' },
        options: { en: ['Almost none left', 'Far fewer', 'A bit fewer', 'No fewer'], uk: ['Майже зникнуть', 'Значно менше', 'Трохи менше', 'Не поменшає'] }, countdown: true } },
    { say: { en: '[warmly] This is Goodhart’s law: when a measure becomes a target, it stops being a good measure. Before you pay for a number, ask: how would I cheat it?',
             uk: '[warmly] Це зако́н Гу́дгарта: коли́ показни́к стає́ мето́ю, він перестає́ бу́ти до́брим показнико́м. Перш ніж плати́ти за число́, спита́йте: а як би я його́ накрути́в?' },
      show: { title: { en: 'Goodhart’s law', uk: 'Закон Гудгарта' }, size: 64,
        visual: { kind: 'gauge', axis: { en: 'bonus for the number (toy model)', uk: 'премія за число (іграшкова модель)' }, up: { en: 'the number', uk: 'число у звіті' }, down: { en: 'the real result', uk: 'справжній результат' } } } },
    { say: { en: 'What they found in Hanoi: link in the profile. [mischievously] And meanwhile…', uk: 'Що знайшли́ в Хано́ї — за посила́нням у про́філі. [mischievously] А тим ча́сом…' },
      show: { end: { en: '20,114 tails\nin one day.\nAnd the rats?', uk: '20 114 хвостів\nза один день.\nА щури?' }, play: { en: 'What they found, and a simulation:', uk: 'Що знайшли, і симуляція:' } } },
  ],
});
