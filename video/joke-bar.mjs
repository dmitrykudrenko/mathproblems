// «Three in a bar» (Троє в барі), «Funny, but true» short №13 (video/jokes.md): the old joke about mathematicians
// ordering ever smaller drinks, with three patrons whose orders are the page's three walkers, then Zeno, then the
// zeno-paradox question. Nobody says how much anyone drinks: that is the page's question. The hint is the page's first.
// Cartoon in the series style (video/style/STYLE.md). Voices: library (LIBRARY), never the clone.
import { makeShort, LIBRARY } from './beats.mjs';

const BAR = phase => ({ kind: 'bar', phase,
  seq: { en: ['1, ½, ¼ …', '1, ¼, 1/9 …', '1, ½, ⅓ …'], uk: ['1, ½, ¼ …', '1, ¼, 1/9 …', '1, ½, ⅓ …'] } });

export default makeShort({
  format: 'joke',
  voices: LIBRARY,
  tint: '#F2EEDB', tintSoft: '#F1EFE6', accent: '#1F6FB2',
  intro: { en: 'Three in a bar', uk: 'Троє в барі' },
  url: { en: 'mathparadoxes.com/zeno-paradox', uk: 'mathparadoxes.com/uk/zeno-paradox' },
  cover: { beat: 2, at: .8, hook: { en: 'A pint, a half, a quarter… *Cut them off?*', uk: 'Кухоль, пів, чверть… *Відрізати?*' } },
  beats: [
    { say: { en: 'Three mathematicians walk into a bar. The first orders a pint. Then half a pint, then a quarter…',
             uk: 'Троє математиків заходять у бар. Перший замовляє кухоль. Потім пів кухля, потім чверть…' },
      show: { visual: BAR('one') } },
    { say: { en: 'The second: a pint, a quarter, a ninth… The third: a pint, a half, a third…',
             uk: 'Другий: кухоль, чверть, дев’ята… Третій: кухоль, половина, третина…' },
      show: { visual: BAR('two') } },
    { say: { en: 'Mister Average, behind the bar, counts on his clipboard: which one to cut off?',
             uk: 'Пан Середній за стійкою рахує на планшеті: кого з них відрізати?' },
      show: { visual: BAR('count') } },
    { say: { en: 'Funny? Zeno puzzled people with this for two and a half thousand years. Achilles runs to where the tortoise was — and it has moved on.',
             uk: 'Смішно? Зенон дві з половиною тисячі років морочив цим голову. Ахілл добігає туди, де була черепаха, а вона вже далі.' },
      show: { title: { en: 'Zeno, 5th century BC', uk: 'Зенон, V ст. до н. е.' }, size: 58,
        visual: { kind: 'achilles', gaps: { en: ['100 m', '10 m', '1 m', '0.1 m', '…'], uk: ['100 м', '10 м', '1 м', '0,1 м', '…'] },
          scale: { en: 'not to scale', uk: 'не в масштабі' } } } },
    { say: { en: 'Three walkers take infinitely many steps, each shorter than the last. A milestone stands ten kilometres away. Who ever passes it?',
             uk: 'Троє мандрівників роблять нескінченно багато кроків, і кожен коротший за попередній. За десять кілометрів стоїть стовп. Хто його колись мине?' },
      show: { question: { en: 'Steps in km. A: 1, ½, ¼, … B: 1, ¼, 1/9, … C: 1, ½, ⅓, … A milestone at 10 km. Who ever passes it?',
                          uk: 'Кроки в км. A: 1, ½, ¼, … B: 1, ¼, 1/9, … C: 1, ½, ⅓, … Стовп за 10 км. Хто колись його мине?' },
        options: { en: ['All three', 'A and C', 'Only C', 'None'], uk: ['Усі троє', 'A і C', 'Лише C', 'Жоден'] },
        countdown: true } },
    { say: { en: 'Hint: look at walker A from the two-kilometre mark. What part of the distance left does each step cover?',
             uk: 'Підказка: подивіться на мандрівника A з позначки два кілометри. Яку частину відстані, що лишилася, проходить кожен крок?' },
      show: { title: { en: 'Hint: walker A, seen from 2 km', uk: 'Підказка: мандрівник A з позначки 2 км' }, size: 58,
        visual: { kind: 'ruler', km: { en: 'km', uk: 'км' }, who: { en: 'A', uk: 'A' } } } },
    { say: { en: 'Your guess — in the comments. The answer: link in the profile.',
             uk: 'Ваш здогад — у коментарях. Відповідь — за посиланням у профілі.' },
      show: { end: { en: 'Infinitely many steps.\nWho passes\nthe 10 km milestone?', uk: 'Нескінченно багато кроків.\nХто мине\nстовп за 10 км?' },
        play: { en: 'Answer and simulation:', uk: 'Відповідь і симуляція:' } } },
  ],
});
