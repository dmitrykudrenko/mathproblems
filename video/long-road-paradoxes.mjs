// The long horizontal video for blog/road-paradoxes: the article in four parts and the short rules, one continuous
// narration (long.mjs), English and Ukrainian ({ en, uk } pairs via t()).
// What it answers and what it leaves to the site:
// - the article's own guesses (next lane, braking, the green wave at 70, the Minneapolis ramp lights) are answered,
//   as the article answers them right after the guess;
// - «The phantom traffic jam» is a site puzzle: what one calm driver does to the ring is asked, never answered,
//   and the ring here only shows the jam forming by itself (ordinary drivers);
// - Braess's paradox and the bus paradox are not mentioned: their answers live on their own pages.
// Numbers, all from the page and re-checked with road-models.mjs (`node road-models.mjs`), the page's own models ported:
// - lanes: 300 m stretches, 10 / 50 km/h, the pattern creeping back at 15 km/h → in a jam 72.2% of the time
//   (12 s per 100 m of jam vs 4.6 s per 100 m of free flow, relative to the pattern), mean speed 21.1 km/h;
// - Redelmeier & Tibshirani, Nature 1999: 120 driving students, 70% said the next lane was faster (it was a little slower);
// - MythBusters 2014: weaver +1.5 and +2 min (≈2%); 1:16 vs 1:19 best lane and 1:33 slowest (lanes 14 min apart);
// - column of 40, leader 29 → 22 km/h for 2 s, you fifth: like everyone 22 stop, harder 28, bigger gap and gentler 0
//   (the article: 22 and none; the last car keeps 25 km/h);
// - ring of 22 on 230 m: steady 29 km/h, a wave by ≈4–5 min, 13 km/h and ~10 standing by 10 min (the puzzle's 13 km/h);
// - green wave, lights at 0…2800 m, 70 s cycle, 35 s green, set for 50: 50 → 205 s, 0 stops; 70 → 202 s, 4 stops;
//   90 → 202 s, 7 stops; 40 → 289 s (84 s later), 1 stop; 400 m at 50 km/h = 28.8 s;
// - amber = 1 + 13.9 / 6 = 3.3 s; at 50 stop and go distances meet at 46 m; at 70: stop needs 82 m, through from 64 m;
// - Minneapolis 2000 (Cambridge Systematics 2001): 430 ramp lights off, −9% throughput, +22% travel time,
//   reliability 91% worse, +26% peak crashes; Toronto bottlenecks: ≈10% less flow once a queue forms;
// - Duranton & Turner 2011: 10% more lanes, 10% more driving; MnDOT zipper: queue up to 40% shorter;
// - M25 1995: injury crashes −30% in the first year; Gunter et al. 2021: 7 cars, every system amplified the waves;
// - SCOOT 1981 −12% delay; Park City SCATS 2–8% travel time; Omaha: nothing at first; Copenhagen cyclists 15 → 20 km/h.
// Footage: Pexels (licence allows edits, no credit needed). 10548742 «Traffic jam at night» is already in footage/pexels;
// the other shots, Pexels too: 37505403, 3010208, 29538542, 14359967, 34435015, 28314270, 15483548, 6733154, 34665064, 6571483.
// Subscribe moment: YouTube's own subscribe reminder at the start of part 3 (≈ the middle), not a spoken line.
import { makeLong } from './long.mjs';
import { ROAD_VIS } from './visuals-road.mjs';

const P = (id, at, len, label, x = .5) => ({ box: 'iw:ih:0:0', src: `pexels/${id}.mp4`, at, len, x, label });
const F = {
  jamA: P(10548742, 1, 4, 'night jam, many lanes'),
  jamB: P(10548742, 9, 4, 'night jam, one lane moves'),
  jamC: P(10548742, 17, 4, 'night jam, brake lights'),
  jamD: P(10548742, 25, 4, 'night jam, from above'),
  taxi: P(37505403, 3, 5, 'from a car on the motorway, the next lane passing'),
  overtake: P(3010208, 2, 5, 'a lorry overtaking, seen from the back seat'),
  aerial: P(29538542, 2, 5, 'motorway from above: one side stands, the other flows'),
  dense: P(14359967, 1, 5, 'a dense motorway, all lanes crawling'),
  brake: P(34435015, 3, 5, 'brake lights down a column at night'),
  city: P(28314270, 0, 6, 'a city crossing, the lights green'),
  amber: P(15483548, 2, 5, 'two lights on amber'),
  ramp: P(6733154, 2, 6, 'a curving on-ramp joins the motorway'),
  interchange: P(34665064, 4, 6, 'an interchange from above'),
  merge: P(6571483, 0, 6, 'cars changing lanes where the lines curve'),
};

const t = (en, uk) => ({ en, uk });
const RULES_DRIVER = t(
  ['Pick your lane early and stay in it', 'In a hurry? Change the route, not the lane', 'Keep a gap you can “eat into”; brake gently', 'Drive at the green wave’s speed, not faster', 'Don’t speed up on amber', 'Lane ends? Use it to the narrowing, merge in turn'],
  ['Займіть смугу заздалегідь і тримайтеся її', 'Поспішаєте? Міняйте маршрут, а не смугу', 'Тримайте проміжок, який можна «з’їсти»; гальмуйте м’якше', 'Їдьте зі швидкістю зеленої хвилі, не швидше', 'Не розганяйтеся на жовтий', 'Смуга закінчується? Їдьте до звуження, там по черзі']);
