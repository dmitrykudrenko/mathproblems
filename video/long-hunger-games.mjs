// The long horizontal video for blog/hunger-games-game-theory: the whole article, all seven parts, in one
// continuous narration (long.mjs). English first; Ukrainian once the English cut is approved.
// What it answers and what it leaves to the article:
// - the reaping pact and the night by the fire are answered (as the reaping short did): they pull people in;
// - the truel, the dollar auction and the pirates are site puzzles: asked, never answered;
// - the simulator's numbers per start and per profile, and where the model and the book part, are folded on the page:
//   only the open «What to take away» pattern is said (hunting worst, strength without wits saves no one).
// Numbers, all from the page (as of 2026-12-03) and re-checked:
// - slips: Prim 1, Katniss 5 × (1 + 3) = 20, Gale 7 × (1 + 5) = 42 (the book's first chapter);
// - District 12 model: 80 girls a year aged 12–18, families of 3–7 (mean 5), a share p take tesserae for all.
//   The girls' bowl holds 80 · 28 · (1 + 5p) slips, so a child without tesserae runs ≈ 28 / (2240 (1 + 5p)):
//   1.25% at p = 0, 0.42% at 40%, 0.31% at 60% (the page's simulation: 1.24, 0.42, 0.31); the curve below is this.
//   Over a childhood: no tesserae 0.4%, for three 1.7%, for five 2.5% (page, simulation).
// - pact (girls' bowl, 7 reapings): nobody takes 1.2% / you alone take for 5 → 7.2% / everyone takes 1.2% /
//   everyone but you 0.2% (28 of 13,440 slips a year → 0.21%).
// - Cornucopia: equal tributes → share V/D goes in (1 in 4 at V/D = 25%); unequal → threshold 78% at V/D = 25%
//   (top 5 of 24), 38% at V = D (page's bisection, checked there by Monte Carlo).
// - night by the fire, n = 10, a sleepless night −15%, a sleeper next to someone awake dies 9 in 10:
//   both sleep 10.0%, you kill a sleeper 0.85 (0.9/9 + 0.1/10) = 9.35%, both awake 8.5%, you sleep by a watcher 1.0%;
//   sleeping pays only if P(he sleeps) > 0.075 / 0.0815 = 92%; a prisoner's dilemma from n ≤ 6
//   (n = 6: 16.7% vs 16.7% → 0.85 (0.18 + 0.0167) = 16.72% > 16.67%; n = 7: 13.96% < 14.29%);
//   one rival fewer: 1/9 − 1/10 = 1.1 points at 10 alive, 1/2 − 1/3 = 16.7 at 3.
// - simulator example: all fives vs a Career S7 A7 P5 with a Horn weapon → fight 6%, escape ≈ 34%, speed 9 → 71%.
// - the book's 74th Games, alive at the end of each day (fan wiki, day 0 = the Cornucopia): the page's BOOK array.
// Footage: Lionsgate Movies' official Sunrise on the Reaping trailers on YouTube (video/footage/, not in git),
// pictures only, never their sound: T1 = Official Trailer (fS35YSjopjE), T2 = Official Trailer 2 (lYXtL5TreOE).
// Shots picked from contact sheets; cut points from ffmpeg scene detection (select='gt(scene,0.3)').
import { makeLong } from './long.mjs';

const T1 = 'sunrise-on-the-reaping-trailer-1.mp4', T2 = 'sunrise-on-the-reaping-trailer.mp4';
const shot = (src, a, b, label, x = .5) => ({ src, at: a, len: +(b - a).toFixed(2), x, label });
// one shot per name; the scenes below join several, so the footage keeps moving for the whole line (0.6× at least)
const F = {
  arena:    shot(T1, 0.3, 3.35, 'aerial: the arena, the ring of plates in a meadow'),
  stadium:  shot(T2, 0.1, 2.6, 'the Capitol stadium in coloured smoke'),
  snow:     shot(T1, 131.5, 136.0, 'President Snow, close'),
  crowd:    { src: T1, cuts: [[30.1, 31.8], [34.2, 34.95]], len: 2.45, x: .45, label: 'District 12 lined up for the reaping' },
  inCrowd:  shot(T1, 29.95, 30.85, 'Haymitch in the reaping crowd'),
  escort:   shot(T1, 31.95, 32.65, 'the escort in yellow'),
  seals:    shot(T1, 33.4, 34.15, 'a camera and the district seals'),
  hall:     shot(T1, 35.05, 36.95, 'peacekeepers in the Justice Building'),
  stage:    shot(T1, 53.0, 57.15, 'the reaping stage, facing the crowd'),
  station:  shot(T2, 62.0, 64.25, 'peacekeepers at the station'),
  train:    shot(T2, 64.35, 65.25, 'the reaped tributes on the train'),
  escorted: shot(T2, 65.35, 66.15, 'tributes led through a hall'),
  mothers:  shot(T1, 111.65, 112.45, 'women in the crowd'),
  pair:     shot(T1, 86.75, 87.75, 'two tributes talking'),
  hornWide: shot(T1, 39.35, 41.55, 'the Cornucopia in the meadow'),
  hornNear: shot(T1, 76.75, 78.75, 'the Cornucopia close, under the sun'),
  plates:   shot(T2, 52.35, 53.15, 'tributes on their plates round the horn'),
  between:  shot(T2, 49.55, 50.45, 'the meadow between two plates'),
  poser:    shot(T2, 50.55, 51.45, 'a tribute posing on his plate'),
  ring:     shot(T2, 43.6, 46.8, 'aerial: the ring of plates round the Cornucopia', .47),
  training: shot(T1, 81.75, 83.25, 'the training centre'),
  gym:      shot(T1, 78.85, 79.65, 'a tribute training with a trident'),
  prep:     shot(T1, 41.65, 42.95, 'the prep room'),
  rocks:    shot(T2, 53.25, 54.75, 'a fight with a weapon on the rocks'),
  guard:    shot(T2, 33.05, 33.85, 'a peacekeeper at a train'),
  blondes:  shot(T2, 48.05, 49.45, 'tributes in the meadow'),
  ally:     shot(T2, 57.4, 58.85, 'Haymitch with a wounded ally'),
  walk:     shot(T2, 55.2, 56.25, 'Haymitch walking through the arena'),
  looks:    shot(T2, 46.95, 47.95, 'Haymitch looks round the arena'),
  hover:    shot(T2, 36.25, 38.3, 'Haymitch by a hovercraft'),
  startled: shot(T1, 3.55, 5.35, 'Haymitch at the arena'),
  couple:   shot(T2, 40.55, 41.45, 'Haymitch and Lenore Dove'),
  gift:     shot(T2, 99.05, 100.35, 'a gift in their hands'),
  night:    shot(T2, 103.05, 104.25, 'a blast in the night'),
  through:  shot(T2, 104.35, 105.65, 'two tributes through the fire'),
  volcano:  shot(T2, 100.45, 101.6, 'fire on the mountain'),
  meadowKiss: shot(T1, 13.1, 14.6, 'Haymitch and Lenore Dove in the meadow'),
  kiss:     shot(T2, 69.75, 70.6, 'a farewell'),
  drones:   shot(T2, 38.95, 40.45, 'drones over the dark arena'),
  hide:     shot(T1, 95.25, 96.15, 'a tribute hiding, hand over her mouth'),
  grass:    shot(T1, 128.05, 130.05, 'aerial: Haymitch lying low in the grass'),
  crawl:    shot(T2, 58.95, 60.25, 'Haymitch crawling through the grass'),
  shadow:   shot(T1, 37.5, 38.3, 'a boy in the dark'),
  fire:     shot(T2, 119.05, 119.95, 'the forest on fire'),
  runner:   shot(T1, 93.95, 95.15, 'running through fire'),
  burning:  shot(T1, 96.25, 97.05, 'the burning forest'),
  smoke:    shot(T1, 92.35, 93.85, 'the Capitol’s hovercraft trailing smoke'),
  ball:     shot(T2, 78.65, 79.85, 'a burning ball rolls across the arena'),
  boom:     shot(T2, 127.05, 128.25, 'an explosion'),
  balcony:  shot(T2, 74.65, 77.05, 'President Snow on his balcony'),
  snowStand: shot(T2, 14.35, 15.85, 'Snow in the stands'),
  snowSteps: shot(T2, 5.95, 7.65, 'Snow on the steps'),
  sits:     shot(T2, 106.95, 108.35, 'Haymitch, waiting'),
  field:    shot(T2, 125.75, 126.95, 'sparks off the force field'),
  fight1:   shot(T2, 83.95, 84.65, 'the last fight'),
  fight2:   shot(T2, 85.35, 86.25, 'the last fight'),
  arms:     shot(T2, 123.85, 124.65, 'Haymitch, arms spread'),
  arms2:    shot(T2, 124.75, 125.65, 'Haymitch, arms spread'),
  tunnel:   shot(T2, 112.85, 113.65, 'Haymitch in a tunnel'),
  haymitch: shot(T2, 20.05, 21.55, 'Haymitch, close'),
  rise:     shot(T1, 126.5, 127.95, 'Haymitch rises to his plate'),
  crowd2:   shot(T1, 34.25, 34.95, 'the reaping crowd'),
  stadiumAir: shot(T2, 73.2, 74.55, 'aerial: the Capitol stadium'),
  corridor: shot(T1, 85.05, 86.65, 'two tributes waiting in a corridor'),
  runs:     shot(T2, 32.05, 32.95, 'someone running past the trains'),
  tubes:    shot(T2, 133.5, 134.0, 'the launch room under the arena'),
  interview: shot(T1, 59.9, 62.55, 'Haymitch at the microphone'),
  gaze:     shot(T1, 15.35, 16.75, 'Haymitch in the Capitol'),
  mine:     shot(T1, 22.0, 23.35, 'a dark shaft'),
  rival:    shot(T2, 2.75, 4.05, 'a rival tribute'),
};

