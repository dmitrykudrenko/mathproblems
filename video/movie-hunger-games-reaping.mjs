// «Game theory at the movies», second short for blog/hunger-games-game-theory: section 1, the reaping.
// Insight + «try your own case»: the section's «surprise» (other families' tesserae protect yours: a child without
// tesserae runs 1.2% if nobody takes them, 0.3% if 60% of families do, 4× less), then its pact game, answered here
// on purpose (blog shorts may give the answer, so the fact pulls people in): everyone takes → the same ≈1.2%,
// since one slip is drawn a year. Why no district does it (the free-rider game) stays for the article.
// Pact checked by simulation: everyone takes, your family of five → 1.24%; nobody else takes → 7.19%.
// Numbers from the page (as of 2026-11-29), re-checked by simulation of its model (80 girls per age 12–18,
// families of 3–7 take tesserae with the given share): 0% → 1.24%, 40% → 0.42%, 60% → 0.31%.
// Katniss 20 slips, Prim 1: the book's first chapter.
// Footage: Lionsgate Movies' Official Trailer (fS35YSjopjE), pictures only: the District 12 crowd at the reaping
// and the escort facing it; the reaping stage.
// Punctuation in `say` steers the voice: a dash or «…» where the thought goes on, a full stop only where it ends.
import { makeShort } from './beats.mjs';

const T1 = 'sunrise-on-the-reaping-trailer-1.mp4';
const CROWD = { src: T1, cuts: [[30.1, 31.8], [34.2, 34.95]], len: 2.45, x: .45, label: 'District 12 lined up for the reaping' };
const STAGE = { src: T1, at: 53.0, len: 1.4, x: .5, label: 'the reaping stage' };

export default makeShort({
  format: 'movie',
  intro: 'The Hunger Games: the maths of the reaping',
  url: 'mathparadoxes.com/blog/hunger-games-game-theory',
  cover: { beat: 1, at: .9, crop: [735, 1540], hook: 'Why is the mayor’s daughter *safe*?' },
  beats: [
    { say: 'One girl a year is reaped. Katniss has twenty slips in the bowl… her sister Prim has one.',
      show: { clip: CROWD, title: 'Katniss: 20 slips. Prim: 1.' } },
    { say: 'Each tessera — a year of grain — adds one more slip. So the bowl fills up with the hungriest.',
      show: { title: 'One tessera = one more slip', visual: { kind: 'dots', n: 300, cols: 20, seed: 12,
        marks: [{ count: 20, at: .15, label: 'Katniss · 20 slips' }, { count: 1, at: .55, color: 'ink', label: 'Prim · 1 slip' }] } } },
    { say: 'The twist: the more families take tesserae, the safer the rest. Nobody takes them — a child without them risks one point two percent. Six families in ten — zero point three.',
      show: { clip: STAGE, title: 'Their slips, your safety', sub: 'A child without tesserae, over 7 reapings',
        compare: [{ value: '1.2%', label: 'nobody takes tesserae' }, { value: '0.3%', label: '6 families in 10 take them', color: 'accent' }] } },
    { say: 'The mayor’s daughter is safe… because Gale is hungry.',
      show: { title: 'The mayor’s daughter is safe because Gale is hungry', stat: '4×', label: 'less risk, hidden behind the neighbours’ slips' } },
    { say: 'And if the whole district takes them, for everyone — what happens to your daughter’s risk?',
      show: { question: 'The whole district takes tesserae. Your daughter’s risk…', options: ['Grows sixfold', 'Stays the same', 'Falls'], countdown: true } },
    { say: 'It stays the same: one point two percent — and every family eats. One slip a year is drawn anyway… tesserae decide only whose child goes.',
      show: { title: 'Everyone takes: the same risk, and food for all', stat: '1.2%', label: 'the same as when nobody takes them' } },
    { say: 'So why does no district do it? Pick your family in the article, and find out. The link is in the profile.',
      show: { end: 'Why does no\ndistrict do it?', play: 'Your family’s odds and the game, in the article:' } },
  ],
});
