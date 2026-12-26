// «Far from home», a COSTLY MISTAKE short told like «Own bomb»: most accidents happen near home, so he moves; then the
// Collins case (California, page prosecutors-fallacy, «1 in 12 million», reversed in 1968), the page's question, and a
// rule to keep, which is the page's first hint. The answer never appears. Library voices, never the clone.
import { makeShort, LIBRARY } from './beats.mjs';

export default makeShort({
  format: 'cost', voices: LIBRARY,
  tint: '#F3E8E4', tintSoft: '#F2ECEA', accent: '#5B3FD1',
  intro: { en: 'Far from home', uk: 'Подалі від дому' },
  url: { en: 'mathparadoxes.com/prosecutors-fallacy', uk: 'mathparadoxes.com/uk/prosecutors-fallacy' },
  loop: { hook: 'chase', cover: 1.7 },
  cover: { hook: { en: 'Why is he *running?*', uk: 'Чому він *тікає з дому?*' } },
  beats: [
    { say: { en: '[worried] They say most crashes happen close to home. [amused] So this man ran.', uk: '[worried] Ка́жуть, бі́льшість ава́рій стає́ться бі́ля до́му. [amused] Тож цей чолові́к утіка́є.' }, show: {} },
    { say: { en: 'Mister Average packs the car. [curious] «Where to?» asks his neighbour.', uk: 'Пан Сере́дній паку́є маши́ну. [curious] «Ви куди́?» — пита́є сусі́дка.' },
      show: { visual: { kind: 'move', phase: 'where', line: { en: 'Where to?', uk: 'Ви куди?' } } } },
    { say: { en: '[excited] «Far away from home! It’s safer there!»', uk: '[excited] «Пода́лі від до́му! Там безпе́чніше!»' },
      show: { visual: { kind: 'move', phase: 'away', line: { en: 'Far from home!', uk: 'Подалі від дому!' } } } },
    { say: { en: 'He moves in. And then it hits him: [shocked] now this is home!', uk: 'Він переї́хав. І тут до ньо́го дійшло́: [shocked] тепе́р дім — тут!' },
      show: { hold: 3.4, visual: { kind: 'move', phase: 'new', line: { en: 'This is home now!', uk: 'Тепер дім тут!' } } } },
    { say: { en: '[serious] A scary number can fool a court too. In California, an expert told the jury: a chance match is one in twelve million. The couple was convicted. Later, the verdict was thrown out.',
             uk: '[serious] Гучне́ число́ мо́же зби́ти й суд. У Каліфо́рнії експе́рт сказа́в прися́жним: шанс випадко́вого збі́гу — оди́н на двана́дцять мільйо́нів. Подру́жжя засуди́ли. Пізні́ше ви́рок скасува́ли.' },
      show: { title: { en: 'The Collins case, California', uk: 'Справа Коллінзів, Каліфорнія' }, size: 54,
        visual: { kind: 'court', odds: { en: '1 in 12,000,000', uk: '1 на 12 000 000' }, note: { en: 'a random couple fits', uk: 'випадкова пара підходить' }, stamp: { en: 'REVERSED 1968', uk: 'СКАСОВАНО 1968' } } } },
    { say: { en: '[curious] Now you are the judge. The blood at the scene matches. So does one adult in ten thousand, and the city has half a million. How likely is he innocent?',
             uk: '[curious] Тепе́р суддя́ — ви. Кров з мі́сця краді́жки збі́глася. Так збіга́ється оди́н доро́слий із десяти́ ти́сяч, а в мі́сті їх п’ятсо́т ти́сяч. Наскі́льки ймові́рно, що він неви́нний?' },
      show: { question: { en: '1 adult in 10,000 matches. City: 500,000. No other evidence. How likely is he innocent?',
                          uk: 'Збіг: 1 дорослий із 10 000. У місті 500 000 дорослих. Інших доказів немає. Наскільки ймовірно, що він невинний?' },
        options: { en: ['Under 10%', 'About 50%', '60–90%', 'Over 90%'], uk: ['До 10%', 'Близько 50%', '60–90%', 'Понад 90%'] }, countdown: true } },
    { say: { en: '[warmly] A rule to keep: when someone says «one in a million», ask: out of how many?',
             uk: '[warmly] Пра́вило на щоде́нь: чу́єте «оди́н на мільйо́н» — спита́йте: а зі скілько́х?' },
      show: { title: { en: 'One question to ask', uk: 'Одне запитання' }, size: 62,
        visual: { kind: 'outof', a: { en: '1 in a million', uk: '1 на мільйон' }, b: { en: 'out of how many?', uk: 'а зі скількох?' } } } },
    { say: { en: 'Write your verdict. The answer: link in the profile. [mischievously] And while you think…',
             uk: 'Напиші́ть свій ви́рок. Ві́дповідь — за посила́нням у про́філі. [mischievously] А по́ки ду́маєте…' },
      show: { end: { en: 'The blood matches.\nHow likely is he\ninnocent?', uk: 'Кров збіглася.\nНаскільки ймовірно,\nщо він невинний?' }, play: { en: 'Answer and simulation:', uk: 'Відповідь і симуляція:' } } },
  ],
});