const BOOK = [13, 12, 12, 12, 10, 10, 10, 8, 6, 6, 6, 6, 5, 5, 4, 3, 2, 2];
const t = (en, uk) => ({ en, uk });
const pct = { en: x => `${x}%`, uk: x => `${String(x).replace('.', ',')}%` };
const STATS = t(['Strength', 'Speed', 'Agility', 'Stamina', 'Wits'], ['Сила', 'Швидкість', 'Спритність', 'Витривалість', 'Кмітливість']);
const MOVES = t(['Commit: go first, in plain sight', 'Grab from the edge: small loot, almost no fight', 'Trip someone: with one winner, only rank counts'],
  ['Зобов’язання: бігти першим, на очах у всіх', 'З краю: мала здобич, майже без бійки', 'Підніжка: коли переможець один, важить лише місце']);
const TAKE = t(['Unlikely for you happens to someone every year', 'Compare yourself with those who will run there too', 'If you set the prize, you decide how hard they fight', 'Cooperation holds while there is a tomorrow', 'Waiting has a price, and someone can change it', 'Sometimes the best move is to change the rules'],
  ['Малоймовірне для вас щороку стається з кимось', 'Порівнюйте себе з тими, хто побіжить туди ж', 'Хто ставить приз, той визначає, як запекло б’ються', 'Співпраця тримається, поки є завтра', 'Чекання має ціну, і хтось може її змінити', 'Іноді найкращий хід — змінити правила']);
const TRUEL = [{ name: t('Never misses', 'Не промахується'), hit: t('3 in 3', '3 з 3') }, { name: t('Good shot', 'Влучний'), hit: t('2 in 3', '2 з 3') }, { name: t('Poor shot', 'Слабкий стрілець'), hit: t('1 in 3', '1 з 3') }];
const PACT = { kind: 'matrix', colHead: t('THE REST OF THE DISTRICT', 'РЕШТА ОКРУГУ'), rowHead: t('YOUR FAMILY OF FIVE', 'ВАША РОДИНА З П’ЯТИ'),
  cols: t(['Nobody takes', 'Everyone takes'], ['Ніхто не бере', 'Усі беруть']), rows: t(['Don’t take', 'Take for all'], ['Не брати', 'Брати на всіх']),
  cells: t([['1.2%', '0.2%'], ['7.2%', '1.2%']], [['1,2%', '0,2%'], ['7,2%', '1,2%']]), foot: t('Your daughter’s chance of being reaped, 7 reapings', 'Шанс доньки потрапити на арену, 7 жнив') };
const NIGHT = { kind: 'matrix', cellSize: 54, colHead: t('THE STRANGER', 'НЕЗНАЙОМЕЦЬ'), rowHead: t('YOU', 'ВИ'),
  cols: t(['Sleeps', 'Stays awake'], ['Спить', 'Не спить']), rows: t(['Sleep', 'Stay awake'], ['Спати', 'Не спати']),
  cells: t([['10.0%', '1.0%'], ['9.4%', '8.5%']], [['10,0%', '1,0%'], ['9,4%', '8,5%']]) };
const REAPED = { title: t('Reaped at least once, ages 12 to 18', 'Хоч раз на арені, з 12 до 18'), sub: t('A model of District 12: ≈8,000 people, 1,120 children', 'Модель округу 12: ≈8 000 людей, 1 120 дітей') };
const REAP_ROWS = (at1, at2, at3) => [{ label: t('No tesserae', 'Без тесер'), value: .4, text: t('0.4%', '0,4%'), at: at1 }, { label: t('For 3, like Katniss', 'На 3, як Катніс'), value: 1.7, text: t('1.7%', '1,7%'), at: at2 }, { label: t('For 5, like Gale', 'На 5, як Гейл'), value: 2.5, text: t('2.5%', '2,5%'), hi: true, at: at3 }];

