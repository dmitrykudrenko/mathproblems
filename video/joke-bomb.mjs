// «Own bomb» (Своя бомба), «Funny, but true» short №4 (video/jokes.md): the old joke about the man who flies with his own
// bomb, because two on one plane are far less likely, then Monte Carlo 1913, then the coin-streaks question.
// The answer (the longest run in 100 flips is usually 6 or 7) never appears; the hint is the page's first hint.
// True story, as on the page (problems/coin-streaks, fact «Monte Carlo, 18 August 1913»): black came up 26 times in
// a row, gamblers bet more and more on red and lost millions. Popular retellings, no primary record (checked 2026-12-19).
// Every Ukrainian spoken word of two or more syllables carries its stress mark (README «Ukrainian stress»).
// Loops: the last line («and while you think…») runs into the first one, the last frame is the first (loop.mjs).
// Cartoon in the series style (video/style/STYLE.md). Voices: library (LIBRARY), never the clone.
import { makeShort, LIBRARY } from './beats.mjs';

export default makeShort({
  format: 'joke',
  voices: LIBRARY,
  tint: '#E5EEF0', tintSoft: '#E9EEF2', accent: '#1F6FB2',
  intro: { en: 'Own bomb', uk: 'Своя бомба' },
  url: { en: 'mathparadoxes.com/coin-streaks', uk: 'mathparadoxes.com/uk/coin-streaks' },
  loop: 'bomb',
  cover: { hook: { en: 'His own bomb. *Why?*', uk: 'Своя бомба. *Навіщо?*' } },
  // The whole joke in order, cause first: he is afraid → asks → the odds calm him → so he brings a bomb. Every line is
  // named by the narrator or sits in a balloon at the speaker, so nobody has to guess who is talking.
  beats: [
    { say: { en: 'Mister Average is afraid to fly: what if there’s a bomb?',
             uk: 'Пан Сере́дній бої́ться літа́ти. А ра́птом у літаку́ бо́мба?' },
      show: { visual: { kind: 'airport', phase: 'fear' } } },
    { say: { en: 'His neighbour says: «The chance is one in a million.»',
             uk: 'Сусі́дка заспоко́ює: «Шанс — оди́н на мільйо́н».' },
      show: { visual: { kind: 'airport', phase: 'million', line: { en: '1 in a million', uk: '1 на мільйон' } } } },
    { say: { en: '«And two bombs at once?» he asks.', uk: '«А дві бо́мби одра́зу?» — пита́є він.' },
      show: { visual: { kind: 'airport', phase: 'two' } } },
    { say: { en: '«One in a trillion!» Now he feels safe.', uk: '«Оди́н на трильйо́н!» І Пан Сере́дній заспоко́ївся.' },
      show: { visual: { kind: 'airport', phase: 'trillion', line: { en: '1 in a trillion', uk: '1 на трильйон' } } } },
    { say: { en: 'Next day, a guard opens his suitcase. Inside is a bomb!',
             uk: 'Насту́пного дня охоро́нець в аеропорту́ відкрива́є його́ валі́зу. А там бо́мба!' },
      show: { visual: { kind: 'airport', phase: 'found' } } },
    { say: { en: '«Relax, it’s mine,» he says. «Now there won’t be a second one!»',
             uk: '«Спокі́йно, це моя́, — ка́же Пан Сере́дній. — Тепе́р дру́гої то́чно не бу́де!»' },
      show: { visual: { kind: 'airport', phase: 'mine', lines: { en: ['Relax, it’s mine.', 'No second one now!'], uk: ['Спокійно, це моя.', 'Другої не буде!'] } } } },
    { say: { en: 'Funny? Monte Carlo, nineteen thirteen: twenty-six blacks in a row. People lost millions on red, because it was «due».',
             uk: 'Смі́шно? Мо́нте-Ка́рло, ти́сяча дев’ятсо́т трина́дцятий: чо́рне ви́пало два́дцять шість разі́в по́спіль. Лю́ди програ́ли мільйо́ни на черво́ному, бо воно́ ж «ма́ло» ви́пасти.' },
      show: { title: { en: 'Monte Carlo, 1913', uk: 'Монте-Карло, 1913' }, size: 58,
        visual: { kind: 'roulette', run: 26, board: { en: 'results', uk: 'результати' } } } },
    { say: { en: 'But a wheel has no memory. Neither does a coin. Flip it a hundred times: how long is the longest run of one side?',
             uk: 'Але́ ко́лесо нічо́го не пам’ята́є. І моне́та теж. Підки́ньте її́ сто разі́в. Яко́ю бу́де найдо́вша се́рія одна́кових сторі́н?' },
      show: { question: { en: 'A fair coin, 100 flips. How long is the longest run of one side, typically?',
                          uk: 'Чесна монета, 100 кидків. Якою зазвичай буває найдовша серія однакових сторін?' },
        options: { en: ['3 or fewer', '4–5', '6–7', '8 or more'], uk: ['3 або менше', '4–5', '6–7', '8 або більше'] },
        countdown: true } },
    { say: { en: 'Hint: real flips clump into runs, heads or tails.',
             uk: 'Підка́зка: спра́вжні кидки́ злипа́ються в се́рії, і орли́, і ре́шки.' },
      show: { title: { en: 'Hint: real flips clump', uk: 'Підказка: справжні кидки злипаються' }, size: 58,
        visual: { kind: 'coins', faces: { en: ['H', 'T'], uk: ['О', 'Р'] }, note: { en: '20 real flips, not 100', uk: '20 справжніх кидків, а не 100' } } } },
    { say: { en: 'Write your guess. The answer: link in the profile. And while you think…',
             uk: 'Напиші́ть здо́гад. Ві́дповідь — за посила́нням у про́філі. А по́ки ду́маєте…' },
      show: { end: { en: '100 flips.\nHow long is\nthe longest run?', uk: '100 кидків.\nЯкою буде\nнайдовша серія?' },
        play: { en: 'Answer and simulation:', uk: 'Відповідь і симуляція:' } } },
  ],
});