const RULES_ROADS = t(
  ['Ramp lights keep the flow out of stop-and-go', 'New lanes fill with new driving', 'A zipper shortens the queue', 'A green wave has one speed: show it', 'Compare adaptive lights with fresh timings', 'Tune automation to damp waves, not to tailgate'],
  ['Світлофори на в’їздах тримають потік без «стоп-рушай»', 'Нові смуги заповнює нова їзда', '«Блискавка» скорочує чергу', 'У зеленої хвилі одна швидкість: покажіть її', 'Порівнюйте адаптивні світлофори зі свіжими налаштуваннями', 'Налаштовуйте автоматику гасити хвилі, а не їхати впритул']);
const COLUMN = rows => ({ kind: 'column', wide: true, rate: 2.4, rows,
  foot: t('Bars: the lowest speed each car has braked to · tail on the left, the first car on the right', 'Стовпчики: найменша швидкість, до якої гальмувала кожна машина · хвіст ліворуч, перша машина праворуч') });
const LIKE = { mode: 'human', label: t('Like everyone', 'Як усі'), count: t(n => `${n} stopped`, n => `зупинились: ${n}`) };
const CALM = { mode: 'calm', label: t('Bigger gap, gentler', 'Більший проміжок, м’якше'), count: t(n => `${n} stopped`, n => `зупинились: ${n}`) };
const KMH = t('km/h', 'км/год');
const LANES = { labels: t(['Your lane', 'Next lane'], ['Ваша смуга', 'Сусідня смуга']), unit: KMH };
const RING = t((v, s) => `${v} km/h · ${s} standing`, (v, s) => `${v} км/год · стоять: ${s}`);
const WAVE_AX = { xlabel: t('time →', 'час →'), ylabel: t('distance ↑', 'відстань ↑') };
const AMBER = { unit: KMH, labels: t(['can stop', 'can get through', 'neither'], ['можна зупинитися', 'можна проїхати', 'ні те, ні те']), foot: t('Amber: 3.3 s, set for 50 km/h', 'Жовтий: 3,3 с, розрахований на 50 км/год') };
const DRIVERS = t('For drivers', 'Для водіїв');