export default makeLong({
  url: t('mathparadoxes.com/blog/hunger-games-game-theory', 'mathparadoxes.com/uk/blog/hunger-games-game-theory'),
  beats: [
    // ---- cold open
    { say: t('Twenty-four children stand on metal plates around a golden horn. In sixty seconds a gong will sound — and only one of them is meant to walk out of this arena.',
        'Двадцять четверо дітей стоять на постаментах довкола золотого рогу. За хвилину пролунає гонг — і з арени має вийти лише один.'),
      show: { clip: [F.arena, F.rise, F.tubes, F.hornWide] } },
    { say: t('The Hunger Games is fiction. But the arena is a game in the strict sense: it has players, moves and payoffs… and games have mathematics.',
        '«Голодні ігри» — вигадка. Але арена — справжня гра: у ній є гравці, ходи й виграші… а в ігор є математика.'),
      show: { clip: [F.stadium, F.snow], title: t('The Hunger Games and game theory', 'Голодні ігри і теорія ігор'), sub: t('Is there a best strategy in the arena?', 'Чи є в арені найкраща стратегія?') } },
    { say: t('We’ll take six moments from the books and the films, put each one through a simple model — and then play the whole arena thousands of times, to see which strategies actually survive.',
        'Ми візьмемо шість моментів із книжок і фільмів, розберемо кожен на простій моделі — а потім зіграємо всю арену тисячі разів, щоб побачити, які стратегії справді виживають.'),
      show: { visual: { kind: 'list', wide: true, size: 40, marks: ['1', '2', '3', '4', '5', '6', '7'],
        items: t(['The reaping', 'The Cornucopia', 'Alliances', 'The final three', 'Hide and wait', 'Change the game', 'The whole arena, played 2,000 times'],
          ['Жнива', 'Ріг достатку', 'Альянси', 'Троє у фіналі', 'Ховатися і чекати', 'Змінити гру', 'Уся арена, зіграна 2 000 разів']) } } },
    { say: t('Careful: spoilers ahead, for The Hunger Games and for Sunrise on the Reaping.',
        'Обережно: далі спойлери до «Голодних ігор» і до «Світанку в день жнив».'),
      show: { clip: [F.interview, F.gaze], caption: t('Spoilers ahead: The Hunger Games and Sunrise on the Reaping', 'Далі спойлери: «Голодні ігри» і «Світанок у день жнив»') } },

    // ---- 1. the reaping
    { chapter: t('The reaping', 'Жнива'), say: t('Part one. The reaping.', 'Частина перша. Жнива.'),
      show: { clip: F.crowd, part: { n: 1, name: t('The reaping', 'Жнива') }, now: true, dim: .45 } },
    { say: t('Every child from twelve to eighteen goes into the bowl: one slip at twelve, two at thirteen, and so on, up to seven at eighteen.',
        'Кожна дитина з дванадцяти до вісімнадцяти — в барабані: один папірець у дванадцять, два в тринадцять… сім у вісімнадцять.'),
      show: { clip: [F.inCrowd, F.escort, F.seals, F.crowd2, F.hall, F.guard], caption: t('One slip at 12, two at 13 … seven at 18', 'Один папірець у 12, два в 13 … сім у 18') } },
    { say: t('A poor family can take a tessera — a year of grain and oil for one person. Each tessera puts your name in once more, and the slips pile up, year after year.',
        'Бідна родина може взяти тесеру — річний запас зерна й олії на одну людину. За кожну тесеру ім’я йде в барабан ще раз, і папірці накопичуються рік у рік.'),
      show: { title: t('One tessera = a year of grain = one more slip', 'Одна тесера = рік зерна = ще один папірець'), visual: { kind: 'slips', rows: [
        { label: t('Age 12', 'Вік 12'), note: t('no tesserae', 'без тесер'), n: 1 },
        { label: t('Age 12', 'Вік 12'), note: t('tesserae for 3: her, sister, mother', 'тесери на трьох: вона, сестра, мама'), n: 4, own: 1, hi: true, at: .45 }] } } },
    { say: t('So Prim, at twelve, has one slip. Katniss, at sixteen, taking tesserae for three, has twenty. Gale, eighteen, in a family of five — forty-two. Those numbers are straight from the book.',
        'У дванадцятирічної Прим — один папірець. У Катніс, шістнадцять, тесери на трьох, — двадцять. У Гейла, вісімнадцять, родина з п’яти, — сорок два. Числа — з книжки.'),
      show: { title: t('Slips in the bowl', 'Папірці в барабані'), sub: t('Numbers from the first chapter of the book', 'Числа з першого розділу книжки'), visual: { kind: 'slips', rows: [
        { label: t('Prim', 'Прим'), note: t('12, no tesserae', '12, без тесер'), n: 1 },
        { label: t('Katniss', 'Катніс'), note: t('16, for 3 · 5 × (1 + 3)', '16, на 3 · 5 × (1 + 3)'), n: 20, at: .3 },
        { label: t('Gale', 'Гейл'), note: t('18, for 5 · 7 × (1 + 5)', '18, на 5 · 7 × (1 + 5)'), n: 42, at: .6 }] } } },
    { say: t('And Prim is the one who’s drawn. That isn’t a paradox. Something unlikely for each girl is certain to happen to one of them — every single year.',
        'А витягли саме Прим. Це не парадокс. Те, що малоймовірно для кожної дівчини, гарантовано стається з однією з них — щороку.'),
      show: { clip: [F.stadiumAir, F.stage], caption: t('Unlikely for each girl — certain for one of them, every year', 'Малоймовірно для кожної — гарантовано для однієї, щороку') } },
    { say: t('We built a model of District Twelve: about eight thousand people, eleven hundred children facing the reaping. Without tesserae, a girl’s chance of being reaped over her whole childhood is about zero point four percent.',
        'Ми зібрали модель дванадцятого округу: близько восьми тисяч людей, тисяча сто двадцять дітей. Без тесер шанс дівчини потрапити на арену за все дитинство — близько нуля цілих чотирьох десятих відсотка.'),
      show: { ...REAPED, visual: { kind: 'bars', head: t('CHANCE OVER A WHOLE CHILDHOOD', 'ШАНС ЗА ВСЕ ДОРОСЛІШАННЯ'), max: 3, rows: REAP_ROWS(undefined, .75, .85) } } },
    { say: t('Tesserae for three, like Katniss — one point seven. For five, like Gale — two and a half.',
        'На трьох, як Катніс, — одна ціла сім десятих. На п’ятьох, як Гейл, — два з половиною.'),
      show: { ...REAPED, visual: { kind: 'bars', head: t('CHANCE OVER A WHOLE CHILDHOOD', 'ШАНС ЗА ВСЕ ДОРОСЛІШАННЯ'), max: 3, rows: REAP_ROWS(0, .05, .4) } } },
    { say: t('Even in a family of five, ninety-seven children in a hundred are never chosen. The risk is small and far away… and hunger is every day. That’s why people take the grain.',
        'Навіть у родині з п’яти дев’яносто сім дітей зі ста ніколи не стають трибутами. Ризик малий і далекий… а голод — щодня. Тому тесери і беруть.'),
      show: { clip: [F.station, F.train, F.escorted, F.mothers, F.corridor, F.pair], title: t('97 in 100 are never chosen', '97 зі 100 ніколи не обирають'), sub: t('The risk is far away. Hunger is every day.', 'Ризик далеко. Голод щодня.') } },
    { say: t('Now the surprise. The more families take tesserae, the safer everyone else is. If nobody takes them, a child without them runs a risk of one point two percent. If six families in ten take them — zero point three.',
        'Несподіване: що більше родин бере тесери, то безпечніші інші. Якщо тесер не бере ніхто, ризик дитини без них — одна ціла дві десятих відсотка. Якщо беруть шість родин із десяти — три десятих.'),
      show: { title: t('Their slips, your safety', 'Їхні папірці — ваша безпека'), sub: t('Risk for a child without tesserae, over 7 reapings', 'Ризик дитини без тесер, за 7 жнив'), visual: { kind: 'curve', x0: 0, x1: .8, y0: 0, y1: 1.4, fn: p => 1.25 / (1 + 5 * p), xticks: [0, .2, .4, .6, .8], yticks: [0, .5, 1], xfmt: x => `${Math.round(x * 100)}%`, yfmt: pct, xlabel: t('share of families taking tesserae', 'частка родин, що беруть тесери'), marks: [{ x: 0, label: t('1.2%', '1,2%'), at: .45 }, { x: .6, label: t('0.3%', '0,3%'), at: .75 }] } } },
    { say: t('The poorer children’s slips dilute the bowl. The mayor’s daughter is safe… partly because Gale is hungry.',
        'Папірці бідних розбавляють барабан: донька мера в безпеці почасти тому, що Гейл голодний.'),
      show: { title: t('The mayor’s daughter is safe partly because Gale is hungry', 'Донька мера в безпеці почасти тому, що Гейл голодний'), size: 66 } },
    { say: t('So here’s a game. The whole district agrees: every family takes tesserae, for everyone. Your family has five people. Does your daughter’s risk grow six times, stay the same — or fall?',
        'Тож ось гра. Увесь округ домовляється: кожна родина бере тесери на всіх. У вашій родині п’ятеро. Ризик вашої доньки зросте вшестеро, лишиться таким самим — чи впаде?'),
      show: { question: { q: t('Everyone takes tesserae for the whole family. Your daughter’s risk…', 'Усі беруть тесери на всю родину. Ризик вашої доньки…'), options: t(['Grows sixfold', 'Stays the same', 'Falls'], ['Зросте вшестеро', 'Лишиться таким самим', 'Впаде']) } } },
    { say: t('It stays the same — about one point two percent. One slip is drawn every year, whatever happens. Tesserae don’t change how many children go… only whose. And every family eats.',
        'Лишиться тим самим — близько однієї цілої двох десятих відсотка. Щороку тягнуть один папірець. Тесери змінюють не скільки дітей піде, а лише чиї. І кожна родина їсть.'),
      show: { title: t('Everyone takes: the same risk, and food for all', 'Беруть усі: той самий ризик, і їжа для всіх'), visual: { ...PACT, steps: [{ at: .1, cells: [[1, 1]], focus: true }] } } },
    { say: t('So why does no district do it? Look at it from a family that isn’t starving. If nobody takes tesserae, not taking keeps you at one point two percent, instead of seven. If everyone takes them, not taking drops you to zero point two. Whatever the others do… dropping out pays.',
        'То чому жоден округ так не робить? Подивіться очима родини, яка не голодує. Якщо тесер не бере ніхто, не брати — це одна ціла дві десятих відсотка замість семи. Якщо беруть усі, не брати — це нуль цілих дві десятих. Хоч би що робили інші… вийти з угоди вигідно.'),
      show: { title: t('Whatever the others do, dropping out pays', 'Хоч би що робили інші, вийти з угоди вигідно'), visual: { ...PACT, steps: [{ at: .25, cells: [[0, 0], [1, 0]], focus: true }, { at: .55, cells: [[0, 1], [1, 1]], focus: true }, { at: .8, cells: [[0, 0], [0, 1]], focus: true }] } } },
    { say: t('It’s a free-rider game. The pact is good for everyone together — and it falls apart from the side that has enough food.',
        'Це гра з безбілетником. Угода вигідна всім разом — і розсипається з того боку, де їжі вистачає.'),
      show: { clip: [F.balcony, F.snowStand, F.snowSteps], caption: t('A free-rider game: the pact falls apart from the side that has enough food', 'Гра з безбілетником: угода розсипається з того боку, де їжі вистачає') } },

    // ---- 2. the Cornucopia
    { chapter: t('The Cornucopia', 'Ріг достатку'), say: t('Part two. The Cornucopia.', 'Частина друга. Ріг достатку.'),
      show: { clip: F.ring, part: { n: 2, name: t('The Cornucopia', 'Ріг достатку') }, now: true, dim: .4 } },
    { say: t('The best weapons, food and packs lie in the middle. Haymitch tells Katniss: don’t go there. Get away, find water. In the book, eleven of the twenty-four die on the first day.',
        'Зброя, їжа й рюкзаки — в центрі. Геймітч радить Катніс: не лізь туди, шукай воду. У книжці в першу добу гинуть одинадцять із двадцяти чотирьох.'),
      show: { clip: [F.hornWide, F.plates, F.hornNear, F.between, F.poser, F.arena], caption: t('In the book, 11 of 24 die on the first day', 'У книжці в першу добу гинуть 11 з 24') } },
    { say: t('You’re weighing two risks in one currency: your chance of surviving the Games. Say that without loot you’d survive twenty percent of the time, and with it, twenty-five. The loot adds five points. Lose the fight, and you lose all twenty. The loot is worth a quarter of the risk.',
        'Два ризики в одній валюті — шансі вижити. Без здобичі ви виживаєте, скажімо, у двадцяти відсотках, з нею — у двадцяти п’яти: плюс п’ять. Програєте бійку — втратите всі двадцять. Здобич варта чверті ризику.'),
      show: { title: t('Loot against risk', 'Здобич проти ризику'), sub: t('Both in one currency: your chance of surviving the Games', 'Обидва в одній валюті: шанс дожити до кінця Ігор'), visual: { kind: 'cards', at: [.3, .55, .8], items: [
        { value: '+5', label: t('what the loot adds (V)', 'що додає здобич (V)') }, { value: '-20', label: t('what a lost fight costs (D)', 'чого коштує програна бійка (D)') }, { value: '1/4', label: t('the loot is worth this share of the risk', 'такої частки ризику варта здобич'), hi: true }] } } },
    { say: t('If everyone is equally strong, this is a classic: the hawk–dove game. When everyone runs away, going in pays. When everyone goes in, running pays. The balance is in between: one in four goes to the horn.',
        'Якщо всі рівні за силою — це гра «яструб і голуб». Коли всі тікають, вигідно бігти. Коли всі біжать — тікати. Рівновага: до Рогу біжить кожен четвертий.'),
      show: { title: t('Everyone equal: hawk–dove', 'Усі рівні: «яструб і голуб»'), sub: t('Maynard Smith and Price, 1973', 'Мейнард Сміт і Прайс, 1973'), visual: { kind: 'ring', go: 6, label: t('6 of 24 go in', '6 з 24 біжать'), note: t('the share that goes in = the loot ÷ the risk', 'частка, що біжить = здобич ÷ ризик'), runAt: .55 } } },
    { say: t('But tributes aren’t equal. Then the strongest go in, and the question becomes: are you stronger than a certain share of the field?',
        'Але трибути не рівні. Тоді біжать найсильніші, і питання таке: чи ви сильніші за певну частку всіх?'),
      show: { title: t('Tributes aren’t equal', 'Трибути не однакові'), sub: t('The bigger the dot, the stronger the tribute', 'Що більша точка, то сильніший трибут'), visual: { kind: 'ring', go: 5, strength: true, seed: 5, label: t('The strongest go in', 'Біжать найсильніші'), runAt: .5 } } },
    { say: t('Here’s the trap. “I’m stronger than most” is not a reason to go. At the horn you won’t meet an average tribute. You’ll meet the others who chose to fight… the strongest.',
        'Ось пастка: «я сильніший за більшість» — не привід. Біля Рогу вас чекають ті, хто теж обрав бійку… найсильніші.'),
      show: { title: t('You don’t meet an average tribute at the horn', 'Біля Рогу не буде середнього трибута'), sub: t('You meet the ones who also chose to fight', 'Там ті, хто теж вирішив битися'), visual: { kind: 'ring', go: 5, strength: true, seed: 5, you: 9, label: t('You: stronger than 60% — still out', 'Ви: сильніші за 60% — і все одно ні'), runAt: 0 } } },
    { say: t('With loot worth a quarter of the risk, going in pays only if you’re stronger than about seventy-eight percent of the field: the top five of twenty-four. Even if the loot doubled your chances, only those stronger than thirty-eight percent should go.',
        'Коли здобич — чверть ризику, бігти варто, лише якщо ви сильніші за сімдесят вісім відсотків поля: це п’ятірка з двадцяти чотирьох. Навіть за подвійний шанс — лише сильнішим за тридцять вісім відсотків.'),
      show: { title: t('Go in only if you are stronger than…', 'Біжіть, лише якщо ви сильніші за…'), visual: { kind: 'cards', at: [.15, .65], items: [
        { value: '78%', label: t('of the field, when the loot is worth ¼ of the risk', 'трибутів, коли здобич варта ¼ ризику'), hi: true }, { value: '38%', label: t('even when the loot doubles your chances', 'навіть коли здобич подвоює ваш шанс') }] } } },
    { say: t('And the Careers, from the richest districts, have trained for years. They’re older, stronger, and they fight as a pack. So unless you’re one of them, an honest look at yourself usually says: run.',
        'А кар’єристи з найбагатших округів роками тренувалися. Вони старші, сильніші й б’ються зграєю. Тож якщо ви не з них, чесний погляд на себе зазвичай каже: тікай.'),
      show: { clip: [F.training, F.gym, F.prep, F.blondes, F.guard, F.rocks], caption: t('Unless you’re a Career, an honest look usually says: run', 'Якщо ви не кар’єрист, чесна оцінка зазвичай каже: тікайте') } },
    { say: t('The simple model misses three moves. First: commit. Sprint for the horn in plain sight, and the others do better to yield. That’s how the Careers play — and it only works if people believe you.',
        'Модель не бачить трьох ходів. Перший — зобов’язання: першим і на очах у всіх біжіть до Рогу, і решті краще поступитися. Так грають кар’єристи — якщо їм вірять.'),
      show: { title: t('Three moves the model misses', 'Три ходи, яких немає в моделі'), visual: { kind: 'list', hi: 0, items: MOVES, at: [0, .05, .1] } } },
    { say: t('Second: grab from the edge. Smaller loot — but almost no fight. That’s what Katniss does.',
        'Другий — схопити з краю: менше здобичі, майже без бійки. Як Катніс.'),
      show: { title: t('Three moves the model misses', 'Три ходи, яких немає в моделі'), visual: { kind: 'list', hi: 1, items: MOVES, at: [0, 0, 0] } } },
    { say: t('Third: trip someone. When there’s one winner, only rank counts, so hurting a rival is as good as helping yourself. Economists see the same in promotion tournaments: the bigger the prize for first place, the more colleagues sabotage each other.',
        'Третій — підставити підніжку. Переможець один, тож важить лише місце: нашкодити суперникові — те саме, що допомогти собі. Економісти бачать це в боротьбі за посаду: що більший приз, то більше колеги шкодять одне одному.'),
      show: { title: t('Three moves the model misses', 'Три ходи, яких немає в моделі'), sub: t('Lazear, 1989: tournaments for promotion', 'Lazear, 1989: турніри за посаду'), visual: { kind: 'list', hi: 2, items: MOVES, at: [0, 0, 0] } } },
    { say: t('At work, it’s the same. Whoever sets the prize decides how many people fight for it — a winner-takes-all bonus is a Cornucopia. And before you enter a market where a fight is already on, compare yourself not with every company, but with the ones already there.',
        'У роботі те саме. Хто ставить приз, той визначає, скільки людей за нього битиметься: бонус «лише для першого» — це Ріг достатку. А перш ніж іти на ринок, де вже б’ються, порівнюйте себе не з усіма компаніями, а з тими, хто вже там.'),
      show: { title: t('At work', 'У роботі'), visual: { kind: 'list', wide: false, at: [.05, .55],
        items: t(['Whoever sets the prize decides how many fight for it', 'Entering a market? Compare yourself with those already fighting there'], ['Хто ставить приз, той визначає, скільки людей за нього б’ється', 'Ідете на ринок? Порівнюйте себе з тими, хто там уже б’ється']) } } },

    // ---- 3. alliances
    { chapter: t('Alliances', 'Альянси'), say: t('Part three. Alliances.', 'Частина третя. Альянси.'),
      show: { clip: F.ally, part: { n: 3, name: t('Alliances', 'Альянси') }, now: true, dim: .45 } },
    { say: t('The Careers hunt as a pack. Katniss teams up with Rue. But every alliance in the arena has a known end date: there can only be one winner.',
        'Кар’єристи полюють зграєю. Катніс об’єднується з Рутою. Але кожен альянс на арені має відому дату кінця: переможець лише один.'),
      show: { clip: [F.walk, F.looks, F.hover, F.startled], caption: t('Every alliance in the arena has a known end date', 'Кожен альянс на арені має відому дату закінчення') } },
    { say: t('Picture a night by the fire. Ten tributes are left. A stranger has fallen asleep beside you. A sleepless night costs you fifteen percent of your chances. Does it pay to stay awake and attack?',
        'Уявіть ніч біля багаття. Лишилося десять трибутів. Поруч із вами заснув незнайомець. Безсонна ніч забирає п’ятнадцять відсотків вашого шансу. Чи вигідно не спати й напасти?'),
      show: { question: { q: t('Ten are alive. A stranger sleeps by your fire. Do you stay awake and attack?', 'Живих десятеро. Біля вашого багаття спить незнайомець. Не спати й напасти?'), options: t(['Attack', 'Sleep too', 'Only if he’s awake'], ['Напасти', 'Теж заснути', 'Лише якщо він не спить']) } } },
    { say: t('Here’s your chance of winning the Games after this night. If he sleeps, sleeping pays you too: ten percent, against nine point four for killing him. One rival out of nine changes little — and a sleepless night costs more.',
        'Ваш шанс виграти після цієї ночі. Якщо він спить, вам теж краще спати: десять відсотків проти дев’яти цілих чотирьох десятих, якщо вбити. Мінус суперник мало що дає, а безсонна ніч дорожча.'),
      show: { title: t('Your chance of winning, after the night', 'Ваш шанс перемогти після цієї ночі'), sub: t('10 alive · a sleepless night −15%', '10 живих · безсонна ніч −15%'), visual: { ...NIGHT, steps: [{ at: .3, cells: [[0, 0], [1, 0]], focus: true }, { at: .6, cells: [[0, 0]], focus: true }] } } },
    { say: t('But if he’s awake and you sleep, you’re almost certainly dead. So you can only close your eyes if you’re more than ninety-two percent sure of him. With a stranger, nobody is. Nobody sleeps.',
        'А якщо він не спить, а ви заснули, — ви майже напевно мертві. Тож спати можна, лише якщо ви певні в ньому більш ніж на дев’яносто два відсотки. З незнайомцем такого немає. Не спить ніхто.'),
      show: { title: t('Sleep only if you’re more than 92% sure of him', 'Спіть, лише якщо певні в ньому більш ніж на 92%'), visual: { ...NIGHT, steps: [{ at: .05, cells: [[0, 1]], focus: true }, { at: .6, cells: [[1, 1]], focus: true }] } } },
    { say: t('That’s not a prisoner’s dilemma — it’s another classic, the stag hunt. It turns into a prisoner’s dilemma only near the end. With six or fewer alive, attacking a sleeper pays, whatever he does.',
        'Це не дилема в’язня — це інша класика, «полювання на оленя». Дилемою в’язня ніч стає лише ближче до фіналу. Коли живих шестеро або менше, напасти на сплячого вигідно, хоч би що він робив.'),
      show: { title: t('A stag hunt while many are alive', '«Полювання на оленя», поки живих багато'), sub: t('A prisoner’s dilemma with 6 or fewer', 'Дилема в’язня, коли живих 6 або менше'), visual: { kind: 'stat', value: '6', label: t('or fewer alive: attacking a sleeper pays whatever he does', 'або менше живих: напасти на сплячого вигідно за будь-якого його ходу') } } },
    { say: t('That’s what an alliance is for: you sleep in turns, and whoever’s awake guards you. With ten alive, killing your ally gains you about one point. With three left — seventeen.',
        'Для того й альянс: ви спите по черзі, і хтось вартує за вас. Коли живих десятеро, вбивство союзника додає близько одного пункту. Коли лишилося троє — сімнадцять.'),
      show: { title: t('What one rival fewer is worth', 'Чого варта смерть одного суперника'), sub: t('Your chance of winning goes up by…', 'Ваш шанс перемогти зростає на…'), visual: { kind: 'bars', max: 20, rows: [
        { label: t('10 alive', '10 живих'), value: 1.1, text: t('+1 point', '+1 пункт') }, { label: t('3 alive', '3 живих'), value: 16.7, text: t('+17 points', '+17 пунктів'), hi: true, at: .55 }] } } },
    { say: t('So alliances hold while the field is big, and break when a sleeping ally becomes the easiest prey. Cooperation lasts while there’s a tomorrow. When everyone knows which round is the last, betrayal unravels backwards from the end.',
        'Тож альянси тримаються, поки живих багато, і розпадаються, коли сплячий союзник стає найлегшою здобиччю. Співпраця тримається, поки є завтра. Коли всі знають останній раунд, зрада розкручується з кінця.'),
      show: { clip: [F.meadowKiss, F.couple, F.gift, F.kiss, F.drones, F.night, F.through, F.volcano], caption: t('Cooperation lasts while there’s a tomorrow', 'Співпраця тримається, поки є завтра') } },

    // ---- 4. the final three
    { chapter: t('The final three', 'Троє у фіналі'), say: t('Part four. Three in the final.', 'Частина четверта. Троє у фіналі.'),
      show: { part: { n: 4, name: t('Three in the final', 'Троє у фіналі') } } },
    { say: t('When three are left, whom do you attack first? Intuition says the strongest has the best chance. But the other two see it too — and for each of them, the strongest is the most dangerous rival.',
        'Коли лишилося троє, на кого нападати першим? Інтуїція каже: найсильніший має найбільше шансів. Але інші двоє теж це бачать, і для обох він — найнебезпечніший суперник.'),
      show: { title: t('Whom do you shoot first?', 'У кого стріляти першим?'), visual: { kind: 'truel', who: TRUEL } } },
    { say: t('Picture three shooters: one never misses, one hits two times in three, one only once in three. Who survives most often? That’s a puzzle on our site, the truel. Try it before you read the answer.',
        'Уявіть трьох стрільців: один не промахується ніколи, другий влучає двічі з трьох, третій — раз із трьох. Хто виживає найчастіше? Це задача на нашому сайті — труель. Спробуйте до відповіді.'),
      show: { title: t('Who survives most often?', 'Хто виживає найчастіше?'), sub: t('The truel: a puzzle on the site', 'Труель: задача на сайті'), visual: { kind: 'truel', who: TRUEL } } },

    // ---- 5. hide and wait
    { chapter: t('Hide and wait', 'Ховатися і чекати'), say: t('Part five. Hide and wait.', 'Частина п’ята. Ховатися і чекати.'),
      show: { clip: [F.hide, F.runner], part: { n: 5, name: t('Hide and wait', 'Ховатися і чекати') }, now: true, dim: .45 } },
    { say: t('The simplest strategy is to hide, and let the others kill each other. It’s a war of attrition: whoever holds out longest wins — but waiting costs food, water and strength.',
        'Найпростіше — сховатися, поки інші б’ються. Це війна на виснаження: виграє той, хто протримається довше, але чекання коштує їжі, води й сил.'),
      show: { clip: [F.grass, F.crawl, F.shadow, F.runs, F.mine, F.drones], caption: t('A war of attrition: waiting costs food, water and strength', 'Війна на виснаження: чекання коштує їжі, води й сил') } },
    { say: t('If everyone hid, the show would be dull. So the Gamemakers raise the price of waiting: fires, an arena that closes in, a feast at the Cornucopia with something you badly need.',
        'Якби всі ховалися, шоу було б нудним. Тож Гейммейкери піднімають ціну чекання: пожежі, арена, що стискається, бенкет біля Рогу з тим, що вам конче потрібно.'),
      show: { clip: [F.smoke, F.fire, F.runner, F.burning, F.ball, F.boom], caption: t('The Gamemakers raise the price of waiting', 'Гейммейкери піднімають ціну чекання') } },
    { say: t('Price wars and bidding contests work the same way. How it drags in even sensible people — that’s the dollar auction, another puzzle on the site.',
        'Цінові війни й торги працюють так само. Як це затягує навіть розумних людей — показує аукціон за долар, ще одна задача на сайті.'),
      show: { title: t('Price wars and bidding contests', 'Цінові війни й торги'), sub: t('How it drags in sensible people: the dollar auction, a puzzle on the site', 'Як це затягує розумних людей: аукціон за долар, задача на сайті') } },

    // ---- 6. change the game
    { chapter: t('Change the game', 'Змінити гру'), say: t('Part six. Change the game.', 'Частина шоста. Змінити гру.'),
      show: { clip: F.sits, part: { n: 6, name: t('Change the game', 'Змінити гру') }, now: true, dim: .45 } },
    { say: t('The two most famous moves in the series aren’t good play within the rules. They change the rules.',
        'Два найвідоміші ходи в серії — не добра гра за правилами. Вони змінюють самі правила.'),
      show: { title: t('The two most famous moves change the rules', 'Два найвідоміші ходи змінюють правила') } },
    { say: t('In the first book, Katniss and Peeta are the last two alive — and the promise that two can win is taken back. So they hold out poisonous berries, ready to eat them together. The Gamemakers need a victor: Games without one are a failure. Backing down is cheaper for them.',
        'У першій книжці Катніс і Піта лишаються вдвох — і обіцянку, що перемогти можуть двоє, скасовують. Тоді вони беруть отруйні ягоди й готові з’їсти їх разом. Гейммейкерам потрібен переможець: Ігри без нього — провал. Відступити їм дешевше.'),
      show: { title: t('The berries', 'Ягоди'), sub: t('The threat is credible: the berries are already in hand', 'Погроза переконлива: ягоди вже в руках'), visual: { kind: 'berries', items: [
        { value: t('No victor', 'Без переможця'), label: t('a failure for the Capitol', 'провал для Капітолію'), at: .45 }, { value: t('Two victors', 'Двоє переможців'), label: t('cheaper: they back down', 'дешевше: вони відступають'), hi: true, at: .75 }] } } },
    { say: t('Thomas Schelling described this in nineteen sixty: sometimes the strongest move is to cut off your own retreat — so the other side has to give way.',
        'Томас Шеллінг описав це в тисяча дев’ятсот шістдесятому: іноді найсильніший хід — відрізати собі відступ, щоб поступився інший.'),
      show: { title: t('Cut off your own retreat, and the other side has to give way', 'Відріжте собі шлях назад — і поступитися доведеться іншій стороні'), sub: t('Thomas Schelling, The Strategy of Conflict, 1960', 'Томас Шеллінг, «Стратегія конфлікту», 1960'), size: 60 } },
    { say: t('At the fiftieth Games, Haymitch notices that the edge of the arena is a force field: it throws back anything that hits it. In the final fight an axe is thrown at him. He ducks — it bounces off the field, and kills his opponent.',
        'На п’ятдесятих Іграх Геймітч помічає, що край арени — силове поле: воно відкидає все назад. У фіналі в нього кидають сокиру. Він пригинається — сокира відскакує від поля і вбиває суперницю.'),
      show: { clip: [F.field, F.rival, F.fight1, F.fight2, F.arms, F.arms2, F.tunnel, F.haymitch, F.rise], caption: t('The arena’s edge throws back anything that hits it', 'Край арени відкидає назад усе, що в нього влучає') } },
    { say: t('He won by understanding the rules better than anyone. So before you optimise your moves, check whether you can change the payoffs: a public promise that’s costly to break, a clause in a contract nobody read closely.',
        'Він переміг, бо зрозумів правила краще за всіх. Тож перш ніж оптимізувати ходи, спробуйте змінити виграші: публічна обіцянка, яку дорого порушити, пункт договору, який ніхто не читав.'),
      show: { title: t('Before you optimise your moves, check if you can change the payoffs', 'Перш ніж оптимізувати ходи, перевірте, чи можна змінити виграші'), size: 60 } },

    // ---- 7. the whole arena
    { chapter: t('The whole arena', 'Уся арена'), say: t('Part seven. Thousands of Hunger Games.', 'Частина сьома. Тисячі Голодних ігор.'),
      show: { clip: F.ring, part: { n: 7, name: t('Thousands of Hunger Games', 'Тисячі Голодних ігор') }, now: true, dim: .45 } },
    { say: t('Each model so far looked at one moment. So we built the whole arena: twenty-four tributes, six of them Careers — and you, from District Twelve. You get five qualities and points to spread between them; the older you are, the more points.',
        'Кожна модель досі бачила один момент. Тож ми зібрали всю арену: двадцять чотири трибути, шестеро — кар’єристи, і ви — з дванадцятого округу. У вас п’ять якостей і очки на них: що ви старші, то очок більше.'),
      show: { title: t('Build your tribute', 'Зберіть свого трибута'), sub: t('Age 15: 25 points to spread', 'Вік 15: 25 очок'), visual: { kind: 'stats', rows: t(STATS.en.map(label => ({ label, v: 5 })), STATS.uk.map(label => ({ label, v: 5 }))), foot: t('Careers: 1 point more, mostly in strength and agility', 'Кар’єристи: на 1 очко більше, переважно в силу й спритність') } } },
    { say: t('At the gong you choose: run to the horn, grab from the edge, or flee. Then, every day: hide, forage, or hunt. Meetings, fights, hunger, Gamemaker traps — and chance in every game.',
        'Після гонгу ви обираєте: бігти до Рогу, схопити з краю чи тікати. Потім щодня: ховатися, шукати їжу чи полювати. Зустрічі, бійки, голод, пастки Гейммейкерів — і щоразу випадок.'),
      show: { title: t('How a game goes', 'Як іде гра'), visual: { kind: 'list', at: [.05, .35, .65],
        items: t(['Day 0: the horn, the edge, or flee', 'Every day: hide, forage, or hunt', 'Meetings, fights, hunger, traps'], ['День 0: Ріг, край чи втеча', 'Щодня: ховатися, шукати їжу чи полювати', 'Зустрічі, бійки, голод, пастки']) } } },
    { say: t('One example from the model. You have fives across the board, and a Career with a weapon from the horn finds you. Fight — and you win six times in a hundred. Run — and you get away about a third of the time. With speed nine instead of five, seventy-one percent.',
        'Приклад із моделі. У вас п’ятірки в усьому, і вас знаходить кар’єрист зі зброєю. Битва — шість перемог зі ста. Втеча вдається десь у третині випадків, а зі швидкістю дев’ять — у сімдесяти одному відсотку.'),
      show: { title: t('A Career with a weapon finds you', 'Вас знаходить кар’єрист зі зброєю'), sub: t('You: fives across the board', 'Ви: п’ятірки в усьому'), visual: { kind: 'cards', at: [.3, .5, .8], items: [
        { value: '6%', label: t('you win the fight', 'ви виграєте бійку') }, { value: '34%', label: t('you get away', 'ви втечете') }, { value: '71%', label: t('get away with speed 9', 'втечете зі швидкістю 9'), hi: true }] } } },
    { say: t('So, with fives everywhere: which start wins most often? The horn, the edge, or running away?',
        'Тож із п’ятірками в усьому — який старт виграє найчастіше? Ріг, край чи втеча?'),
      show: { question: { q: t('All fives, age 15. Which start wins most often?', 'П’ятірки в усьому, вік 15. Який старт виграє найчастіше?'), options: t(['Run to the horn', 'Grab from the edge', 'Flee'], ['Бігти до Рогу', 'Схопити з краю', 'Тікати']) } } },
    { say: t('Play it yourself in the article — two thousand games for every choice. I won’t spoil the numbers. But one pattern held in every version of the rules we tried: hunting was always the worst, strength without wits saved nobody, and those who stayed out of the fight and used their wits did best.',
        'Зіграйте самі в статті — дві тисячі ігор на кожен вибір. Чисел не розкриватиму. Але в кожній версії правил повторювалося одне: полювання завжди було найгіршим, сила без кмітливості не рятувала, а найкраще йшло тим, хто не ліз у бійку й діяв з головою.'),
      show: { title: t('The pattern in every version of the rules', 'Що повторювалося в кожній версії правил'), visual: { kind: 'list', at: [.35, .55, .75],
        items: t(['Hunting was always the worst', 'Strength without wits saved nobody', 'Staying out of fights and using your wits did best'], ['Полювання завжди найгірше', 'Сила без кмітливості нікого не рятувала', 'Найкраще — не лізти в бійку й покладатися на кмітливість']) } } },
    { say: t('Then we tested the model against the book. We tuned it on just two things: eleven deaths at the horn, and Careers rarely dying there. Here are the book’s seventy-fourth Games, day by day.',
        'Потім ми перевірили модель на книжці. Налаштовували лише дві речі: одинадцять смертей біля Рогу і те, що кар’єристи там рідко гинуть. Ось сімдесят четверті Ігри з книжки, день за днем.'),
      show: { title: t('The 74th Games, day by day', '74-ті Ігри, день за днем'), sub: t('Tributes alive at the end of each day, in the book', 'Скільки трибутів живі наприкінці кожного дня, у книжці'), visual: { kind: 'curve', steps: true, x0: 0, x1: 18, y0: 0, y1: 24, points: [[0, 24], ...BOOK.map((v, d) => [d + .001, v]), [18, 2]], xticks: [0, 3, 6, 9, 12, 15, 18], yticks: [0, 6, 12, 18, 24], xlabel: t('day (0 = the Cornucopia)', 'день (0 = Ріг достатку)'), drawShare: .75,
        marks: [{ x: 0, y: 13, label: t('13 after the horn', '13 після Рогу'), at: .2 }, { x: 18, y: 2, label: t('two victors', 'двоє переможців'), left: true, at: .9 }] } } },
    { say: t('Where do the model and the book part ways — at the start, in the middle, or at the end? And who dies faster in the book than in the model? Guess — and then check it in the article.',
        'Де модель і книжка розходяться — на початку, в середині чи в кінці? І хто в книжці гине швидше, ніж у моделі? Вгадайте — а потім перевірте в статті.'),
      show: { question: { q: t('Where do the model and the book differ most?', 'Де модель і книжка розходяться найбільше?'), options: t(['At the start', 'In the middle', 'At the end'], ['На початку', 'У середині', 'У кінці']), pause: t('Guess, then check in the article', 'Вгадайте, потім перевірте в статті') } } },

    // ---- takeaways
    { chapter: t('Takeaways', 'Висновки'), say: t('So, what carries over to ordinary life and work?', 'Тож що з цього знадобиться в житті й роботі?'),
      show: { part: { name: t('What to take away', 'Що з цього взяти собі') } } },
    { say: t('What’s unlikely for you happens to someone every year. Don’t run to the centre just because you’re stronger than most: compare yourself with those who’ll run there too.',
        'Малоймовірне для вас щороку стається з кимось. Сильніші за більшість? Порівнюйте себе з тими, хто теж біжить у центр.'),
      show: { visual: { kind: 'list', wide: true, size: 38, items: TAKE, at: [.05, .45, 1, 1, 1, 1] } } },
    { say: t('If you set the prize, you decide how much effort the players burn on each other. Cooperation holds while there’s a tomorrow. Waiting has a price — and someone can change it.',
        'Хто ставить приз, визначає, скільки сил гравці спалять одне на одного. Співпраця живе, поки є завтра. Чекання має ціну — і її можна змінити.'),
      show: { visual: { kind: 'list', wide: true, size: 38, items: TAKE, at: [-1, -1, .05, .4, .7, 1.2] } } },
    { say: t('And sometimes, the best move is to change the rules.', 'І іноді найкращий хід — змінити правила.'),
      show: { visual: { kind: 'list', wide: true, size: 38, items: TAKE, hi: 5, at: [-1, -1, -1, -1, -1, 0] } } },
    { say: t('The simulator, the reaping model and all the sources are in the article. The link is in the description.',
        'Симулятор, модель жнив і всі джерела — у статті. Посилання в описі.'),
      show: { end: { title: t('Build a tribute, play 2,000 Games', 'Зберіть трибута, зіграйте 2 000 ігор'), sub: t('The simulator, the reaping model and all the sources are in the article', 'Симулятор, модель жнив і всі джерела — у статті') } } },
  ],
});

// every shot, for checking the cuts (review sheet in the README «Long videos»)
export const SHOTS = F;
