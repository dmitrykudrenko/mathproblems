// The long horizontal video for blog/holiday-paradoxes: the article's five December situations and its short rules,
// one continuous narration (long.mjs), English and Ukrainian ({ en, uk } pairs via t()).
// What it answers and what it leaves to the site:
// - the article's own guesses (one circle, wish list, the bill, the dance floor, three queues, 31 December,
//   the drive, the fairy lights) are answered, as the article answers them right after the guess;
// - the hat-check problem (how often someone draws themselves) and Condorcet's paradox (who sets the order
//   of the pairs) are site puzzles: named, never answered.
// Numbers, all from the page, re-checked in Python (exact) on 2026-12-10:
// - one circle among derangements: (n−1)!/D(n) = 0.2718 for 10, 0.1359 for 20 (≈ e/n); the 1,000 draws on screen
//   are a seeded run of the article's own procedure (redraw while anyone drew themselves);
// - Gino & Flynn 2011 (five studies), Flynn & Adams 2009, Waldfogel 1993 (84% / 66%), List & Shogren 1998 (135%);
// - Gneezy, Haruvy & Yafe 2004: groups of six, 37 / 51 / 82 shekels, 19 of 24 preferred paying for themselves;
//   $15 dessert, 6 people: $2.50 each; worth $5 to you;
// - dinner vote 4 / 3 / 3, pairwise: pizza loses 4 to 6;
// - Granovetter 1978: thresholds 0…99, threshold 1 → 2: one dancer;
// - three identical queues: yours fastest 1/3 of trips (the 100 trips on screen: a seeded run, 5 shoppers, exp. service);
// - M/M/1: ρ/(1−ρ): 0.9/0.1 = 9, 0.945/0.055 = 17.2 (×1.91, «almost twice»);
// - 120 km at 60 and back at 90: 2 h + 1 h 20 min, 240 km / 3 h 20 min = 72 km/h; prices $10 / $20 → $13.33;
// - 0.99^100 = 0.366; blinks 10/min × 0.25 s → 4.17%, (1 − 1/24)^20 = 0.427 (the article rounds it down to 42%;
//   its 27% for 30 people is 27.9%), Svenson & Barnes (CSIRO, 2006): n/3 shots, ≈ 6–7 for 20; 0.95^10 = 0.599.
// Footage: Pexels (licence allows edits, no credit needed; no AI clips), video/footage/pexels/ (git-ignored):
//   6518170 sweater party with presents, 6519523 a drawn name held up, 6519535 opening a gift, 8922360 a toast,
//   8922355 a waiter serving, 6816190 paying by card, 2487916 a disco ball, 7269154 a full dance floor,
//   7205208 dancing feet, 4249560 checkouts, 8421356 a cashier, 854634 trolleys, 11005883 + 6466836 snowy roads,
//   10548742 a night jam, 6415589 strings of lights, 6543336 a tree in white lights, 6314621 golden lights.
// Voice: the podcast hosts' library voices (Lowell, Maksym), not Dmytro's clone; the description says the voice is AI.
// Subscribe moment: YouTube's own subscribe reminder at the start of part 3 (≈ the middle), not a spoken line.
import { makeLong } from './long.mjs';
import { HOLIDAY_VIS } from './visuals-holiday.mjs';

const P = (id, at, len, label, x = .5) => ({ box: 'iw:ih:0:0', src: `pexels/${id}.mp4`, at, len, x, label });
const F = {
  party: P(6518170, 0, 7, 'a sweater party, presents on the sofa'),
  party2: P(6518170, 7.5, 7, 'the party: opening presents'),
  name: P(6519523, 0.4, 6, 'a drawn name held up'),
  gift: P(6519535, 1, 8, 'opening a gift'),
  gift2: P(6519535, 10, 8, 'a gift, laughing'),
  toast: P(8922360, 1, 8, 'friends raise glasses'),
  toast2: P(8922360, 12, 8, 'a toast at a long table'),
  waiter: P(8922355, 3, 8, 'a waiter serving a table'),
  waiter2: P(8922355, 12, 8, 'dinner at the table'),
  pay: P(6816190, 1, 8, 'paying by card'),
  ball: P(2487916, 0, 9, 'a disco ball, nobody dancing'),
  floor: P(7269154, 3, 8, 'a full dance floor'),
  floor2: P(7269154, 18, 8, 'dancing, the floor full'),
  feet: P(7205208, 0, 6, 'dancing feet on a neon floor'),
  tills: P(4249560, 0, 9, 'a row of busy checkouts'),
  cashier: P(8421356, 0, 8, 'a cashier serving'),
  carts: P(854634, 2, 10, 'shopping trolleys, people behind'),
  snow: P(11005883, 10, 8, 'a snowy country road from the car'),
  snow2: P(11005883, 30, 8, 'driving through snow'),
  forest: P(6466836, 0, 10, 'a car on a snowy forest road'),
  jam: P(10548742, 5, 6, 'a traffic jam at night'),
  lights: P(6415589, 2, 8, 'strings of warm lights'),
  lights2: P(6415589, 14, 8, 'warm lights close up'),
  tree: P(6543336, 0, 7, 'a tree in white lights'),
  gold: P(6314621, 0, 9, 'golden lights on a tree'),
};