export default makeLong({
  url: t('mathparadoxes.com/blog/road-paradoxes', 'mathparadoxes.com/uk/blog/road-paradoxes'),
  // the podcast hosts' library voices (Lowell, Maksym), not Dmytro's clone: the description says the voice is AI
  voices: { en: 'XxGp0QgHUscY6yYqUxAi', uk: 'qvhL3dhtQNNhpYU0Ey9w' },
  tint: '#E6DCBC', accent: '#2A6FD1', accentOnClip: '#8DB8FF', glow: '42,111,209', motif: 'road', vis: ROAD_VIS,
  beats: [
    // ---- cold open
    { say: t('Not long ago Dmytro, who writes this site, was in a taxi to the airport, running late. The motorway had many lanes — and the taxi kept being overtaken. First by one lane, then by the other. He badly wanted to shout at the driver: change lanes!',
        'Нещодавно Дмитро, автор цього сайту, їхав у таксі в аеропорт і вже запізнювався. Траса була багатосмугова — і таксі весь час обганяли. То з одного боку, то з іншого. Йому дуже хотілося крикнути водієві: перестройся!'),
      show: { clip: [F.taxi, F.overtake] } },
    { say: t('Later he sat down and worked it out. Was the taxi really losing? And what does maths tell a driver in a jam — and the people who build the roads?',
        'Потім він сів і порахував. Чи таксі справді програвало? І що математика каже водієві в заторі — і тим, хто будує дороги?'),
      show: { clip: [F.jamB, F.dense], title: t('Why is the next lane faster?', 'Чому сусідня смуга швидша?'), sub: t('Road maths for drivers and engineers', 'Математика доріг для водіїв та інженерів') } },
    { say: t('Four stories, each with a question. When I ask — pause, and make your guess before I answer.',
        'Чотири історії, у кожній запитання. Коли я питаю — зупиніть відео й вгадайте, перш ніж я відповім.'),
      show: { visual: { kind: 'list', wide: true, size: 42, marks: ['1', '2', '3', '4', '✓'], items: t(['Is the next lane always faster?', 'A jam with no cause', 'Traffic lights and the green wave', 'For those who build roads', 'Short rules'], ['Чи сусідня смуга завжди швидша?', 'Затор без причини', 'Світлофори й зелена хвиля', 'Для тих, хто будує дороги', 'Короткі правила']) } } },

    // ---- 1. the next lane
    { chapter: t('The next lane', 'Сусідня смуга'), say: t('Part one. Is the next lane always faster?', 'Частина перша. Чи сусідня смуга завжди швидша?'),
      show: { clip: F.aerial, part: { n: 1, name: t('Is the next lane always faster?', 'Чи сусідня смуга завжди швидша?') }, now: true, dim: .45 } },
    { say: t('In dense traffic, cars move in waves: stop, go, stop again. Every lane has these waves — but in neighbouring lanes they’re shifted. While yours stands, the next one moves.',
        'У щільному потоці машини рухаються хвилями: стоїмо, їдемо, знову стоїмо. Хвилі є в кожній смузі — але в сусідніх вони зсунуті. Поки ваша стоїть, сусідня їде.'),
      show: { title: t('Waves, shifted between lanes', 'Хвилі, зсунуті між смугами'), visual: { kind: 'lanes', wide: true, from: 400, rate: 5, ...LANES } } },
    { say: t('Say the two lanes are equally fast on average. For how much of the time is the next lane faster than yours?',
        'Нехай дві смуги в середньому однаково швидкі. Скільки часу сусідня смуга швидша за вашу?'),
      show: { question: { q: t('Two lanes, equally fast on average. The next lane is faster than yours…', 'Дві смуги, в середньому однаково швидкі. Сусідня швидша за вашу…'), options: t(['Half the time', 'More than half', 'Less than half'], ['Половину часу', 'Більше половини', 'Менше половини']) } } },
    { say: t('More than half. In this model a lane creeps at ten kilometres an hour in a jam, and does fifty between jams. Over a long drive, the next lane is faster seventy-two percent of the time — with exactly the same average speed.',
        'Більше половини. У цій моделі смуга в заторі повзе десять кілометрів на годину, а між заторами — п’ятдесят. За довгу поїздку сусідня смуга швидша сімдесят два відсотки часу — з точно такою самою середньою швидкістю.'),
      show: { visual: { kind: 'lanes', wide: true, from: 400, to: 875, ...LANES, meter: t(['Next lane faster:', 'you faster:'], ['Сусідня швидша:', 'ви швидші:']), longRun: t('over a long drive:', 'за довгу поїздку:') } } },
    { say: t('Why? You spend a long time in a slow stretch, and you pass a fast one in a few seconds. While you stand, the neighbours overtake you — slowly, for a long time. While you move, you overtake them — quickly. Jams take up half the road… and almost three quarters of your time.',
        'Чому? У повільному відрізку ви стоїте довго, а швидкий проскакуєте за кілька секунд. Поки ви стоїте, сусіди обганяють вас — повільно й довго. Поки ви їдете, ви обганяєте їх — швидко. Затори займають половину дороги… і майже три чверті вашого часу.'),
      show: { title: t('Slow stretches stretch your time', 'Повільні відрізки розтягують ваш час'), visual: { kind: 'cards', items: [{ value: '50%', label: t('of the road is jam', 'дороги — затор') }, { value: '72%', label: t('of your time is in it', 'вашого часу — в ньому'), hi: true }, { value: '21', label: t('km/h your average, not 30', 'км/год ваша середня, а не 30') }], at: [.05, .55, .8] } } },
    { say: t('Donald Redelmeier and Robert Tibshirani described this in Nature in 1999. They showed driving students a video filmed from a car in dense traffic. Seventy percent decided the next lane was faster. It was actually a little slower.',
        'Дональд Редельмаєр і Роберт Тібширані описали це в Nature у тисяча дев’ятсот дев’яносто дев’ятому. Вони показали студентам-водіям відео, зняте з машини в щільному потоці. Сімдесят відсотків вирішили, що сусідня смуга швидша. Насправді вона була трохи повільніша.'),
      show: { title: t('Nature, 1999', 'Nature, 1999'), sub: t('120 driving students, a video from a car in dense traffic', '120 студентів-водіїв, відео з машини в щільному потоці'), visual: { kind: 'stat', value: '70%', label: t('said the next lane was faster. It was a little slower.', 'сказали, що сусідня смуга швидша. Вона була трохи повільніша.') } } },
    { say: t('So is it worth changing lanes? On a real road, hundreds of drivers think the same thing. The faster lane fills up, and the advantage is gone. Worse: a lane change in dense traffic makes someone behind you brake… and that is exactly how jam waves start.',
        'То чи варто перестроюватися? На справжній дорозі так само думають сотні водіїв. Швидша смуга заповнюється, і перевага зникає. Гірше: перестроювання в щільному потоці змушує когось позаду гальмувати… а саме так і народжуються хвилі затору.'),
      show: { clip: [F.merge, F.brake], caption: t('A lane change makes someone behind you brake', 'Перестроювання змушує когось позаду гальмувати') } },
    { say: t('MythBusters tested it in 2014, in the morning rush in California. The car that kept weaving gained about two percent. In another race, the fastest and slowest lanes ended fourteen minutes apart — and the weaver beat the best lane by just three.',
        '«Руйнівники міфів» перевірили це у дві тисячі чотирнадцятому, у ранковий час пік у Каліфорнії. Машина, що весь час перестроювалася, виграла приблизно два відсотки. В іншому заїзді найшвидша й найповільніша смуги розійшлися на чотирнадцять хвилин — а той, хто перестроювався, випередив найкращу смугу лише на три.'),
      show: { title: t('MythBusters, 2014', '«Руйнівники міфів», 2014'), sub: t('A TV show, not a study: a few runs, no repeats', 'Телешоу, а не дослідження: кілька заїздів, без повторів'), visual: { kind: 'cards', items: [{ value: '≈2%', label: t('gained by weaving', 'виграш від перестроювань') }, { value: t('14 min', '14 хв'), label: t('between the lanes', 'між смугами') }, { value: t('3 min', '3 хв'), label: t('weaver vs the best lane', 'проти найкращої смуги'), hi: true }] } } },
    { say: t('So: pick the lane for your exit early, and stay in it. Change lanes when yours is truly blocked — and do it early. And if you’re in a hurry, change the route, not the lane.',
        'Тож: заздалегідь займіть смугу для свого з’їзду й тримайтеся її. Перестроюйтеся, коли ваша справді заблокована — і завчасно. А якщо поспішаєте, міняйте маршрут, а не смугу.'),
      show: { title: DRIVERS, visual: { kind: 'list', size: 40, items: t(['Pick your lane early and stay in it', 'Change lanes when yours is truly blocked — early', 'In a hurry? Change the route, not the lane'], ['Займіть смугу заздалегідь і тримайтеся її', 'Перестроюйтеся, коли ваша справді заблокована, — завчасно', 'Поспішаєте? Міняйте маршрут, а не смугу']) } } },

    // ---- 2. a jam with no cause
    { chapter: t('A jam with no cause', 'Затор без причини'), say: t('Part two. A jam with no cause.', 'Частина друга. Затор без причини.'),
      show: { clip: F.jamD, part: { n: 2, name: t('A jam with no cause', 'Затор без причини') }, now: true, dim: .45 } },
    { say: t('Some jams have no cause at all: no crash, no narrowing, no light. In 2008 Japanese physicists put twenty-two cars on a ring two hundred and thirty metres long, and asked the drivers to keep a steady thirty kilometres an hour.',
        'Деякі затори не мають жодної причини: ні аварії, ні звуження, ні світлофора. У дві тисячі восьмому японські фізики поставили двадцять дві машини на кільце завдовжки двісті тридцять метрів і попросили водіїв тримати рівно тридцять кілометрів на годину.'),
      show: { title: t('22 cars, a 230 m ring, nothing in the way', '22 машини, кільце 230 м, жодних перешкод'), sub: t('Sugiyama et al., 2008', 'Сугіяма та ін., 2008'), visual: { kind: 'roadring', from: 0, rate: 3, label: RING } } },
    { say: t('Within minutes, a jam appears — and creeps backwards, against the traffic. Here is the same ring in a model. Nobody crashes. Nobody stops on purpose. Every driver just reacts to the car ahead, a fraction of a second late.',
        'За кілька хвилин з’являється затор — і повзе назад, проти руху. Ось те саме кільце в моделі. Ніхто не б’ється. Ніхто не зупиняється навмисно. Кожен водій просто реагує на машину попереду — із запізненням на частку секунди.'),
      show: { title: t('The jam makes itself', 'Затор робить себе сам'), sub: t('The model: ordinary drivers, 0.2 s to react', 'Модель: звичайні водії, реакція 0,2 с'), visual: { kind: 'roadring', from: 170, to: 600, label: RING } } },
    { say: t('So here’s a question for anyone behind the wheel. The car ahead brakes sharply, then speeds up again. What’s best for the people behind you?',
        'Тож запитання до всіх, хто за кермом. Машина попереду різко гальмує, а потім знову розганяється. Що найкраще для тих, хто їде за вами?'),
      show: { question: { q: t('The car ahead brakes sharply, then speeds up. Best for the people behind you:', 'Машина попереду різко гальмує, потім розганяється. Найкраще для тих, хто позаду:'), options: t(['Copy its move exactly', 'Brake a little harder, to be safe', 'Brake more gently, let the gap shrink'], ['Повторити її рух точно', 'Гальмувати трохи сильніше, про всяк випадок', 'Гальмувати м’якше, хай проміжок скоротиться']) } } },
    { say: t('Brake more gently. “A little harder, to be safe” feels safe — but every driver behind sees it late, and adds a little margin of their own. Here’s a column of forty cars. The first one drops from twenty-nine to twenty-two kilometres an hour, for two seconds. You’re the fifth, in blue.',
        'Гальмувати м’якше. «Трохи сильніше, про всяк випадок» здається безпечним — але кожен водій позаду бачить це із запізненням і додає трохи запасу від себе. Ось колона із сорока машин. Перша скидає з двадцяти дев’яти до двадцяти двох кілометрів на годину, на дві секунди. Ви п’ята, синя.'),
      show: { visual: COLUMN([LIKE]) } },
    { say: t('When everyone drives like everyone, the jerk grows as it travels back. Twenty-two cars behind you come to a full stop.',
        'Коли всі їдуть як усі, ривок росте, поки котиться назад. Двадцять дві машини позаду вас зупиняються повністю.'),
      show: { visual: { ...COLUMN([LIKE]), rate: 'fit' } } },
    { say: t('Now keep fifteen metres more, and drive at the average speed of the car ahead. Your gap shrinks a little… and nobody behind you stops.',
        'Тепер тримайте на п’ятнадцять метрів більше і їдьте із середньою швидкістю машини попереду. Ваш проміжок трохи скорочується… і ніхто позаду не зупиняється.'),
      show: { visual: { ...COLUMN([LIKE, CALM]), rate: 'fit' } } },
    { say: t('And if someone cuts into your big gap? Let them in, and gently drop back again. Half the gap still absorbs the jerk, and you lose about a second.',
        'А якщо у ваш великий проміжок хтось вклиниться? Пропустіть і м’яко відстаньте знову. Половина проміжку все одно гасить ривок, а ви втрачаєте приблизно секунду.'),
      show: { clip: [F.merge], title: t('Someone cuts in? Let them.', 'Хтось вклинився? Пропустіть.'), sub: t('You lose about a second. The column behind you doesn’t stop.', 'Ви втрачаєте приблизно секунду. Колона позаду не зупиняється.') } },
    { say: t('And what can one calm driver do to the jam on the ring? That one is a puzzle on the site: The phantom traffic jam. Make your guess — and check it there.',
        'А що один спокійний водій може зробити з затором на кільці? Це задача на сайті: «Фантомна пробка». Вгадайте — і перевірте там.'),
      show: { question: { q: t('One driver of the 22 stops chasing the car ahead. After 10 minutes, everyone’s average speed…', 'Один водій із 22 перестає наздоганяти машину попереду. Через 10 хвилин середня швидкість усіх…'), options: t(['Falls', 'Stays the same', 'Rises'], ['Падає', 'Не змінюється', 'Зростає']), pause: t('Guess, then check on the site', 'Вгадайте й перевірте на сайті') } } },
    { say: t('Meanwhile: keep a gap you can eat into. Look several cars ahead, not just at the bumper in front. Don’t rush to close the gap when the cars ahead move off. And on climbs and dips, hold your speed — that’s where most of these jams start.',
        'А поки: тримайте проміжок, який можна «з’їсти». Дивіться на кілька машин уперед, а не лише на бампер перед собою. Не поспішайте закривати проміжок, коли передні рушили. І на підйомах і спусках тримайте швидкість — саме там народжується більшість таких заторів.'),
      show: { title: DRIVERS, visual: { kind: 'list', size: 38, items: t(['Keep a gap you can “eat into”', 'Look several cars ahead', 'Don’t rush to close the gap', 'Hold your speed on climbs and dips'], ['Тримайте проміжок, який можна «з’їсти»', 'Дивіться на кілька машин уперед', 'Не поспішайте закривати проміжок', 'Тримайте швидкість на підйомах і спусках']) } } },

    // ---- 3. traffic lights
    { chapter: t('Traffic lights', 'Світлофори'), say: t('Part three. Traffic lights and the green wave.', 'Частина третя. Світлофори й зелена хвиля.'),
      show: { clip: F.city, part: { n: 3, name: t('Traffic lights and the green wave', 'Світлофори й зелена хвиля') }, now: true, dim: .45 } },
    { say: t('A green wave means neighbouring lights turn green with a shift: the time it takes to drive between them. Lights four hundred metres apart, a wave set for fifty — the next one turns green about twenty-nine seconds later.',
        'Зелена хвиля — це коли сусідні світлофори вмикають зелений зі зсувом: на час, за який між ними доїжджаєш. Світлофори за чотириста метрів один від одного, хвиля на п’ятдесят — наступний стає зеленим приблизно на двадцять дев’ять секунд пізніше.'),
      show: { title: t('A green wave at 50 km/h', 'Зелена хвиля на 50 км/год'), sub: t('Up is distance, right is time. Each row is a light.', 'Угору — відстань, праворуч — час. Кожен рядок — світлофор.'), visual: { kind: 'wave', ...WAVE_AX, cars: [{ kmh: 50, label: t('50 km/h · 0 stops', '50 · 0 зупинок') }] } } },
    { say: t('Now: a street two point eight kilometres long, eight lights, a green wave at fifty. You set off on the first green and drive at seventy. How much sooner do you reach the end?',
        'Тепер: вулиця два і вісім десятих кілометра, вісім світлофорів, зелена хвиля на п’ятдесят. Ви рушаєте на перший зелений і їдете сімдесят. Наскільки раніше ви доїдете до кінця?'),
      show: { question: { q: t('2.8 km, eight lights, a green wave at 50 km/h. You drive at 70. You reach the end…', '2,8 км, вісім світлофорів, зелена хвиля на 50 км/год. Ви їдете 70. До кінця ви доїдете…'), options: t(['Almost a minute sooner', 'About 20 seconds sooner', 'At almost the same time, with stops', 'Later: you create jams'], ['Майже на хвилину раніше', 'Секунд на 20 раніше', 'Майже одночасно, із зупинками', 'Пізніше: ви створюєте затори']) } } },
    { say: t('At almost the same time. At seventy you reach every light before the green does, and wait at red until the wave catches up. Three seconds sooner — with four stops instead of none. Even at ninety: still three seconds, and seven stops.',
        'Майже одночасно. На сімдесяти ви приїжджаєте до кожного світлофора раніше за зелений і чекаєте на червоному, поки хвиля наздожене. На три секунди раніше — і чотири зупинки замість жодної. Навіть на дев’яноста: ті самі три секунди і сім зупинок.'),
      show: { visual: { kind: 'wave', wide: true, ...WAVE_AX, cars: [{ kmh: 50, label: t('50 · 0 stops', '50 · 0 зупинок') }, { kmh: 70, hi: true, label: t('70 · 4 stops', '70 · 4 зупинки') }] } } },
    { say: t('Slower is bad too. At forty you fall behind the green, wait out a full cycle, and arrive almost a minute and a half later. And whenever you brake for a red, the cars behind you brake too: they pay for your stops.',
        'Повільніше теж погано. На сорока ви відстаєте від зеленого, вичікуєте цілий цикл і приїжджаєте майже на півтори хвилини пізніше. А щоразу, коли ви гальмуєте на червоний, гальмують і машини позаду: вони платять за ваші зупинки.'),
      show: { visual: { kind: 'wave', wide: true, tmax: 300, ...WAVE_AX, cars: [{ kmh: 50, label: t('50 · 0 stops', '50 · 0 зупинок') }, { kmh: 40, hi: true, label: t('40 · 1 stop', '40 · 1 зупинка') }] } } },
    { say: t('And a wave works in one direction. A light gives green to both directions of the main street at once — so a wave there means extra reds on the way back, unless the junctions are spaced just right. That’s why one street has a wave and the next one doesn’t.',
        'І хвиля працює в один бік. Світлофор дає зелений обом напрямкам головної вулиці одночасно — тож хвиля в один бік означає зайві червоні у зворотний, якщо перехрестя не розташовані якраз як треба. Тому на одній вулиці хвиля є, а на сусідній немає.'),
      show: { clip: [F.city, F.jamC], caption: t('A green wave works at one speed — and mostly one way', 'Зелена хвиля працює на одній швидкості — і здебільшого в один бік') } },
    { say: t('In Germany such streets get a plate with the wave’s speed: Grüne Welle bei fünfzig. And since 2007 Copenhagen has run a green wave for cyclists, at twenty kilometres an hour. Their average speed rose from about fifteen to twenty, and stops almost vanished.',
        'У Німеччині на таких вулицях ставлять табличку зі швидкістю хвилі: Grüne Welle bei fünfzig. А з дві тисячі сьомого Копенгаген запустив зелену хвилю для велосипедистів, на двадцять кілометрів на годину. Їхня середня швидкість зросла приблизно з п’ятнадцяти до двадцяти, а зупинки майже зникли.'),
      show: { title: t('Show drivers the speed', 'Покажіть водіям швидкість'), sub: t('Copenhagen, Nørrebrogade: a green wave for bikes since 2007', 'Копенгаген, Nørrebrogade: зелена хвиля для велосипедів з 2007'), visual: { kind: 'cards', items: [{ value: '15', label: t('km/h before', 'км/год до') }, { value: '20', label: t('km/h with the wave', 'км/год із хвилею'), hi: true }] } } },
    { say: t('In the Netherlands almost every light is adaptive. Loops in the road see the cars, and the controller extends the green for a platoon. Racing between such lights makes even less sense: arriving early just means standing longer.',
        'У Нідерландах майже кожен світлофор адаптивний. Петлі в дорозі бачать машини, і контролер подовжує зелений для групи. Ганяти між такими світлофорами ще менше сенсу: приїхав раніше — просто довше стоїш.'),
      show: { clip: [F.city], title: t('Adaptive lights', 'Адаптивні світлофори'), sub: t('Loops in the road see the cars; the green waits for a platoon', 'Петлі в дорозі бачать машини; зелений чекає на групу') } },
    { say: t('How much do they give? It depends on what you compare them with. Britain in 1981: about twelve percent less delay. Park City, Utah: two to eight percent. Omaha: at first, nothing at all. The biggest numbers come where the old timings were long out of date.',
        'Скільки вони дають? Залежить від того, з чим порівнювати. Британія, тисяча дев’ятсот вісімдесят перший: приблизно на дванадцять відсотків менше затримок. Парк-Сіті, Юта: від двох до восьми відсотків. Омаха: спочатку — взагалі нічого. Найбільші цифри там, де старі налаштування давно застаріли.'),
      show: { title: t('Adaptive lights, measured', 'Адаптивні світлофори: виміри'), sub: t('Against freshly tuned timings, the gains are modest', 'Проти свіжих налаштувань виграш скромний'), visual: { kind: 'bars', max: 15, head: t('LESS DELAY OR TRAVEL TIME', 'МЕНШЕ ЗАТРИМОК АБО ЧАСУ В ДОРОЗІ'), rows: [{ label: t('Britain, 1981', 'Британія, 1981'), value: 12, text: '≈12%' }, { label: t('Park City', 'Парк-Сіті'), value: 5, text: '2–8%' }, { label: t('Omaha', 'Омаха'), value: .3, text: t('nothing at first', 'спочатку нічого'), hi: true }] } } },
    { say: t('And amber.', 'І жовтий.'),
      show: { clip: F.amber, caption: t('Amber: brake or go?', 'Жовтий: гальмувати чи їхати?') } },
    { say: t('When it comes on, there’s a distance from which you can no longer stop gently — and a distance from which you can’t yet get through before the red. Engineers set the amber so these two meet, for a car at the speed limit.',
        'Коли він вмикається, є відстань, з якої вже не зупинитися м’яко, — і відстань, з якої ще не проїхати до червоного. Інженери ставлять жовтий так, щоб ці дві межі зійшлися, для машини, що їде з дозволеною швидкістю.'),
      show: { title: t('Amber: brake or go?', 'Жовтий: гальмувати чи їхати?'), sub: t('1 s to react + braking at 3 m/s²', '1 с на реакцію + гальмування 3 м/с²'), visual: { kind: 'amber', from: 50, to: 50, ...AMBER } } },
    { say: t('Drive at seventy, and a gap opens between them: a dilemma zone, where you can neither stop nor get through. Speeding up on amber is exactly the case the calculation doesn’t cover.',
        'Їдьте сімдесят — і між ними відкривається проміжок: зона дилеми, де не можна ні зупинитися, ні проїхати. Розганятися на жовтий — саме той випадок, який розрахунок не покриває.'),
      show: { title: t('Faster than the limit', 'Швидше за обмеження'), sub: t('The amber no longer protects you', 'Жовтий вас уже не захищає'), visual: { kind: 'amber', from: 50, to: 70, ...AMBER } } },
    { say: t('So: drive at the green wave’s speed. See a red far ahead? Lift off the accelerator instead of braking at the last moment. And don’t speed up on amber.',
        'Тож: їдьте зі швидкістю зеленої хвилі. Бачите червоний далеко попереду? Відпустіть газ, а не гальмуйте в останній момент. І не розганяйтеся на жовтий.'),
      show: { title: DRIVERS, visual: { kind: 'list', size: 40, items: t(['Drive at the green wave’s speed', 'Red far ahead? Lift off early', 'Don’t speed up on amber'], ['Їдьте зі швидкістю зеленої хвилі', 'Червоний далеко? Відпустіть газ завчасно', 'Не розганяйтеся на жовтий']) } } },

    // ---- 4. for those who build roads
    { chapter: t('Building roads', 'Будувати дороги'), say: t('Part four. For the people who build roads and run traffic.', 'Частина четверта. Для тих, хто будує дороги й керує рухом.'),
      show: { clip: F.interchange, part: { n: 4, name: t('For those who build roads', 'Для тих, хто будує дороги') }, now: true, dim: .45 } },
    { say: t('A driver can avoid making the waves worse. But the strongest levers belong to those who build roads, put up signs and time the lights. And here, too, intuition often gets it wrong.',
        'Водій може не посилювати хвилі. Але найсильніші важелі — у тих, хто будує дороги, ставить знаки й налаштовує світлофори. І тут інтуїція теж часто помиляється.'),
      show: { clip: [F.ramp, F.aerial], caption: t('The strongest levers belong to those who build the roads', 'Найсильніші важелі — у тих, хто будує дороги') } },
    { say: t('Motorway on-ramps in Minneapolis have lights that let cars in one at a time. In autumn 2000, all four hundred and thirty of them were switched off for several weeks. Nobody waited on the ramps any more. What happened on the motorways?',
        'На в’їздах на автомагістралі в Міннеаполісі стоять світлофори, що пускають машини по одній. Восени двохтисячного всі чотириста тридцять вимкнули на кілька тижнів. На в’їздах ніхто більше не чекав. Що сталося на магістралях?'),
      show: { question: { q: t('Minneapolis, 2000: all 430 on-ramp lights switched off. On the motorways…', 'Міннеаполіс, 2000: усі 430 світлофорів на в’їздах вимкнули. На магістралях…'), options: t(['Faster: nobody waits', 'Nothing changed', 'Slower, and more crashes'], ['Швидше: ніхто не чекає', 'Нічого не змінилося', 'Повільніше, і більше аварій']) } } },
    { say: t('Slower — and more crashes. The motorways carried nine percent fewer cars. Travel time rose twenty-two percent, eating up all the minutes once spent at the ramp lights. Peak-hour crashes rose twenty-six percent. Only fuel use improved.',
        'Повільніше — і більше аварій. Магістралі пропускали на дев’ять відсотків менше машин. Час у дорозі зріс на двадцять два відсотки — і з’їв усі хвилини, які раніше йшли на світлофори при в’їзді. Аварій у години пік стало більше на двадцять шість відсотків. Покращилася лише витрата пального.'),
      show: { title: t('Ramp lights off, measured', 'Без світлофорів на в’їздах: виміри'), sub: t('Twin Cities ramp meter evaluation, 2001', 'Оцінка світлофорів на в’їздах, Міннеаполіс — Сент-Пол, 2001'), visual: { kind: 'cards', items: [{ value: '−9%', label: t('cars carried', 'машин пропущено') }, { value: '+22%', label: t('travel time', 'час у дорозі') }, { value: '+26%', label: t('peak-hour crashes', 'аварій у години пік'), hi: true }] } } },
    { say: t('Why? Once a queue is standing on a road, the road carries less. On motorways near Toronto, the flow through a bottleneck dropped about ten percent once a queue had formed. A ramp light keeps the road just short of that point.',
        'Чому? Щойно на дорозі стала черга, дорога пропускає менше. На магістралях біля Торонто потік через вузьке місце падав приблизно на десять відсотків, коли утворювалася черга. Світлофор на в’їзді тримає дорогу якраз перед цією межею.'),
      show: { title: t('A queue costs capacity', 'Черга з’їдає пропускну здатність'), sub: t('So a ramp light keeps a little fewer cars on the road than it could barely hold', 'Тож світлофор на в’їзді тримає на дорозі трохи менше машин, ніж вона ледве вмістила б'), visual: { kind: 'stat', value: '−10%', label: t('flow through a bottleneck once a queue forms (Toronto)', 'потоку через вузьке місце, коли утворилася черга (Торонто)') } } },
    { say: t('A new lane doesn’t cure a jam either. The economists Gilles Duranton and Matthew Turner compared American cities over decades: ten percent more lanes brought ten percent more driving. New lanes fill up.',
        'Нова смуга теж не лікує затор. Економісти Жиль Дюрантон і Метью Тернер порівняли американські міста за десятки років: на десять відсотків більше смуг дали на десять відсотків більше їзди. Нові смуги заповнюються.'),
      show: { title: t('The fundamental law of road congestion', 'Основний закон дорожніх заторів'), sub: t('Duranton and Turner, 2011', 'Дюрантон і Тернер, 2011'), visual: { kind: 'cards', items: [{ value: '+10%', label: t('lanes', 'смуг') }, { value: '+10%', label: t('driving', 'їзди'), hi: true }] } } },
    { say: t('Where a lane ends, Minnesota tells drivers: use it right up to the narrowing, and merge in turn there, like a zipper. The queue gets up to forty percent shorter, because cars wait in two lanes instead of one. It doesn’t push more cars through — but the queue stops blocking the exits behind it, and nobody is “cutting in”.',
        'Там, де смуга закінчується, Міннесота каже водіям: їдьте нею до самого звуження і там перестроюйтеся по черзі, як блискавка. Черга стає коротшою аж на сорок відсотків, бо машини чекають у двох смугах, а не в одній. Більше машин це не пропускає — але черга перестає перекривати з’їзди позаду, і ніхто не «лізе без черги».'),
      show: { title: t('The zipper', '«Блискавка»'), sub: 'MnDOT', visual: { kind: 'zipper', n: 22, rows: [{ label: t('Merge early: one long queue', 'Перестроїтися рано: одна довга черга'), note: t('one lane', 'одна смуга') }, { label: t('Zipper: both lanes to the narrowing', '«Блискавка»: обидві смуги до звуження'), both: true, note: t('up to 40% shorter', 'до 40% коротша') }] } } },
    { say: t('In 1995 London’s M25 got signs with variable speed limits: when traffic thickens, the limit drops in advance, so cars don’t hit a wave at full speed. In the first year, injury crashes fell by thirty percent.',
        'У тисяча дев’ятсот дев’яносто п’ятому на лондонській M25 поставили табло зі змінними обмеженнями швидкості: коли потік густішає, обмеження знижують заздалегідь, щоб машини не влітали в хвилю на повній швидкості. За перший рік аварій із травмованими стало на тридцять відсотків менше.'),
      show: { title: t('Variable speed limits', 'Змінні обмеження швидкості'), sub: t('The M25, London, 1995', 'M25, Лондон, 1995'), visual: { kind: 'stat', value: '−30%', label: t('injury crashes in the first year', 'аварій із травмованими за перший рік') } } },
    { say: t('You’d think adaptive cruise control drives more smoothly than people. In 2021 researchers tested seven production cars. Every system, at every gap setting, amplified the waves along a column — just as people do. If your car has one, set the longest gap in dense traffic.',
        'Здавалося б, адаптивний круїз-контроль їде плавніше за людей. У дві тисячі двадцять першому дослідники перевірили сім серійних машин. Кожна система, на кожному налаштуванні дистанції, посилювала хвилі вздовж колони — так само, як люди. Якщо у вашій машині він є, у щільному потоці ставте найбільшу дистанцію.'),
      show: { title: t('Adaptive cruise control', 'Адаптивний круїз-контроль'), sub: t('Gunter et al., 2021: seven production cars', 'Гантер та ін., 2021: сім серійних машин'), visual: { kind: 'stat', value: t('7 of 7', '7 із 7'), label: t('amplified the waves, at every gap setting', 'посилювали хвилі на кожному налаштуванні дистанції') } } },
    { say: t('Automation helps only when it’s tuned to damp the waves, not to follow as close as it can. And the cheapest place to damp a wave is where it’s born.',
        'Автоматика допомагає, лише коли її налаштовано гасити хвилі, а не їхати якомога ближче. А найдешевше місце, щоб погасити хвилю, — там, де вона народжується.'),
      show: { clip: [F.dense, F.jamB], caption: t('The cheapest place to damp a wave is where it’s born', 'Найдешевше погасити хвилю там, де вона народжується') } },

    // ---- short rules
    { chapter: t('Short rules', 'Короткі правила'), say: t('So, the short rules. For drivers.', 'Отже, короткі правила. Для водіїв.'),
      show: { visual: { kind: 'list', wide: true, size: 38, items: RULES_DRIVER, at: [.1, .25, .4, .55, .7, .85] } }, hold: 8 },
    { say: t('And for those who run traffic.', 'І для тих, хто керує рухом.'),
      show: { visual: { kind: 'list', wide: true, size: 38, items: RULES_ROADS, at: [.05, .2, .35, .5, .65, .8] } }, hold: 8 },
    { say: t('Every model from this video is in the article — drive the lanes, brake in the column, race the green wave. The link is in the description.',
        'Усі моделі з цього відео — у статті: покатайтеся смугами, погальмуйте в колоні, поженіться за зеленою хвилею. Посилання в описі.'),
      show: { end: { title: t('Try the models yourself', 'Спробуйте моделі самі'), sub: t('Lanes, the column of 40, the green wave, the amber — and all the sources', 'Смуги, колона із 40 машин, зелена хвиля, жовтий — і всі джерела') } } },
  ],
});

// the YouTube cover (node thumb.mjs long-road-paradoxes): it asks, like the video
export const THUMB = {
  clip: 'pexels/14359967.mp4', at: 2, zoom: 1.4, accent: '#8DB8FF',
  en: { kicker: 'ROAD MATHS', title: ['The next', 'lane'], q: ['Is it really', 'faster?'] },
  uk: { kicker: 'МАТЕМАТИКА ДОРІГ', title: ['Сусідня', 'смуга'], q: ['Вона справді', 'швидша?'] },
};
