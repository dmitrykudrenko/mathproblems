// «Boy or girl» (problems/two-children), version A only: two children, at least one is a boy; P(two boys) = 1/3
// (checked in Python). The hint is the page's first and second: don't think about «the other child», write out
// the four families; the short shows the four but does not cross any out. Versions B and C stay on the site.
import { makeShort, LIBRARY } from './beats.mjs';

const LETTERS = { en: { b: 'B', g: 'G' }, uk: { b: 'Х', g: 'Д' } };

export default makeShort({
  format: 'puzzle',
  voices: LIBRARY,
  tint: '#FCE4EC', tintSoft: '#F7EDF1', accent: '#C2185B', introTint: '#FF6FA3',
  intro: { en: 'Boy or girl', uk: 'Хлопчик чи дівчинка' },
  url: { en: 'mathparadoxes.com/two-children', uk: 'mathparadoxes.com/uk/two-children' },
  cover: { beat: 1, at: .9, hook: { en: 'At least one is a boy. *Both boys?*', uk: 'Принаймні один хлопчик. *А обоє?*' } },
  beats: [
    { say: { en: 'New neighbours move in next door. They have two children.',
             uk: 'По сусідству оселилася нова родина. У них двоє дітей.' },
      show: { title: { en: 'New neighbours, two children', uk: 'Нові сусіди, двоє дітей' },
        visual: { kind: 'families', pair: ['u', 'u'], letters: LETTERS } } },
    { say: { en: 'You learn just one thing: at least one of them is a boy.',
             uk: 'Ви дізнаєтесь лише одне: принаймні одна дитина — хлопчик.' },
      show: { title: { en: 'At least one of them is a boy', uk: 'Принаймні одна дитина — хлопчик' },
        visual: { kind: 'families', pair: ['b', 'u'], letters: LETTERS } } },
    { say: { en: 'What is the chance that both children are boys?',
             uk: 'Яка ймовірність, що обоє — хлопчики?' },
      show: { question: { en: 'What is the chance that both children are boys?', uk: 'Яка ймовірність, що обоє — хлопчики?' },
        options: ['1/2', '1/3', '1/4', '2/3'], countdown: true } },
    { say: { en: 'Hint: don\'t think about «the other child». The sentence never says which one is the boy. Write out every family with two children instead.',
             uk: 'Підказка: не думайте про «другу дитину». Речення не каже, котра з них хлопчик. Краще випишіть усі сім\'ї з двома дітьми.' },
      show: { title: { en: 'Hint: count whole families, older child first', uk: 'Підказка: рахуйте цілі сім\'ї, старша дитина перша' }, size: 54,
        visual: { kind: 'families', letters: LETTERS, caption: { en: 'Four equally likely families. Which ones fit the sentence?', uk: 'Чотири рівноймовірні сім\'ї. Які з них підходять під речення?' } } } },
    { say: { en: 'On the site there are two more versions — one with a boy born on a Tuesday. The link is in the profile.',
             uk: 'На сайті є ще дві версії — і одна з хлопчиком, народженим у вівторок. Посилання — у профілі.' },
      show: { end: { en: 'And if the boy\nwas born\non a Tuesday?', uk: 'А якщо хлопчик\nнародився\nу вівторок?' },
        play: { en: 'Three versions, three answers:', uk: 'Три версії, три відповіді:' } } },
  ],
});
