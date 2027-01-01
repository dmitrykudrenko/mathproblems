// «Pick a number», MOVIE MATHS told like «Own bomb»: the viewer picks a number before knowing what it is for, as the players
// of Squid Game do; then the glass bridge, the article's model (18 pairs, unknown ones are coin tosses) and its question.
// The answer never appears. Our own drawing (visuals-bridge.mjs), no footage of the series. Library voices, never the clone.
import { makeShort, LIBRARY } from './beats.mjs';

export default makeShort({
  format: 'movie', voices: LIBRARY,
  tint: '#DCEFE6', tintSoft: '#E9F2EE', accent: '#0F7A5A',
  intro: { en: 'Glass bridge', uk: 'Скляний міст' },
  url: { en: 'mathparadoxes.com/blog/squid-game-game-theory', uk: 'mathparadoxes.com/uk/blog/squid-game-game-theory' },
  loop: { hook: 'bridge', cover: .3 },
  cover: { hook: { en: 'Which *number* would you take?', uk: 'Який *номер* узяли б ви?' } },
  beats: [
    { say: { en: '[conspiratorial] Pick a number from one to sixteen. [mischievously] Careful.',
             uk: '[conspiratorial] Обері́ть число́ від одного́ до шістнадцяти́. [mischievously] Обере́жно.' }, show: { hold: 3.1 } },
    { say: { en: 'In Squid Game, sixteen players do the same. [deadpan] Nobody tells them what it’s for.',
             uk: 'У «Грі в кальма́ра» так ро́блять шістна́дцять гравці́в. [deadpan] Наві́що, їм не ка́жуть.' },
      show: { visual: { kind: 'vests' } } },
    { say: { en: 'It’s their place in line. Eighteen pairs of glass panels, [ominous] and in each pair, one breaks.',
             uk: 'Це ї́хнє мі́сце в че́рзі. Попе́реду вісімна́дцять пар скляни́х пане́лей, [ominous] і в ко́жній па́рі одна́ лама́ється.' },
      show: { visual: { kind: 'pairs', count: { en: '18 pairs', uk: '18 пар' } } } },
    { say: { en: 'The first player guesses blind. When he falls, everyone behind him knows which panel was the trap.',
             uk: 'Пе́рший іде́ навмання́. Коли́ він па́дає, усі́ поза́ду вже зна́ють, яка́ пане́ль була́ па́сткою.' },
      show: { visual: { kind: 'blind', known: { en: 'These steps are known', uk: 'Ці кроки вже відомі' } } } },
    { say: { en: '[curious] Which is the lowest number that gives you a better than even chance to cross?',
             uk: '[curious] Яки́й найме́нший но́мер дає́ бі́льше ша́нсів перейти́, ніж упа́сти?' },
      show: { question: { en: '18 pairs, each new one a blind guess. Lowest number with a better than even chance?',
                          uk: '18 пар, нові вгадують навмання. Який найменший номер радше перейде?' },
        options: { en: ['5', '8', '10', '13'], uk: ['5', '8', '10', '13'] }, countdown: true } },
    { say: { en: '[warmly] A hint: every new pair is a coin toss, and every wrong guess costs one player.',
             uk: '[warmly] Підка́зка: ко́жна нова́ па́ра — це підкида́ння моне́ти, і ко́жна поми́лка ко́штує одного́ гравця́.' },
      show: { title: { en: 'A new pair, a coin toss', uk: 'Нова пара, нова монетка' }, size: 50, visual: { kind: 'toss' } } },
    { say: { en: 'Write your number in the comments. The answer: link in the profile. [mischievously] And the next one steps out…',
             uk: 'Напиші́ть свій но́мер у комента́рях. Ві́дповідь — за посила́нням у про́філі. [mischievously] А насту́пний уже́ ро́бить крок…' },
      show: { end: { en: '16 players.\n18 pairs of glass.\nWhich number\nwould you take?', uk: '16 гравців.\n18 пар скла.\nЯкий номер\nузяли б ви?' }, play: { en: 'Answer, and try every number:', uk: 'Відповідь і шанси кожного номера:' } } },
  ],
});
