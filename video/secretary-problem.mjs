// «The secretary problem» (problems/secretary-problem): 100 candidates; the best stopping rule (skip 37, then take
// the first who beats them all) finds the best with 37.1% (checked in Python). Options include it, unmarked.
// The hint is the page's second: let a few go, remember the best of them, take the first who beats that bar;
// the picture skips 6 of 20 bars, not 37%, so the share is not shown.
import { makeShort, LIBRARY } from './beats.mjs';

export default makeShort({
  format: 'puzzle',
  voices: LIBRARY,
  tint: '#E3F1FF', tintSoft: '#ECF2F8', accent: '#1F63C6', introTint: '#6FB0FF',
  intro: { en: 'The secretary problem', uk: 'Задача про секретаря' },
  url: { en: 'mathparadoxes.com/secretary-problem', uk: 'mathparadoxes.com/uk/secretary-problem' },
  cover: { beat: 1, at: .8, hook: { en: '100 candidates, no going back. *Your odds?*', uk: '100 кандидатів, без вороття. *Які шанси?*' } },
  beats: [
    { say: { en: 'You are hiring. A hundred candidates come in random order, one interview each.',
             uk: 'Ви наймаєте працівника. Сто кандидатів приходять у випадковому порядку, кожен на одну співбесіду.' },
      show: { title: { en: '100 candidates, one by one', uk: '100 кандидатів, по одному' },
        visual: { kind: 'candidates', seed: 3 } } },
    { say: { en: 'After each interview, you decide on the spot: hire — or let them go for good. You win only if you hire the very best.',
             uk: 'Після кожної співбесіди вирішуєте одразу: найняти — або відпустити назавжди. Виграш — лише якщо наймете найкращого.' },
      show: { title: { en: 'Hire now, or lose them forever', uk: 'Наймайте зараз або втратите назавжди' },
        visual: { kind: 'candidates', seed: 3, gone: true, caption: { en: 'Only the very best one counts', uk: 'Рахується лише найкращий' } } } },
    { say: { en: 'With the smartest strategy, how often do you hire the best of the hundred?',
             uk: 'З найрозумнішою стратегією як часто ви наймете найкращого зі ста?' },
      show: { question: { en: 'With the smartest strategy, how often do you hire the best of the 100?', uk: 'З найрозумнішою стратегією як часто ви наймете найкращого зі 100?' },
        options: ['1%', '10%', '37%', '70%'], countdown: true } },
    { say: { en: 'Hint: spend the first few candidates only on learning the level. Remember the best of them — then take the first one who beats that bar.',
             uk: 'Підказка: перших кількох кандидатів витратьте лише на те, щоб дізнатися рівень. Запам\'ятайте найкращого з них — і беріть першого, хто його перевершить.' },
      show: { title: { en: 'Hint: let a few go, then set the bar', uk: 'Підказка: відпустіть кількох і поставте планку' }, size: 56,
        visual: { kind: 'candidates', seed: 3, skip: 6, skipLabel: { en: 'just looking', uk: 'лише дивимось' }, barLabel: { en: 'the bar', uk: 'планка' }, hire: { en: 'hire', uk: 'беремо' } } } },
    { say: { en: 'How many should you let go? Try it on our site. The link is in the profile.',
             uk: 'Скількох варто відпустити? Спробуйте на сайті. Посилання — у профілі.' },
      show: { end: { en: 'How many\nshould you\nlet go?', uk: 'Скількох\nварто\nвідпустити?' },
        play: { en: 'Run the interviews yourself:', uk: 'Проведіть співбесіди самі:' } } },
  ],
});
