// «Bullseye every time», a TRUE STORY short told like «Own bomb»: the archer who paints the target around the arrow, then
// the dead salmon in the scanner (page fact, Ig Nobel 2012), the multiple-testing question, and a rule to keep.
// The answer never appears. Wordless loop opening (loop.mjs); library voices, never the clone.
import { makeShort, LIBRARY } from './beats.mjs';

export default makeShort({
  format: 'story', voices: LIBRARY,
  tint: '#E3F3EE', tintSoft: '#E9F2EF', accent: '#B87400',
  intro: { en: 'Bullseye', uk: 'У десятку' },
  url: { en: 'mathparadoxes.com/multiple-testing', uk: 'mathparadoxes.com/uk/multiple-testing' },
  loop: { hook: 'archer', cover: 3.2 },
  cover: { hook: { en: 'Always right. *How?*', uk: 'Завжди правий. *Як?*' } },
  beats: [
    { say: { en: '[amused] Everyone knows someone who is always right. [conspiratorial] Here’s how he does it.', uk: '[amused] У ко́жного є знайо́мий, яки́й за́вжди пра́вий. [conspiratorial] Ось як він це ро́бить.' }, show: { hold: 3 } },
    { say: { en: 'First, he shoots. [deadpan] Anywhere.', uk: 'Спе́ршу він стріля́є. [deadpan] Куди́ завго́дно.' },
      show: { hold: 2.6, visual: { kind: 'archer', phase: 'shoot' } } },
    { say: { en: '[mischievously] Then he takes a brush, and paints a target around every arrow.',
             uk: '[mischievously] А то́ді бере́ пе́нзель і малю́є міше́нь навко́ло ко́жної стріли́.' },
      show: { hold: 3.4, visual: { kind: 'archer', phase: 'paint' } } },
    { say: { en: '[triumphant] «Bullseye again!» he says.', uk: '[triumphant] «Зно́ву в деся́тку!» — ка́же він.' },
      show: { visual: { kind: 'archer', phase: 'again', line: { en: 'Bullseye again!', uk: 'Знову в десятку!' } } } },
    { say: { en: 'Scientists showed how it happens with a dead salmon. They scanned its brain, showed it photos of people, [amazed] and a few spots «responded».',
             uk: 'Науко́вці показа́ли це на ме́ртвому лосо́сі. Покла́ли його́ в томо́граф, показа́ли фо́то люде́й, [amazed] і кі́лька то́чок мо́зку «відреагува́ли».' },
      show: { title: { en: 'Dead salmon, Ig Nobel Prize 2012', uk: 'Мертвий лосось, Шнобелівська премія 2012' }, size: 52, visual: { kind: 'salmon' } } },
    { say: { en: '[curious] Now you check twenty countries where nothing has changed. What’s the chance that at least one shows a false winner?',
             uk: '[curious] Тепе́р ви перевіря́єте два́дцять краї́н, де нічо́го не зміни́лося. Яки́й шанс, що хоча́ б одна́ пока́же фальши́вого перемо́жця?' },
      show: { question: { en: '20 countries, no real difference, 5% false alarm each. Chance of a false «winner»?',
                          uk: '20 країн, різниці насправді немає, у кожній 5% хибної тривоги. Який шанс хоча б одного фальшивого «переможця»?' },
        options: { en: ['About 5%', 'Under half', 'Over half', 'Almost surely'], uk: ['Близько 5%', 'Менше половини', 'Більше половини', 'Майже напевно'] },
        countdown: true } },
    { say: { en: '[warmly] A rule to keep: target first, arrow second. Decide what counts as a win before you see the data.',
             uk: '[warmly] Пра́вило на щоде́нь: спе́ршу міше́нь, по́тім по́стріл. Ви́рішіть, що вважа́ти перемо́гою, ще до то́го, як поба́чите да́ні.' },
      show: { title: { en: 'Target first, then the arrow', uk: 'Спершу мішень, потім стріла' }, size: 58,
        visual: { kind: 'first', tags: { en: ['arrow first', 'target first'], uk: ['спершу стріла', 'спершу мішень'] } } } },
    { say: { en: 'Write your guess. The answer: link in the profile. [mischievously] And while you think…',
             uk: 'Напиші́ть здо́гад. Ві́дповідь — за посила́нням у про́філі. [mischievously] А по́ки ду́маєте…' },
      show: { end: { en: '20 checks.\nWill a false\n«winner» turn up?', uk: '20 перевірок.\nЧи знайдеться\nфальшивий\n«переможець»?' }, play: { en: 'Answer and simulation:', uk: 'Відповідь і симуляція:' } } },
  ],
});