const t = (en, uk) => ({ en, uk });
const NAMES = t(['Anna', 'Max', 'Olya', 'Dan', 'Sofia', 'Tom', 'Ihor', 'Kate', 'Lena', 'Petro'], ['Анна', 'Макс', 'Оля', 'Денис', 'Софія', 'Тарас', 'Ігор', 'Катя', 'Лена', 'Петро']);
const ONE = [3, 5, 6, 7, 0, 9, 8, 1, 4, 2];      // one circle of ten
const BROKEN = [4, 7, 6, 9, 8, 0, 2, 3, 1, 5];   // Olya ↔ Ihor, the other eight in their own circle
const PIZZA = '#C8283C', SUSHI = '#2A6FD1', GEO = '#2E8B57';
const DINNER = [{ n: 4, label: t('Pizza', 'Піца'), col: PIZZA }, { n: 3, label: t('Sushi', 'Суші'), col: SUSHI }, { n: 3, label: t('Georgian', 'Грузинська'), col: GEO }];
const pct = x => `${Math.round(x * 100)}%`;

export default makeLong({
  url: t('mathparadoxes.com/blog/holiday-paradoxes', 'mathparadoxes.com/uk/blog/holiday-paradoxes'),
  voices: { en: 'XxGp0QgHUscY6yYqUxAi', uk: 'qvhL3dhtQNNhpYU0Ey9w' },
  tint: '#D6EEDF', accent: '#C8283C', accentOnClip: '#FF7A85', glow: '255,201,77', motif: 'snow', vis: HOLIDAY_VIS,
  beats: [
    // ---- cold open
    { say: t('In December we do things we rarely do the rest of the year. We draw names from a hat, split the bill, stand in queues… and drive to family.',
        'У грудні ми робимо те, що рідко робимо решту року. Тягнемо імена з шапки, ділимо рахунок на всіх, стоїмо в чергах… і їдемо до рідних.'),
      show: { clip: [F.party, F.toast, F.tills, F.snow] } },
    { say: t('And that is exactly where intuition often goes wrong. Here are a few ordinary holiday situations — and the maths hiding in each one.',
        'Саме тут інтуїція часто помиляється. Ось кілька звичайних святкових ситуацій — і математика, що ховається в кожній.'),
      show: { clip: [F.lights, F.party2], title: t('Holiday paradoxes', 'Святкові парадокси'), sub: t('Where does intuition fail in December?', 'Де інтуїція помиляється в грудні?') } },
    { say: t('Five stories, each with a question. When I ask — pause the video, and make your guess before I answer.',
        "П'ять історій, у кожній запитання. Коли я питаю — зупиніть відео й вгадайте, перш ніж я відповім."),
      show: { visual: { kind: 'list', wide: true, size: 42, marks: ['1', '2', '3', '4', '5'], items: t(
        ['Presents: Secret Santa and the wish list', 'At the table: the bill and where to go', 'At the party: who starts dancing', 'Shopping and the road: queues and average speed', 'At home: the fairy lights'],
        ['Подарунки: Таємний Санта і список побажань', 'За столом: рахунок і куди піти', 'На вечірці: хто почне танцювати', 'Покупки і дорога: черги й середня швидкість', 'Вдома: гірлянда']) } } },

    // ---- 1. presents
    { chapter: t('Presents', 'Подарунки'), say: t('Part one. Presents.', 'Частина перша. Подарунки.'),
      show: { clip: F.name, part: { n: 1, name: t('Secret Santa and the wish list', 'Таємний Санта і список побажань') }, now: true, dim: .45 } },
    { say: t('Secret Santa. Everyone writes their name on a slip, the slips are mixed, and everyone draws one. The name you draw is the person you buy a present for. Draw yourself — and you draw again.',
        'Таємний Санта. Кожен пише своє ім’я на папірці, папірці перемішують, і кожен тягне один. Чиє ім’я витягли — тому й купуєте подарунок. Витягли себе — тягнете знову.'),
      show: { clip: [F.name, F.gift], caption: t('The name you draw is who you buy for', 'Чиє ім’я витягли — тому й подарунок') } },
    { say: t('At the party, presents are often handed over in a chain. Someone gives a present to the person they drew. Now it’s that person’s turn… and so on. If the draw makes one circle, the chain goes round everyone and back to the start.',
        'На вечірці подарунки часто вручають ланцюжком. Хтось дарує тому, кого витягнув. Тепер черга цієї людини… і так далі. Якщо жеребкування склалося в одне коло, ланцюжок обійде всіх і повернеться до першого.'),
      show: { title: t('The presents go round in a chain', 'Подарунки йдуть ланцюжком'), sub: t('Each arrow: from giver to recipient', 'Кожна стрілка: від того, хто дарує, до того, хто отримує'),
        visual: { kind: 'santa', perm: ONE, names: NAMES } } },
    { say: t('But if Olya drew Ihor, and Ihor drew Olya — the chain closes on the two of them. And someone has to start a new one for everyone else.',
        'Але якщо Оля витягла Ігоря, а Ігор — Олю, ланцюжок замкнеться на них двох. І для решти хтось має почати новий.'),
      show: { title: t('A draw can split', 'Жеребкування може розпастися'), visual: { kind: 'santa', perm: BROKEN, names: NAMES, label: t('Olya and Ihor drew each other', 'Оля та Ігор витягли одне одного') } } },
    { say: t('There are ten of you. The draw worked: nobody drew themselves. What’s the chance that all the presents go round in one circle?',
        'Вас десятеро. Жеребкування вдалося: ніхто не витягнув себе. Яка ймовірність, що всі подарунки підуть одним колом?'),
      show: { question: { q: t('10 people, nobody drew themselves. The chance that the presents go round all ten in one circle:', '10 людей, ніхто не витягнув себе. Імовірність, що подарунки обійдуть усіх десятьох одним колом:'),
        options: t(['About 90%', 'About 50%', 'About 25%', 'Under 5%'], ['Близько 90%', 'Близько 50%', 'Близько 25%', 'Менше 5%']) } } },
    { say: t('Only about twenty-seven percent. Here are a thousand draws. Red: the presents went round in one circle. Most of the time the draw breaks into several circles.',
        'Лише близько двадцяти семи відсотків. Ось тисяча жеребкувань. Червоні: подарунки пішли одним колом. Найчастіше жеребкування розпадається на кілька кіл.'),
      show: { visual: { kind: 'draws', wide: true, n: 10, N: 1000, seed: 7, count: t((k, m) => `One circle: ${k} of ${m}`, (k, m) => `Одне коло: ${k} з ${m}`) } } },
    { say: t('For n people, the chance of one circle is about two point seven two divided by n. Twenty-seven percent for ten people, fourteen for twenty. The bigger the party, the rarer one circle becomes.',
        'Для n людей імовірність одного кола — приблизно два і сімдесят дві сотих, поділені на n. Двадцять сім відсотків для десятьох, чотирнадцять для двадцятьох. Що більша компанія, то рідше виходить одне коло.'),
      show: { title: t('One circle ≈ 2.72 / n', 'Одне коло ≈ 2,72 / n'), size: 50, visual: { kind: 'cards', items: [{ value: '27%', label: t('10 people', '10 людей'), hi: true }, { value: '14%', label: t('20 people', '20 людей') }], at: [.3, .6] } } },
    { say: t('And how often someone draws themselves in the first place? That’s a separate puzzle on the site: the hat-check problem.',
        'А як часто хтось узагалі витягує себе? Це окрема задача на сайті: задача про капелюхи.'),
      show: { clip: [F.name], caption: t('How often does someone draw themselves? The hat-check problem, on the site', 'Як часто хтось витягує себе? Задача про капелюхи — на сайті') } },
    { say: t('Want one circle every time? Let the organiser shuffle the names and write them in a ring: the first gives to the second, the second to the third, the last to the first. Nobody draws themselves, and nothing needs redrawing. The organiser tells each person only their own recipient — so the secret stays.',
        'Хочете одне коло щоразу? Нехай організатор перемішає імена й випише їх по колу: перший дарує другому, другий — третьому, останній — першому. Ніхто не витягне себе, і нічого не треба перетягувати. Організатор каже кожному лише його отримувача — тож таємниця зберігається.'),
      show: { title: t('One circle, every time', 'Одне коло щоразу'), sub: t('Shuffle the names, write them in a ring', 'Перемішайте імена й випишіть по колу'), visual: { kind: 'santa', perm: [1, 2, 3, 4, 5, 6, 7, 8, 9, 0], names: NAMES } } },
    { say: t('Now the present itself. A friend has made a wish list. What will she like more: something from the list — or a surprise you picked yourself?',
        'Тепер сам подарунок. Подруга склала список побажань. Що їй сподобається більше: щось зі списку — чи сюрприз, який ви обрали самі?'),
      show: { question: { q: t('A friend has made a wish list. What will she like more?', 'Подруга склала список побажань. Що їй сподобається більше?'),
        options: t(['A surprise: it shows you thought of her', 'Something from the list', 'No difference'], ['Сюрприз: видно, що ви думали про неї', 'Щось зі списку', 'Без різниці']) } } },
    { say: t('Something from the list. Francesca Gino and Francis Flynn tested this in five studies. People appreciate what they asked for more — and even see it as more thoughtful. Givers are sure their own choice will do just as well.',
        'Щось зі списку. Франческа Джино і Френсіс Флінн перевірили це у п’яти дослідженнях. Люди більше цінують те, що самі просили, — і навіть вважають такий подарунок уважнішим. А ті, хто дарує, певні, що їхній вибір сподобається не менше.'),
      show: { clip: [F.gift2, F.party2], title: t('From the list wins', 'Перемагає список'), sub: t('Gino & Flynn, 2011: five studies', 'Джино і Флінн, 2011: п’ять досліджень') } },
    { say: t('Price shows the same gap. Givers believe a pricier present is appreciated more. Among recipients, appreciation wasn’t linked to price at all.',
        'З ціною та сама розбіжність. Ті, хто дарує, вірять, що дорожчий подарунок цінують більше. А в тих, хто отримує, вдячність із ціною не пов’язана.'),
      show: { title: t('Flynn & Adams, 2009', 'Флінн і Адамс, 2009'), sub: t('Engagement rings and birthday presents', 'Обручки і подарунки на день народження'),
        visual: { kind: 'cards', items: [{ value: t('Givers', 'Дарують'), label: t('pricier = appreciated more', 'дорожче = цінують більше'), size: 72 }, { value: t('Recipients', 'Отримують'), label: t('no link to price', 'зв’язку з ціною немає'), size: 72, hi: true }], at: [.15, .55] } } },
    { say: t('And how much value do presents lose? Joel Waldfogel asked students to value the presents they’d received: eighty-four percent of the price on average, in another survey just sixty-six. But when John List and Jason Shogren ran a real auction, where presents could actually be sold — a hundred and thirty-five percent. A present is worth more than it costs, because it’s from someone. So the lesson isn’t “give money”. It’s “ask what they want”.',
        'А скільки вартості подарунки «втрачають»? Джоел Волдфогел попросив студентів оцінити отримані подарунки: у середньому вісімдесят чотири відсотки ціни, в іншому опитуванні — лише шістдесят шість. Але Джон Ліст і Джейсон Шогрен провели справжній аукціон, де подарунки можна було продати, — і отримали сто тридцять п’ять відсотків. Подарунок вартий більше, ніж коштує, бо він від когось. Тож висновок не «даруйте гроші». А «спитайте, чого хочуть».'),
      show: { title: t('What a present is worth, as % of its price', 'Скільки вартий подарунок, % від ціни'), visual: { kind: 'bars', wide: true, max: 140, rows: [
        { label: t('Waldfogel, 1993', 'Волдфогел, 1993'), value: 84, text: '84%' }, { label: t('Another survey', 'Інше опитування'), value: 66, text: '66%' }, { label: t('Real auction, 1998', 'Аукціон, 1998'), value: 135, text: '135%', hi: true, at: .55 }] } } },

    // ---- 2. at the table
    { chapter: t('At the table', 'За столом'), say: t('Part two. At the table.', 'Частина друга. За столом.'),
      show: { clip: F.toast2, part: { n: 2, name: t('Splitting the bill, and where to go', 'Рахунок порівну і куди піти') }, now: true, dim: .45 } },
    { say: t('A group agrees to split the restaurant bill equally. It’s convenient: nobody has to work out who ordered what.',
        'Компанія домовляється поділити рахунок у ресторані порівну. Зручно: ніхто не рахує, хто що замовив.'),
      show: { clip: [F.waiter, F.pay], caption: t('The bill, split equally', 'Рахунок — порівну') } },
    { say: t('What happens to the orders when the bill is split equally, instead of everyone paying for themselves?',
        'Що стається із замовленнями, коли рахунок ділять порівну, а не кожен платить за себе?'),
      show: { question: { q: t('The bill is split equally instead of everyone paying for themselves. People order…', 'Рахунок ділять порівну замість того, щоб кожен платив за себе. Люди замовляють…'),
        options: t(['More', 'The same', 'Less: it’s awkward on others’ money'], ['Більше', 'Так само', 'Менше: незручно за чужі гроші']) } } },
    { say: t('More. Uri Gneezy, Ernan Haruvy and Hadas Yafe invited students to a restaurant in groups of six. Paying for themselves, they ordered thirty-seven shekels each. With the bill split equally — fifty-one. With a free meal — eighty-two. And yet nineteen of the twenty-four asked would rather each pay for themselves.',
        'Більше. Урі Ґнізі, Ернан Гаруві і Гадас Яфе запросили студентів до ресторану групами по шість. Коли кожен платив за себе, замовляли на тридцять сім шекелів на людину. Коли рахунок ділили порівну — на п’ятдесят один. Коли їжа була безкоштовна — на вісімдесят два. І все ж дев’ятнадцять із двадцяти чотирьох опитаних хотіли б платити кожен за себе.'),
      show: { title: t('Gneezy, Haruvy & Yafe, 2004', 'Ґнізі, Гаруві і Яфе, 2004'), sub: t('Groups of six, shekels per person', 'Групи по шість, шекелів на людину'), visual: { kind: 'bars', max: 90, rows: [
        { label: t('Each pays', 'Кожен за себе'), value: 37, text: '37' }, { label: t('Split equally', 'Порівну'), value: 51, text: '51', hi: true, at: .35 }, { label: t('Free', 'Безкоштовно'), value: 82, text: '82', at: .55 }] } } },
    { say: t('Why? Paying for yourself, you’d order a fifteen-dollar dessert only if it’s worth fifteen dollars to you. Split six ways, your dessert costs you two fifty. The others pay the rest.',
        'Чому? Коли платите за себе, ви замовите десерт за п’ятнадцять доларів, лише якщо він вартий для вас п’ятнадцяти. Коли рахунок ділять на шістьох, ваш десерт коштує вам два п’ятдесят. Решту платять інші.'),
      show: { title: t('Your dessert, split six ways', 'Ваш десерт, поділений на шістьох'), visual: { kind: 'plate', price: '$15', n: 6, share: '$2.50', whole: t('your dessert', 'ваш десерт'), yours: t('what it costs you', 'скільки він коштує вам') } } },
    { say: t('So you order it — even if it’s only worth five dollars to you. But everyone reasons the same way. In the end each person pays a sixth of six desserts: the same fifteen dollars, for a dessert worth five.',
        'Тож ви його замовляєте — навіть якщо він вартий для вас лише п’яти доларів. Але так міркує кожен. У підсумку кожен платить шосту частину шести десертів: ті самі п’ятнадцять доларів за десерт, що вартий п’яти.'),
      show: { title: t('Everyone reasons the same way', 'Так міркує кожен'), visual: { kind: 'cards', items: [{ value: '$2.50', label: t('the price you see', 'ціна, яку ви бачите') }, { value: '$15', label: t('what you pay in the end', 'скільки платите в підсумку'), hi: true }, { value: '$5', label: t('what it’s worth to you', 'скільки він вартий для вас') }], at: [.1, .45, .7] } } },
    { say: t('The same thing happens with a shared department budget, or a shared cloud bill. Each person sees only their share of the cost — and gets the whole benefit. That’s why limits and per-team cost reports work better than appeals to save.',
        'Те саме відбувається зі спільним бюджетом відділу чи спільним рахунком за хмару. Кожен бачить лише свою частку витрат — і отримує всю вигоду. Тому ліміти й звіти про витрати кожної команди працюють краще за заклики економити.'),
      show: { clip: [F.waiter2], caption: t('At work: a shared budget works the same way', 'У роботі: спільний бюджет працює так само') } },
    { say: t('Now — where to go. Ten people are choosing a place for a holiday dinner. Four want pizza, three want sushi, three want Georgian food. Everyone votes at once: pizza wins, four against three and three.',
        'Тепер — куди піти. Десятеро обирають місце для святкової вечері. Четверо хочуть піцу, троє — суші, троє — грузинську кухню. Усі голосують одночасно: перемагає піца, чотири проти трьох і трьох.'),
      show: { title: t('Everyone votes at once', 'Усі голосують одночасно'), visual: { kind: 'votes', groups: DINNER } } },
    { say: t('But if the sushi and Georgian fans all rank pizza last, six people out of ten end up where they least wanted to go. Vote in pairs instead: first sushi against Georgian, then the winner against pizza. Pizza loses, four to six.',
        'Але якщо прихильники суші й грузинської ставлять піцу на останнє місце, шестеро з десяти підуть туди, куди хотіли найменше. Голосуйте попарно: спершу суші проти грузинської, потім переможець проти піци. Піца програє, чотири проти шести.'),
      show: { title: t('Votes in pairs', 'Попарне голосування'), visual: { kind: 'votes', groups: DINNER, pair: [0, 1], side: g => (g ? 1 : 0), pileLabels: [t('Pizza', 'Піца'), t('The other two', 'Двоє інших')] } } },
    { say: t('But voting in pairs has its own catch: it matters who sets the order of the pairs. How much — that’s Condorcet’s paradox, a puzzle on the site.',
        'Але й попарне голосування має свою пастку: важливо, хто визначає порядок пар. Наскільки — це парадокс Кондорсе, задача на сайті.'),
      show: { clip: [F.toast], caption: t('Who sets the order of the pairs? Condorcet’s paradox, on the site', 'Хто визначає порядок пар? Парадокс Кондорсе — на сайті') } },

    // ---- 3. at the party
    { chapter: t('At the party', 'На вечірці'), say: t('Part three. At the party: who starts dancing?', 'Частина третя. На вечірці: хто почне танцювати?'),
      show: { clip: F.ball, part: { n: 3, name: t('Who starts dancing', 'Хто почне танцювати') }, now: true, dim: .45 } },
    { say: t('The music is on, and the dance floor is empty. Nobody wants to go first. Everyone has a threshold: “I’ll go if at least this many people are already dancing”. One person needs one other. Someone else needs twenty. And someone is ready to start alone.',
        'Музика грає, а танцпол порожній. Ніхто не хоче йти першим. У кожного є поріг: «Піду, якщо вже танцює хоча б стільки людей». Комусь потрібен хоч один, комусь — двадцять. А хтось готовий почати сам.'),
      show: { clip: [F.ball, F.feet], caption: t('Everyone has a threshold', 'У кожного свій поріг') } },
    { say: t('In nineteen seventy-eight the sociologist Mark Granovetter used this model to describe how a crowd suddenly starts doing something together. Take a hundred guests, with thresholds zero, one, two… up to ninety-nine. The first starts alone, the second needs one, the third two… and in the end, everyone dances.',
        'У тисяча дев’ятсот сімдесят восьмому соціолог Марк Грановеттер описав цією моделлю, як натовп раптом починає щось робити разом. Візьмімо сто гостей із порогами нуль, один, два… до дев’яноста дев’яти. Перший починає сам, другому потрібен один, третьому — двоє… і зрештою танцюють усі.'),
      show: { title: t('Thresholds 0, 1, 2 … 99', 'Пороги 0, 1, 2 … 99'), sub: t('Granovetter, 1978', 'Грановеттер, 1978'), visual: { kind: 'dance', run: true, runAt: .45, unit: t(k => `${k} dancing`, k => `танцюють: ${k}`) } } },
    { say: t('Now the guest with threshold one arrives tired, and their threshold becomes two. How many people will dance now?',
        'Тепер гість із порогом один приходить утомлений, і його поріг стає два. Скільки людей танцюватиме тепер?'),
      show: { question: { q: t('The guest with threshold 1 is tired: their threshold becomes 2. How many will dance?', 'Гість із порогом 1 утомився: його поріг тепер 2. Скільки людей танцюватиме?'),
        options: t(['99: one guest changes nothing', 'About half', 'One'], ['99: один гість нічого не змінить', 'Близько половини', 'Один']) } } },
    { say: t('One. The first guest goes out alone — but now there’s nobody for whom one dancer is enough. The next two both need two. The chain breaks at the very first step, and one person dances all night.',
        'Один. Перший гість виходить сам — але тепер немає нікого, кому вистачить одного танцюриста. Двоє наступних обоє чекають на двох. Ланцюжок рветься на першому ж кроці, і всю ніч танцює одна людина.'),
      show: { title: t('One tired guest', 'Один утомлений гість'), visual: { kind: 'dance', tired: true, tiredAt: .1, run: true, runAt: .35, hi: [0, 2], unit: t(k => `${k} dancing`, k => `танцюють: ${k}`) } } },
    { say: t('Two parties with almost the same people end completely differently. So you can’t tell from what a crowd does what the people in it want. The outcome is decided not by the average guest, but by the few with the lowest thresholds.',
        'Дві вечірки з майже тими самими людьми закінчуються зовсім по-різному. Тож за тим, що робить натовп, не можна сказати, чого хочуть люди в ньому. Результат вирішує не середній гість, а кілька людей із найнижчими порогами.'),
      show: { clip: [F.floor, F.floor2], caption: t('The few with the lowest thresholds decide', 'Вирішують кілька людей із найнижчими порогами') } },
    { say: t('So at a party, don’t try to persuade everyone. Find the two or three who’ll go first. Same with a new product: you look for the first users, not try to convince the whole market.',
        'Тож на вечірці не переконуйте всіх. Знайдіть двох-трьох, хто вийде першим. З новим продуктом так само: шукають перших користувачів, а не переконують увесь ринок.'),
      show: { title: t('Find the first movers', 'Знайдіть перших'), visual: { kind: 'list', size: 42, items: t(['A party: two or three who go first', 'A new habit: the first step, not a convinced majority', 'A product: the first users, not the whole market'], ['Вечірка: двоє-троє, хто вийде першим', 'Нова звичка: перший крок, а не переконана більшість', 'Продукт: перші користувачі, а не весь ринок']) } } },

    // ---- 4. shopping and the road
    { chapter: t('Shopping and the road', 'Покупки і дорога'), say: t('Part four. Shopping, and the road.', 'Частина четверта. Покупки і дорога.'),
      show: { clip: F.tills, part: { n: 4, name: t('The checkout queue and average speed', 'Черга на касі й середня швидкість') }, now: true, dim: .45 } },
    { say: t('You join one of three identical checkout queues. How often will yours be the fastest?',
        'Ви стаєте в одну з трьох однакових черг на касу. Як часто ваша буде найшвидшою?'),
      show: { question: { q: t('Three identical checkout queues. How often is yours the fastest?', 'Три однакові черги на касу. Як часто ваша найшвидша?'),
        options: t(['About half the time', 'About a third of the time', 'Almost never'], ['Приблизно в половині випадків', 'Приблизно в третині випадків', 'Майже ніколи']) } } },
    { say: t('A third. The queues are the same, so any of the three can be the fastest. Five shoppers in each, each served for a random time. You always join the first one.',
        'У третині. Черги однакові, тож найшвидшою може бути будь-яка з трьох. У кожній по п’ятеро покупців, кожного обслуговують випадковий час. Ви завжди стаєте в першу.'),
      show: { visual: { kind: 'queues', wide: true, trips: 1, seed: 10, labels: t(['Yours', 'Queue 2', 'Queue 3'], ['Ваша', 'Черга 2', 'Черга 3']), first: t('first!', 'перша!') } } },
    { say: t('Go shopping a hundred times. In two trips out of three, some other queue really does move faster than yours. The feeling “I always pick the slow one” isn’t fooling you. It’s true — and it isn’t your fault.',
        'Сходіть по покупки сто разів. У двох випадках із трьох якась інша черга справді рухається швидше за вашу. Відчуття «я завжди обираю повільну» вас не обманює. Це правда — і це не ваша провина.'),
      show: { visual: { kind: 'queues', wide: true, trips: 100, seed: 10, labels: t(['Yours', 'Queue 2', 'Queue 3'], ['Ваша', 'Черга 2', 'Черга 3']),
        tally: t((k, m) => `Yours was the fastest ${k} times out of ${m}`, (k, m) => `Ваша була найшвидшою ${k} разів із ${m}`) } } },
    { say: t('Now, the thirty-first of December. The cashier is busy ninety percent of the time. Before the holiday there are five percent more shoppers.',
        'Тепер тридцять перше грудня. Касир зайнятий дев’яносто відсотків часу. Перед святом покупців на п’ять відсотків більше.'),
      show: { clip: [F.cashier, F.carts], caption: t('31 December: 5% more shoppers', '31 грудня: на 5% більше покупців') } },
    { say: t('How much longer will you wait in the queue?', 'Наскільки довше ви чекатимете в черзі?'),
      show: { question: { q: t('The cashier is busy 90% of the time. 5% more shoppers arrive. Your wait gets…', 'Касир зайнятий 90% часу. Покупців стає на 5% більше. Ви чекаєте…'),
        options: t(['5% longer', '20% longer', 'Almost twice as long'], ['На 5% довше', 'На 20% довше', 'Майже вдвічі довше']) } } },
    { say: t('Almost twice as long. The cashier is now busy ninety-four and a half percent of the time — and the free minutes in which the queue clears have halved. In this model the wait is the load divided by the free time: ninety over ten is nine… ninety-four and a half over five and a half is about seventeen.',
        'Майже вдвічі довше. Тепер касир зайнятий дев’яносто чотири з половиною відсотки часу — і вільних хвилин, коли черга розсмоктується, стало вдвічі менше. У цій моделі чекання — це завантаження, поділене на вільний час: дев’яносто на десять — дев’ять… дев’яносто чотири з половиною на п’ять з половиною — близько сімнадцяти.'),
      show: { title: t('Wait = load / free time', 'Чекання = завантаження / вільний час'), sub: t('One checkout, random arrivals and service (M/M/1). The wait in service times of one shopper.', 'Одна каса, випадкові прибуття й обслуговування (M/M/1). Чекання — у середніх часах обслуговування одного покупця.'),
        visual: { kind: 'curve', x0: .5, x1: .98, y0: 0, y1: 50, fn: r => r / (1 - r), yticks: [0, 10, 20, 30, 40, 50], xticks: [.5, .6, .7, .8, .9], xfmt: pct,
          xlabel: t('how busy the cashier is', 'наскільки зайнятий касир'), marks: [{ x: .9, label: '9', at: .55, left: true }, { x: .945, label: '17', at: .75, left: true }] } } },
    { say: t('A support desk, a server or a team taking tasks from a queue behaves the same way. Ninety percent load looks efficient — but it leaves no slack. A small spike doubles the response time. That’s why load is planned with headroom, not to the limit.',
        'Так само поводиться служба підтримки, сервер чи команда, що бере задачі з черги. Дев’яносто відсотків завантаження виглядають ефективно — але не лишають запасу. Невеликий сплеск подвоює час відповіді. Тому навантаження планують із запасом, а не до межі.'),
      show: { clip: [F.tills], caption: t('At work: plan load with headroom, not to the limit', 'У роботі: плануйте навантаження із запасом, а не до межі') } },
    { say: t('Then — the drive to family. Your parents live a hundred and twenty kilometres away. On the way there you drove in traffic at sixty kilometres an hour. The way back was clear, at ninety.',
        'Потім — дорога до рідних. Батьки живуть за сто двадцять кілометрів. Туди ви їхали в заторі зі швидкістю шістдесят кілометрів на годину. Назад дорога була вільна, дев’яносто.'),
      show: { clip: [F.jam, F.forest, F.snow2], caption: t('There: 60 km/h. Back: 90 km/h', 'Туди: 60 км/год. Назад: 90 км/год') } },
    { say: t('What was your average speed for the whole trip?', 'Якою була ваша середня швидкість за всю поїздку?'),
      show: { question: { q: t('120 km there at 60 km/h, back at 90 km/h. The average speed for the whole trip:', '120 км туди зі швидкістю 60 км/год, назад — 90 км/год. Середня швидкість за всю поїздку:'),
        options: t(['75 km/h', '72 km/h', '80 km/h'], ['75 км/год', '72 км/год', '80 км/год']) } } },
    { say: t('Seventy-two. The way there took two hours, the way back an hour and twenty minutes: two hundred and forty kilometres in three hours twenty. The slow leg takes more time — so it weighs more. Seventy-five would only be right if you drove at each speed for the same time, not the same distance.',
        'Сімдесят два. Дорога туди забрала дві години, назад — годину двадцять: двісті сорок кілометрів за три години двадцять хвилин. Повільна ділянка забирає більше часу — тому важить більше. Сімдесят п’ять було б правильно, лише якби ви їхали з кожною швидкістю однаковий час, а не однакову відстань.'),
      show: { title: t('240 km in 3 h 20 min = 72 km/h', '240 км за 3 год 20 хв = 72 км/год'), size: 60, visual: { kind: 'road', wide: true, km: 120, kmLabel: t('120 km', '120 км'), from: t('You', 'Ви'), to: t('Parents', 'Батьки'),
        legs: [{ speed: 60, label: t('There, 60 km/h', 'Туди, 60 км/год'), time: t('2 h', '2 год') }, { speed: 90, label: t('Back, 90 km/h', 'Назад, 90 км/год'), time: t('1 h 20 min', '1 год 20 хв') }] } } },
    { say: t('Prices hide the same trap. Buy twice for the same amount of money, at ten dollars and at twenty a unit — and the average price isn’t fifteen, it’s thirteen thirty-three. You bought twice as many cheap units.',
        'Ціни ховають ту саму пастку. Купіть двічі на ту саму суму, по десять і по двадцять доларів за одиницю, — і середня ціна буде не п’ятнадцять, а тринадцять тридцять три. Дешевих одиниць ви купили вдвічі більше.'),
      show: { title: t('At work: the same trap in prices', 'У роботі: та сама пастка в цінах'), visual: { kind: 'cards', items: [{ value: '$10', label: t('first purchase, per unit', 'перша покупка, за одиницю') }, { value: '$20', label: t('second, same money', 'друга, на ту саму суму') }, { value: '$13.33', label: t('the real average, not $15', 'справжнє середнє, а не $15'), hi: true }], at: [.1, .3, .6] } } },

    // ---- 5. at home
    { chapter: t('At home', 'Вдома'), say: t('Part five. At home: the fairy lights.', 'Частина п’ята. Вдома: гірлянда.'),
      show: { clip: F.lights2, part: { n: 5, name: t('The fairy lights', 'Гірлянда') }, now: true, dim: .45 } },
    { say: t('In old strings of fairy lights the bulbs are wired in series. One burns out… and the whole string goes dark.',
        'У старих гірляндах лампочки з’єднані послідовно. Перегорає одна… і гасне вся гірлянда.'),
      show: { title: t('One bulb out — all dark', 'Одна перегоріла — темно все'), visual: { kind: 'bulbs', wide: true, n: 100, dead: 57, deadAt: .62, label: t('100 bulbs in a row', '100 лампочок у ряд'), darkLabel: t('One bulb out: the whole string is dark', 'Одна перегоріла: темна вся гірлянда') } } },
    { say: t('A string has a hundred bulbs, each working with a ninety-nine percent chance. What’s the chance the string lights up?',
        'У гірлянді сто лампочок, кожна працює з імовірністю дев’яносто дев’ять відсотків. Яка ймовірність, що гірлянда засвітиться?'),
      show: { question: { q: t('100 bulbs, each works with a 99% chance. The chance the string lights up:', '100 лампочок, кожна працює з імовірністю 99%. Імовірність, що гірлянда засвітиться:'),
        options: t(['99%', 'About 90%', 'About 37%'], ['99%', 'Близько 90%', 'Близько 37%']) } } },
    { say: t('About thirty-seven percent. For the string to light, all hundred bulbs must work at once: zero point nine nine to the hundredth power is zero point three six six. Each bulb is almost reliable — but a hundred “almosts” together give less than an even chance. Here are a hundred strings, switched on.',
        'Близько тридцяти семи відсотків. Щоб гірлянда засвітилася, мають працювати всі сто лампочок одночасно: нуль цілих дев’яносто дев’ять сотих у сотому степені — це нуль цілих триста шістдесят шість тисячних. Кожна лампочка майже надійна — але сто «майже» разом дають менше, ніж половину. Ось сто гірлянд, увімкнених разом.'),
      show: { title: t('0.99¹⁰⁰ = 0.366', '0,99¹⁰⁰ = 0,366'), visual: { kind: 'strings', wide: true, N: 100, n: 100, p: .99, seed: 1, count: t((k, m) => `Lit up: ${k} of ${m}`, (k, m) => `Засвітилися: ${k} із ${m}`) } } },
    { say: t('That’s why modern strings are made so that one dead bulb doesn’t switch off the rest.',
        'Тому сучасні гірлянди роблять так, щоб одна перегоріла лампочка не вимикала решту.'),
      show: { clip: [F.tree, F.gold] } },
    { say: t('Group photos run on the same maths. A person blinks about ten times a minute, and each blink lasts a quarter of a second — so in a random shot their eyes are closed about four percent of the time. For twenty people, a shot where nobody blinked comes out less than half the time.',
        'Групові фото працюють на тій самій математиці. Людина кліпає приблизно десять разів на хвилину, і кожне кліпання триває чверть секунди — тож на випадковому кадрі її очі заплющені приблизно в чотирьох відсотках випадків. Для двадцяти людей кадр, де ніхто не кліпнув, виходить рідше ніж у половині випадків.'),
      show: { title: t('Nobody blinked', 'Ніхто не кліпнув'), sub: t('Each person: eyes open 96% of the time', 'Кожен: очі розплющені 96% часу'), visual: { kind: 'curve', x0: 1, x1: 40, y0: 0, y1: 1, fn: n => (1 - 1 / 24) ** n,
        yticks: [0, .25, .5, .75, 1], yfmt: pct, xticks: [1, 10, 20, 30, 40], xlabel: t('people in the photo', 'людей на фото'), marks: [{ x: 20, label: '43%', at: .7 }] } } },
    { say: t('In two thousand six, the physicists Nic Svenson and Piers Barnes of Australia’s CSIRO proposed a rule: for a group under twenty, take as many shots as the number of people divided by three. By two, in poor light. About six or seven shots for twenty people.',
        'У дві тисячі шостому фізики Нік Свенсон і Пірс Барнс з австралійської CSIRO запропонували правило: для групи до двадцяти людей робіть стільки кадрів, скільки людей, поділених на три. У поганому світлі — на два. Близько шести-семи кадрів для двадцяти людей.'),
      show: { title: t('Svenson & Barnes, CSIRO, 2006', 'Свенсон і Барнс, CSIRO, 2006'), visual: { kind: 'stat', value: t('people ÷ 3', 'людей ÷ 3'), size: 160, label: t('shots for a group photo (÷ 2 in poor light)', 'кадрів для групового фото (÷ 2 у поганому світлі)') } } },
    { say: t('The same arithmetic runs a sales funnel, or any process with many steps. Ten steps that ninety-five percent of people pass each — and only sixty percent reach the end.',
        'Та сама арифметика керує воронкою продажів чи будь-яким процесом із багатьох кроків. Десять кроків, кожен з яких проходять дев’яносто п’ять відсотків людей, — і до кінця доходять лише шістдесят відсотків.'),
      show: { title: t('At work: a funnel of 10 steps, 95% each', 'У роботі: воронка з 10 кроків по 95%'), visual: { kind: 'curve', x0: 0, x1: 11.5, y0: 0, y1: 1, steps: true,
        points: Array.from({ length: 11 }, (_, k) => [k, .95 ** k]), fn: k => .95 ** k, yticks: [0, .25, .5, .75, 1], yfmt: pct, xticks: [0, 2, 4, 6, 8, 10], xlabel: t('steps', 'кроки'), marks: [{ x: 10, label: '60%', at: .75 }] } } },

    // ---- takeaways
    { chapter: t('What to take away', 'Що взяти з собою'), say: t('So, what to take away from the holidays.', 'Тож що взяти з собою зі свят.'),
      show: { clip: F.party, part: { n: 0, name: t('What to take away', 'Що взяти з собою') }, now: true, dim: .45 } },
    { say: t('Secret Santa: write the names in a ring. When the bill is split, everyone pays for everyone’s orders. Pairwise votes give power to whoever sets the order. A dance needs a few first movers, not a convinced majority. Near full load, every extra shopper stretches the queue. Don’t average speeds or prices that weigh differently. And many almost-reliable steps in a row give an unreliable result.',
        'Таємний Санта: випишіть імена по колу. Коли рахунок ділять порівну, кожен платить за замовлення всіх. Попарне голосування дає владу тому, хто обирає порядок пар. Для танцю потрібні кілька перших, а не переконана більшість. Біля повного завантаження кожен новий покупець розтягує чергу. Не беріть простого середнього швидкостей чи цін, що мають різну вагу. І багато майже надійних кроків поспіль дають ненадійний результат.'),
      hold: 2,
      show: { visual: { kind: 'list', wide: true, size: 36, items: t(
        ['Secret Santa: shuffle the names and write them in a ring', 'Split bill: each sees a share of their price, pays for everyone’s', 'Pairwise votes: power to whoever sets the order', 'A dance or a habit: a few first movers, not a majority', 'Near 100% load, each extra customer stretches the queue', 'No plain averages of speeds or prices with different weights', 'Many almost-reliable steps give an unreliable result'],
        ['Таємний Санта: перемішайте імена й випишіть по колу', 'Рахунок порівну: бачите частку своєї ціни, платите за всіх', 'Попарне голосування: влада в того, хто обирає порядок', 'Танець чи звичка: кілька перших, а не більшість', 'Біля 100% завантаження кожен клієнт розтягує чергу', 'Без простого середнього швидкостей чи цін із різною вагою', 'Багато майже надійних кроків дають ненадійний результат']) } } },
    { say: t('Every situation has an interactive model in the article: draw the names a thousand times, start the music, go shopping a hundred times, switch on the lights. The link is in the description. Happy holidays!',
        'До кожної ситуації в статті є інтерактивна модель: витягніть імена тисячу разів, увімкніть музику, сходіть по покупки сто разів, увімкніть гірлянду. Посилання — в описі. Щасливих свят!'),
      show: { end: { title: t('Try every model yourself', 'Перевірте кожну модель самі'), sub: t('Draw 1,000 times · start the music · go shopping 100 times · switch on the lights', 'Витягніть 1000 разів · увімкніть музику · сходіть по покупки 100 разів · увімкніть гірлянду') } } },
  ],
});

export const THUMB = {
  clip: 'pexels/6518170.mp4', at: 3, zoom: 1.2, accent: '#FF7A85',
  en: { kicker: 'HOLIDAY MATHS', title: ['Holiday', 'paradoxes'], q: ['Where does', 'intuition fail?'] },
  uk: { kicker: 'СВЯТКОВА МАТЕМАТИКА', title: ['Святкові', 'парадокси'], q: ['Де помиляється', 'інтуїція?'] },
};
