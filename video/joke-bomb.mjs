// «Own bomb» (Своя бомба), «Funny, but true» short №4 (video/jokes.md): the old joke about the man who flies with his own
// bomb, «two bombs on one plane are far less likely», then Monte Carlo 1913, then the coin-streaks question.
// The answer (the longest run in 100 flips is usually 6 or 7) never appears; the hint is the page's first hint.
// True story, as on the page (problems/coin-streaks, fact «Monte Carlo, 18 August 1913»): black came up 26 times in
// a row, gamblers bet more and more on red and lost millions. Popular retellings, no primary record (checked 2026-12-19).
// Cartoon in the series style (video/style/STYLE.md). Voices: library (LIBRARY), never the clone.
import { makeShort, LIBRARY } from './beats.mjs';

export default makeShort({
  format: 'joke',
  voices: LIBRARY,
  tint: '#E5EEF0', tintSoft: '#E9EEF2', accent: '#1F6FB2',
  intro: { en: 'Own bomb', uk: 'Своя бомба' },
  url: { en: 'mathparadoxes.com/coin-streaks', uk: 'mathparadoxes.com/uk/coin-streaks' },
  cover: { beat: 1, at: .8, hook: { en: 'One bomb: 1 in a million. *And two?*', uk: 'Одна бомба: 1 на мільйон. *А дві?*' } },
  beats: [
    { say: { en: 'Mister Average sets off the airport scanner.',
             uk: 'Пан Середній проходить рамку в аеропорту. Вона дзвенить.' },
      show: { visual: { kind: 'airport', phase: 'scan' }, hold: 3.6 } },
    { say: { en: 'In his suitcase — a bomb. «One bomb on a plane: one in a million. Two: one in a trillion. I’m just being careful.»',
             uk: 'У валізі — бомба. «Шанс, що в літаку одна бомба, — один на мільйон. Що дві — один на трильйон. Я просто страхуюся».' },
      show: { visual: { kind: 'airport', phase: 'reveal',
        lines: { en: ['1 bomb: 1 in a million', '2 bombs: 1 in a trillion'], uk: ['1 бомба: 1 на мільйон', '2 бомби: 1 на трильйон'] } } } },
    { say: { en: 'Funny? Monte Carlo, nineteen thirteen: black came up twenty-six times in a row. Gamblers lost millions betting on red. It was «due».',
             uk: 'Смішно? Монте-Карло, тисяча дев’ятсот тринадцятий: чорне випало двадцять шість разів поспіль. Гравці програли мільйони, ставлячи на червоне. Воно ж «мало» випасти.' },
      show: { title: { en: 'Monte Carlo, 18 August 1913', uk: 'Монте-Карло, 18 серпня 1913' }, size: 58,
        visual: { kind: 'roulette', run: 26, board: { en: 'results', uk: 'результати' } } } },
    { say: { en: 'The wheel has no memory, and neither does a coin. Yet a teacher spots invented coin flips at a glance.',
             uk: 'Колесо нічого не пам’ятає, монета теж. Але вчитель з одного погляду бачить, хто вигадав свої підкидання.' },
      show: { title: { en: 'Real flips or invented?', uk: 'Справжні кидки чи вигадані?' }, size: 58,
        visual: { kind: 'sheets', tags: { en: ['A', 'B'], uk: ['А', 'Б'] } } } },
    { say: { en: 'Flip a fair coin a hundred times. How long is the longest run of one side?',
             uk: 'Підкиньте чесну монету сто разів. Якою буде найдовша серія однакових сторін?' },
      show: { question: { en: 'A fair coin, 100 flips. How long is the longest run of one side, typically?',
                          uk: 'Чесна монета, 100 кидків. Якою зазвичай буває найдовша серія однакових сторін?' },
        options: { en: ['3 or fewer', '4–5', '6–7', '8 or more'], uk: ['3 або менше', '4–5', '6–7', '8 або більше'] },
        countdown: true } },
    { say: { en: 'Hint: real flips clump into runs. And runs of either side count, heads or tails.',
             uk: 'Підказка: справжні кидки злипаються в серії. І рахуються серії будь-якої сторони: і орли, і решки.' },
      show: { title: { en: 'Hint: real flips clump', uk: 'Підказка: справжні кидки злипаються' }, size: 58,
        visual: { kind: 'coins', faces: { en: ['H', 'T'], uk: ['О', 'Р'] }, note: { en: '20 real flips, not 100', uk: '20 справжніх кидків, а не 100' } } } },
    { say: { en: 'Your guess — in the comments. The answer: link in the profile.',
             uk: 'Ваш здогад — у коментарях. Відповідь — за посиланням у профілі.' },
      show: { end: { en: '100 flips.\nHow long is\nthe longest run?', uk: '100 кидків.\nЯкою буде\nнайдовша серія?' },
        play: { en: 'Answer and simulation:', uk: 'Відповідь і симуляція:' } } },
  ],
});
