// «How to call a bus», a TRY IT short told like «Own bomb»: the bus comes when you leave for coffee, so the whole stop
// sends him for one; then three gaps that average ten minutes (the page's hint: 2, 3 and 25), the inspection-paradox
// question, and the page's own experiment, «Your stop». The answer never appears. Library voices, never the clone.
import { makeShort, LIBRARY } from './beats.mjs';

export default makeShort({
  format: 'try', voices: LIBRARY,
  tint: '#FCEFC7', tintSoft: '#F6F0DD', accent: '#3D8B1F',
  intro: { en: 'How to call a bus', uk: 'Як викликати автобус' },
  url: { en: 'mathparadoxes.com/inspection-paradox', uk: 'mathparadoxes.com/uk/inspection-paradox' },
  loop: { hook: 'remote', cover: .9 },
  cover: { hook: { en: 'You get a coffee… *and*', uk: 'Щойно взяв *каву…*' } },
  beats: [
    { say: { en: '[amused] The moment you get a coffee, the bus comes. [exasperated] Every single time.', uk: '[amused] Що́йно ві́зьмеш ка́ву — приї́де авто́бус. [exasperated] Щора́зу.' }, show: { hold: 2.8 } },
    { say: { en: '[bored] Mister Average waits ten minutes. Twenty. [sighs] Nothing.', uk: '[bored] Пан Сере́дній чека́є де́сять хвили́н. Два́дцять. [sighs] Нічо́го.' },
      show: { visual: { kind: 'stop', phase: 'wait' } } },
    { say: { en: 'He leaves to get a coffee… [surprised] and there’s the bus! [disappointed] And there it goes.', uk: 'Відхо́дить по ка́ву… [surprised] і ось він, авто́бус! [disappointed] І пої́хав.' },
      show: { hold: 4, visual: { kind: 'stop', phase: 'leave' } } },
    { say: { en: '[mischievously] Next morning the whole stop begs him: [pleading] «Go get a coffee! We’re late!»', uk: '[mischievously] Насту́пного ра́нку вся зупи́нка про́сить: [pleading] «Іді́ть по ка́ву! Ми запі́знюємося!»' },
      show: { visual: { kind: 'stop', phase: 'late', lines: { en: ['Go get a coffee!', 'We’re late!'], uk: ['Ідіть по каву!', 'Ми запізнюємось!'] } } } },
    { say: { en: '[warmly] This isn’t bad luck, it’s maths. Buses come unevenly: two minutes, three, then twenty-five. On average, every ten.',
             uk: '[warmly] І це не невезі́ння, а матема́тика. Авто́буси хо́дять нері́вно: дві хвили́ни, три, а то́ді два́дцять п’ять. У сере́дньому — раз на де́сять.' },
      show: { title: { en: 'Every 10 minutes, on average', uk: 'У середньому раз на 10 хвилин' }, size: 54,
        visual: { kind: 'gaps', note: { en: '(2 + 3 + 25) / 3 = 10', uk: '(2 + 3 + 25) / 3 = 10' } } } },
    { say: { en: '[curious] There’s no timetable, and you turn up at a random moment. How long do you wait, on average?',
             uk: '[curious] Ро́зкладу нема́є, ви прихо́дите в дові́льний моме́нт. Скі́льки в сере́дньому чека́тимете?' },
      show: { question: { en: 'A bus every 10 minutes on average, at random gaps. Your average wait?',
                          uk: 'Автобус у середньому раз на 10 хвилин, інтервали випадкові. Ви приходите будь-коли. Скільки в середньому чекатимете?' },
        options: { en: ['Almost nothing', 'About 5 min', 'About 10 min', 'Over 10 min'], uk: ['Майже нічого', 'Близько 5 хв', 'Близько 10 хв', 'Понад 10 хв'] }, countdown: true } },
    { say: { en: '[encouraging] Try it this week: time your next five waits and take the average.', uk: '[encouraging] Засічі́ть п’ять свої́х очі́кувань і пораху́йте сере́днє.' },
      show: { title: { en: 'Time five waits', uk: 'Засічіть п’ять очікувань' }, size: 60, visual: { kind: 'log', min: { en: 'min', uk: 'хв' }, avg: { en: 'average: ?', uk: 'середнє: ?' } } } },
    { say: { en: 'Write your guess. The answer: link in the profile. [mischievously] And while you wait…', uk: 'Напиші́ть здо́гад. Ві́дповідь — за посила́нням у про́філі. [mischievously] А по́ки чека́єте…' },
      show: { end: { en: 'A bus every\n10 minutes.\nHow long is\nyour wait?', uk: 'Автобус раз\nна 10 хвилин.\nСкільки\nчекатимете?' }, play: { en: 'Answer, and check your own stop:', uk: 'Відповідь і перевірка вашої зупинки:' } } },
  ],
});
