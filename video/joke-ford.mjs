// «The ford» (Брід), the first «Funny, but true» short (video/jokes.md №1, the pitch in jokes-pitch.html): the old joke
// about the man who drowned in a river half a metre deep on average, then the true story, then the
// flaw-of-averages question. The answer (1/32 ≈ 3%) never appears; the hint is the page's own first hint.
// The sketch beats (0–2) are a drawn cartoon until the scene is filmed: then each takes show.clip.
// True story, checked 2026-12-19: Gilbert S. Daniels, «The "Average Man"?» (1952), on the 1950 USAF anthropometric
// survey of 4,063 flying personnel: after ten measurements no one was in the average range on all ten. The survey
// was to size cockpits for the average pilot. The pilots picture is schematic until its final zero.
// Pond: depth profile in visuals-jokes.mjs matches the sign (0.1 m shelf, 2 m channel, 0.5 m mean).
// Voices: library (LIBRARY), never the clone.
import { makeShort, LIBRARY } from './beats.mjs';

const POND = phase => ({
  kind: 'pond', phase,
  sign: { en: ['AVERAGE DEPTH', '0.5 m'], uk: ['СЕРЕДНЯ ГЛИБИНА', '0,5 м'] },
  labels: { en: { mean: 'average 0.5 m', shelf: '10 cm here', deep: '2 m here' },
            uk: { mean: 'середня 0,5 м', shelf: 'тут 10 см', deep: 'тут 2 м' } },
});
const TEAMS = hint => ({ kind: 'teams', hint, team: { en: 'Team', uk: 'Команда' }, axis: { en: 'weeks to finish', uk: 'тижнів до кінця' },
  avg: { en: 'average 10', uk: 'у середньому 10' }, launch: { en: 'launch', uk: 'запуск' } });

export default makeShort({
  format: 'joke',
  voices: LIBRARY,
  tint: '#F6E0CF', tintSoft: '#F5EDE6', accent: '#1F6FB2',
  intro: { en: 'The ford', uk: 'Брід' },
  url: { en: 'mathparadoxes.com/flaw-of-averages', uk: 'mathparadoxes.com/uk/flaw-of-averages' },
  cover: { beat: 0, at: .8, hook: { en: 'Average depth 0.5 m. *Safe to wade?*', uk: 'Середня глибина 0,5 м. *Можна вбрід?*' } },
  beats: [
    { say: { en: 'Mister Average trusts one number. The sign: average depth, half a metre.',
             uk: 'Пан Середній довіряє одному числу. На табличці: середня глибина — пів метра.' },
      show: { visual: POND('sign') } },
    { say: { en: 'So he rolls up his trousers… and wades in.',
             uk: 'Тож він закочує штани… і заходить у воду.' },
      show: { visual: { ...POND('wade'), cues: [[3.45 / 6.6, 'pop', 0]] }, hold: 6.2 } },
    { say: { en: 'Ten centimetres at the edge. Two metres in the middle.',
             uk: 'Біля берега — десять сантиметрів. Посередині — два метри.' },
      show: { title: { en: '«Average…»', uk: '«Середня…»' }, size: 64, visual: POND('section') } },
    { say: { en: 'Funny? In nineteen fifty the US Air Force measured over four thousand pilots for an average cockpit.',
             uk: 'Смішно? У п’ятдесятому ВПС США обміряли понад чотири тисячі пілотів — під середню кабіну.' },
      show: { title: { en: '1950: cockpits for the average pilot', uk: '1950: кабіна для середнього пілота' }, size: 58,
        visual: { kind: 'pilots', count: { en: '4,063 pilots', uk: '4 063 пілоти' }, note: { en: 'US Air Force survey, 1950', uk: 'обмір ВПС США, 1950' } } } },
    { say: { en: 'Ten body measurements. How many were average on all ten? Not one.',
             uk: 'Десять мірок тіла. Скільки з них були середніми за всіма десятьма? Жодного.' },
      show: { title: { en: 'Average on all ten measurements', uk: 'Середні за всіма десятьма мірками' }, size: 58, hold: 6,
        visual: { kind: 'pilots', filter: true, ticks: { en: 'measurements (schematic)', uk: 'мірки (схема)' },
          zero: { en: 'pilots average on all ten', uk: 'пілотів, середніх за всіма десятьма' } } } },
    { say: { en: 'Business does it with deadlines. Five teams, ten weeks each on average. Launch when the last is done.',
             uk: 'У бізнесі так само з термінами. П’ять команд, кожна працює в середньому десять тижнів. Запуск буде, коли закінчить остання команда.' },
      show: { title: { en: '5 teams, 10 weeks on average', uk: '5 команд, кожна в середньому 10 тижнів' }, size: 58, visual: TEAMS(false) } },
    { say: { en: 'What’s the chance you launch within ten weeks?',
             uk: 'Який шанс запуститися за десять тижнів?' },
      show: { question: { en: 'Each team takes 6–14 weeks, 10 on average. Launch when the last of five is done. The chance to launch within 10 weeks?',
                          uk: 'Кожна з п’яти команд працює 6–14 тижнів, у середньому 10. Запуск буде, коли закінчить остання команда. Який шанс запуститися за 10 тижнів?' },
        options: { en: ['A few per cent', 'About 1 in 10', 'About a third', 'About half'],
                   uk: ['Кілька відсотків', 'Близько 1 з 10', 'Близько третини', 'Близько половини'] },
        countdown: true } },
    { say: { en: 'Hint: the launch doesn’t wait for the average team. Which team does it wait for?',
             uk: 'Підказка: запуск не чекає на середню команду. На яку команду він чекає?' },
      show: { title: { en: 'Hint: which team does the launch wait for?', uk: 'Підказка: на яку команду чекає запуск?' }, size: 58, visual: TEAMS(true) } },
    { say: { en: 'Your guess — in the comments. The answer: link in the profile.',
             uk: 'Ваш здогад — у коментарях. Відповідь — за посиланням у профілі.' },
      show: { end: { en: '10 weeks on average.\nWhat’s the chance\nto launch on time?', uk: 'У середньому 10 тижнів.\nЯкий шанс\nзапуститися вчасно?' },
        play: { en: 'Answer and simulation:', uk: 'Відповідь і симуляція:' } } },
  ],
});
