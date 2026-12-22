// The video playbook as a page: node video/style/playbook.mjs → video/style/playbook/index.html (published as an artifact).
// Heroes, marks and palette are drawn by cartoon.mjs, the same code the shorts use; img/ holds real frames of the shorts.
import { writeFileSync } from 'node:fs';
import { P, hero, marker, arcs, underline, clipboard, text, doors } from './cartoon.mjs';
import { SERIES } from '../series.mjs';

let n = 0;
// a sheet of paper in a problem's tint with the millimetre grid
const paper = (w, h, tint, body, label) => {
  const id = `g${++n}`;
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}"><defs><pattern id="${id}" width="30" height="30" patternUnits="userSpaceOnUse">`
    + [6, 12, 18, 24].map(v => `<path d="M${v} 0V30M0 ${v}H30" stroke="${P.ink}" stroke-opacity=".06" stroke-width=".5"/>`).join('')
    + `<path d="M30 0V30M0 30H30" stroke="${P.ink}" stroke-opacity=".12" stroke-width=".5"/></pattern></defs>`
    + `<rect width="${w}" height="${h}" fill="${tint}"/><rect width="${w}" height="${h}" fill="url(#${id})"/>${body}</svg>`;
};
const line = (x0, x1, y) => `<path d="M${x0} ${y}H${x1}" stroke="${P.ink}" stroke-width="2"/>`;
const T = { ford: '#F6E0CF', bomb: '#E5EEF0', bar: '#F2EEDB', monty: '#EEEAFF', rope: '#D9F2F5' };
const sign = (x, y, ink = P.ink, fill = P.white) => `<rect x="${x + 36}" y="${y + 46}" width="6" height="46" fill="${fill}" stroke="${ink}" stroke-width="2"/><rect x="${x}" y="${y}" width="78" height="46" rx="3" fill="${fill}" stroke="${ink}" stroke-width="2"/>`
  + text('середня', x + 39, y + 18, { size: 10, fill: ink }) + text('0,5 м', x + 39, y + 36, { size: 14, fill: ink });

// ---- first screen: the whole cast on one sheet
const cast = paper(640, 190, T.ford,
  marker(52, 60, 90, 54) + sign(58, 64) + line(0, 640, 156)
  + hero({ x: 196, y: 156, s: 1.22, who: 'avg', face: 'smile', arms: 'read', dir: -1 })
  + hero({ x: 290, y: 156, s: 1.12, who: 'nb', face: 'shock', arms: 'up', dir: -1 })
  + arcs(290, 37)
  + hero({ x: 388, y: 156, s: 1.12, who: 'guest', hair: 'cap', face: 'think', arms: 'chin', dir: -1 })
  + hero({ x: 462, y: 156, s: 1.12, who: 'guest', hair: 'curly', face: 'calm', dir: -1 })
  + hero({ x: 530, y: 156, s: 1.12, who: 'guest', hair: 'beard', face: 'smile', dir: -1 })
  + hero({ x: 598, y: 156, s: 1.12, who: 'guest', hair: 'flat', face: 'calm', dir: -1 }),
  'Уся трупа на папері в клітинку: Пан Середній читає табличку «середня 0,5 м», Сусідка здіймає руки, поруч охоронець і троє відвідувачів');

const pose = (o, cap, tint = T.ford) => `<figure>${paper(100, 124, tint, line(0, 100, 112) + hero({ x: 50, y: 112, s: .98, ...o }), cap)}<figcaption>${cap}</figcaption></figure>`;
const avg = [
  [{ arms: 'read', face: 'smile' }, 'Вірить числу'], [{ arms: 'point', face: 'smile', x: 40 }, 'Пояснює'],
  [{ arms: 'chin', face: 'think' }, 'Чухає потилицю'], [{ arms: 'up', face: 'shock' }, 'Злам'],
  [{ arms: 'down', face: 'calm', roll: 1 }, 'Закочує штани'], [{ arms: 'down', face: 'smile', step: 1 }, 'Іде'],
].map(([o, c]) => pose({ who: 'avg', ...o }, c)).join('');
const nb = [[{ face: 'calm' }, 'Дивиться збоку'], [{ face: 'think', arms: 'chin' }, 'Підозрює'], [{ face: 'shock', arms: 'up' }, 'Реагує за глядача']]
  .map(([o, c]) => pose({ who: 'nb', ...o }, c, T.rope)).join('');
const guests = [['cap', 'Охоронець'], ['curly', 'Кучерявий'], ['beard', 'З вусами'], ['flat', 'З чубчиком'], ['pilot', 'Пілот']]
  .map(([h, c]) => pose({ who: 'guest', hair: h, face: 'calm' }, c, T.bar)).join('');

// ---- one frame to scale: 1080×1920 at 1/4
const safe = `<svg viewBox="0 0 270 480" role="img" aria-label="Розмітка кадру 1080 на 1920: безпечна зона, рядок бренду, заголовок, панель зі сценою">
<image href="img/f1.jpg" width="270" height="480"/>
<path d="M0 0H270V480H0Z M20 57.5V385H250V57.5Z" fill="${P.ink}" fill-opacity=".62" fill-rule="evenodd"/>
<rect x="20" y="57.5" width="230" height="327.5" fill="none" stroke="${P.focus}" stroke-width="2" stroke-dasharray="6 4"/>
${text('інтерфейс каналу', 135, 34, { size: 11, fill: '#fff', font: 'Onest,sans-serif' })}${text('підпис, кнопки, музика', 135, 436, { size: 11, fill: '#fff', font: 'Onest,sans-serif' })}</svg>`;

// ---- countdown: tally strokes as in lib.mjs countdown()
const TALLY = [[-3, 4, -2], [2, -3, 3], [-1, 5, 1], [4, -2, -3]];
const tally = k => paper(100, 70, T.bomb, TALLY.slice(0, k).map(([lean, bow, dl], i) => {
  const x = 50 + (i - 1.5) * 15;
  return `<path d="M${x - lean * .3} ${17 + dl * .3} Q${x + bow * .3} 35 ${x + lean * .3} ${53 - dl * .3}" fill="none" stroke="${P.ink}" stroke-width="3.4" stroke-linecap="round"/>`;
}).join('') + (k === 5 ? `<path d="M15.5 46 Q50 33 84.5 25" fill="none" stroke="#1F6FB2" stroke-width="4" stroke-linecap="round"/>` : ''), `Відлік, стан ${k}`);

// ---- right / wrong pairs
const W = 150, H = 110;
const small = (o, x = 34) => hero({ x, y: 98, s: .72, who: 'avg', ...o });
const pairs = [
  ['Один акцент', 'Жовте лише те, про що зараз говорить голос.',
    marker(76, 34, 58, 17) + text('0,5 м', 105, 47, { size: 14 }) + small({ arms: 'point', face: 'smile' }),
    marker(76, 14, 58, 17) + text('0,5 м', 105, 27, { size: 14 }) + marker(76, 40, 58, 17, P.hero2) + text('2 м', 105, 53, { size: 14 }) + marker(76, 66, 58, 17, P.brk) + text('10 см', 105, 79, { size: 14 }) + small({ arms: 'point', face: 'smile' })],
  ['Жовтий — тло, не літери', 'Текст завжди чорнилом. Жовті літери на папері не читаються.',
    marker(22, 42, 106, 24) + text('середня', 75, 60, { size: 18 }), text('середня', 75, 60, { size: 18, fill: P.focus })],
  ['Злам — червона лінія', 'Дуги, підкреслення, стрілка. Заливка лишається речам, які червоні самі: лампі, полю рулетки.',
    text('середня', 75, 48, { size: 18 }) + underline(26, 58, 98) + arcs(75, 100).replace(/A(\d+) \1/g, 'A$1 $1'),
    `<rect x="14" y="30" width="122" height="48" rx="6" fill="${P.brk}"/>` + text('середня', 75, 60, { size: 18, fill: '#fff' })],
  ['Спершу панорама, розріз на панчі', 'Поки герой вирішує, ми стоїмо з ним на березі й бачимо те саме, що й він. Глибину показує лише поворот у розріз.',
    `<image href="img/pano.jpg" width="150" height="131"/>`, `<image href="img/cut.jpg" width="150" height="131"/>`, 'Так: поки він читає табличку', 'Не так: розріз до панчу', 131],
].map(([h, p, yes, no, cy = 'Так', cn = 'Не так', hh = H]) => `<article><div class="pair"><figure>${paper(W, hh, T.ford, yes, `Так: ${h}`)}<figcaption>${cy}</figcaption></figure><figure class="no">${paper(W, hh, T.ford, no, `Не так: ${h}`)}<figcaption>${cn}</figcaption></figure></div><h3>${h}</h3><p>${p}</p></article>`).join('');

const colours = [
  [P.white, 'Об’єм', 'Герої та головний предмет'], [P.ink, 'Лінія', 'Контур усього, одна товщина'],
  [P.shade, 'Тінь', 'Одна пласка, завжди справа'], [P.back, 'Другий план', 'Вода, реквізит, тло, одяг героїв'],
  [P.gone, 'Відійшло', 'Про що вже сказали'], [P.focus, 'Фокус', 'Про що зараз каже голос'],
  [P.brk, 'Злам', 'Де інтуїція помиляється'], [P.hero2, 'Сусідка', 'Її шарф і чашка, більше ніде'],
  [P.answer, 'Відповідь', 'Лише на сайті. У відео нею зафарбовані тільки треті двері знаку'],
].map(([c, r, t]) => `<li><i style="background:${c}"></i><b>${r}</b><code>${c}</code><span>${t}</span></li>`).join('');
const tints = [['Брід', T.ford], ['Своя бомба', T.bomb], ['Троє в барі', T.bar], ['Монті Голл', T.monty], ['Мотузка навколо Землі', T.rope]]
  .map(([a, c]) => `<li style="background:${c}"><b>${a}</b><code>${c}</code></li>`).join('');

const strip = [
  ['b0', '0 с', 'Заставка', 'В окулярах предмет історії. Камера пірнає в лінзу.'],
  ['b1', '3 с', 'Причина', 'Він боїться, що в літаку бомба. Без цього кроку жарт не працює.'],
  ['b2', '13 с', 'Логіка', 'Дві бомби одразу майже неможливі. Він заспокоївся.'],
  ['b8', '18 с', 'Дивина', 'Охоронець відкриває валізу, а там бомба.'],
  ['b3', '23 с', 'Панч', 'Його власна логіка доведена до кінця. Репліка під маркером.'],
  ['b4', '32 с', 'Правда', 'Справжній випадок із місцем, роком і числом.'],
  ['b5', '44 с', 'Здогад', 'Питання сторінки, її варіанти, чотири секунди тиші й підказка.'],
  ['b7', '55 с', 'Коло', '«А поки думаєте…», і камера виринає в перший кадр.'],
].map(([i, s, h, p]) => `<li><img src="img/${i}.jpg" width="432" height="768" alt="Кадр «Своєї бомби» на ${s}: ${h}"><h3>${h} <small>${s}</small></h3><p>${p}</p></li>`).join('');

const dive = [['b0', '0 с', 'Нерухомий кадр, іскра миготить'], ['l1', '0,7 с', 'Камера пірнає в лінзу'], ['l2', '0,9 с', 'У лінзі вже перша сцена'], ['l3', 'кінець', 'Той самий рух назад, до першого кадру']]
  .map(([i, s, p]) => `<li><img src="img/${i}.jpg" width="432" height="768" alt="Заставка «Своєї бомби», ${s}: ${p}"><h3>${s}</h3><p>${p}</p></li>`).join('');

// ---- our own mistakes, each with the rule it left
const mistakes = [
  ['Історія обірвана', 'У першій «Бомбі» охоронець знаходив бомбу, і герой одразу називав шанси. Навіщо йому бомба, ніхто не розумів.', 'Почніть із причини. Перекажіть жарт п’ятьма реченнями: якщо без одного він тримається, воно зайве, якщо ні, воно має бути в кадрі.'],
  ['Незрозуміло, чия репліка', 'Оповідач читав слова охоронця й героя одним голосом поспіль.', 'Одна репліка, одна хмаринка, хвостик до того, хто говорить. Голос називає мовця: «питає він», «каже Пан Середній».'],
  ['Не видно, що герой виправдовується', 'Він просто стояв біля валізи й показував на числа.', 'Позу й обличчя обираємо за репліку: боїться, питає, заспокоївся, пояснює. Інший герой у цю мить реагує.'],
  ['Забагато написів', 'Назва сайту, серія, заголовок, підпис і хмаринка в одному кадрі.', 'У сцені жарту є лише хмаринка. Назву сайту показуємо один раз, в адресі наприкінці. Серію впізнають за героєм.'],
  ['Нудна заставка', 'Знак і назва серії на темному тлі: перший кадр нічого не питав.', 'Перший кадр без слів і з дивиною, про яку хочеться дізнатись.'],
  ['Розріз до панчу', 'Глибину річки показали ще до того, як герой ступив у воду.', 'Глядач бачить те саме, що й герой, аж до зламу.'],
  ['Зникла рука', 'Герой тримав планшет однією рукою, другої не було видно.', 'Перед рендером рахуємо руки, ноги й пальці на стоп-кадрі кожної пози.'],
  ['Результат випередив дію', 'У «Броді» нуль з’явився раніше, ніж закінчився десятий замір.', 'Дивимось кадр за пів секунди до кожної появи, а не лише після неї.'],
].map(([h, w, p]) => `<tr><td>${h}</td><td>${w}</td><td>${p}</td></tr>`).join('');

const series = Object.values(SERIES).map(s => `<li style="background:${s.deep}"><span style="background:${s.light};color:${s.deep}">${s.label.uk}</span></li>`).join('');

const rows = a => a.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('');
const page = `<!DOCTYPE html>
<html lang="uk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Playbook відео Math Paradoxes</title>
<meta name="claude:search" content="Playbook стилю коротких відео mathparadoxes.com: мальовані герої та їхні пози, палітра з ролями, розмітка вертикального кадру, розкадровка ролика з реальними кадрами, правила жарту, відлік рисками, рух, серії й перевірка перед публікацією. Папір у клітинку, чорнильний контур, жовтий маркер. Схоже на гайдлайн бренду або model sheet для мультика.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Onest:wght@400;600;700&family=Unbounded:wght@700;800&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#10152a);--ink:light-dark(#141a30,#f2f3f7);--mut:light-dark(#586079,#aab2c8);--soft:light-dark(#f1f2f7,#1b2240);--line:light-dark(#d3d8e5,#343d60)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}html{scroll-padding-top:72px}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Onest,system-ui,sans-serif;overflow-x:clip}
h1,h2,h3{font-family:Unbounded,Onest,sans-serif;line-height:1.12;margin:0;text-wrap:balance}
h1{font-size:clamp(30px,5vw,52px);font-weight:800;max-width:17ch}h2{font-size:clamp(24px,3.2vw,36px);font-weight:800;max-width:24ch}h3{font-size:17px;font-weight:700}
p{margin:0;max-width:68ch}ul,ol{list-style:none;margin:0;padding:0}figure{margin:0}svg,img{display:block;width:100%;height:auto}
code{font:600 14px ui-monospace,Menlo,monospace;overflow-wrap:anywhere}
section,header{padding:clamp(36px,5vw,72px) max(5vw,16px)}.w{max-width:1240px;margin-inline:auto}
.lead{margin:14px 0 28px;font-size:18px;color:var(--mut)}
header{background:#f6e0cf;color:#141a30;padding-bottom:0}header .lead{color:#3d4460}
header svg{width:calc(100% + 2*max(5vw,16px));margin-inline:calc(-1*max(5vw,16px))}
nav{display:flex;gap:4px;overflow-x:auto;padding:8px max(5vw,16px);background:var(--bg);border-bottom:1px solid var(--line)}
nav a{flex:none;color:inherit;text-decoration:none;font-weight:600;padding:10px 14px;border-radius:8px}nav a:hover{background:var(--soft)}a:focus-visible{outline:3px solid #ffd23f;outline-offset:2px}
@media(min-width:900px){nav{position:sticky;top:0;z-index:2}}
.alt{background:var(--soft)}
.poses{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(30%,150px),1fr));gap:12px}
.poses svg,.pair svg,.tally svg{border:2px solid #141a30;border-radius:10px}figcaption{font-size:14px;font-weight:600;margin-top:6px}
.who{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:28px;margin-top:36px}.who h3,.first h3{font-size:22px;margin-bottom:6px}.who p,.first p{margin-bottom:16px}
.g4{grid-template-columns:repeat(5,minmax(0,1fr))}.pal{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
.pal i{display:block;height:92px;border-radius:10px;border:2px solid #141a30;margin-bottom:8px}.pal b{margin-right:8px}.pal span{display:block;color:var(--mut);font-size:15px}
.tints{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(46%,150px),1fr));margin-top:32px;border:2px solid #141a30;border-radius:10px;overflow:hidden}
.tints li{padding:26px 14px 12px;color:#141a30}.tints b,.tints code{display:block}
.frame{display:grid;grid-template-columns:minmax(0,340px) minmax(0,1fr);gap:clamp(20px,4vw,56px);align-items:center}.frame>svg{border-radius:14px}
.nums li{padding:14px 0;border-top:1px solid var(--line)}.nums b{display:block;font:800 22px Unbounded,sans-serif}
.strip{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:28px 16px}.strip img{border-radius:10px;border:1px solid var(--line);margin-bottom:10px}.strip small{font:600 14px Onest,sans-serif;color:var(--mut)}.strip p{font-size:15px;color:var(--mut)}
.do{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:32px 28px}.pair{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px}.no svg{opacity:.75;border-style:dashed}.no figcaption{color:light-dark(#b8321a,#ff8a70)}.do p{color:var(--mut)}
.tally{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}
.covers{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;max-width:760px;margin-bottom:28px}.covers img{border-radius:10px}
.series{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}.series li{display:grid;place-items:center;min-height:84px;padding:12px 8px;border-radius:10px;text-align:center}.series span{display:inline-block;font:800 12px Unbounded,sans-serif;padding:7px 11px;border-radius:99px}
table{border-collapse:collapse;width:100%}th,td{text-align:left;vertical-align:top;padding:12px 16px 12px 0;border-bottom:1px solid var(--line)}th{font-size:14px;color:var(--mut)}td:first-child{font-weight:700}
.was{display:grid;grid-template-columns:1fr 1fr;gap:16px;max-width:560px;margin-bottom:32px}.was img{border-radius:10px;border:1px solid var(--line)}
.check li{padding:12px 0 12px 38px;border-bottom:1px solid var(--line);position:relative}.check li::before{content:"";position:absolute;left:4px;top:16px;width:18px;height:18px;border:2px solid var(--ink);border-radius:4px}
.end{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(28px,5vw,64px)}.end h2{margin-bottom:16px}
@media(max-width:1100px){.series{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:760px){.pal{grid-template-columns:repeat(2,minmax(0,1fr))}.g4{grid-template-columns:repeat(3,minmax(0,1fr))}.who,.frame,.do,.end{grid-template-columns:minmax(0,1fr)}.frame>svg{max-width:300px}.strip{grid-template-columns:repeat(2,minmax(0,1fr))}.tally{gap:6px}}
@media(max-width:600px){table{font-size:15px}.stack thead{display:none}.stack tr{display:block;padding:10px 0;border-bottom:1px solid var(--line)}.stack td{display:block;border:0;padding:2px 0}}
</style></head><body>
<header><div class="w"><h1>Playbook відео Math Paradoxes</h1><p class="lead">Зошит у клітинку, чорнильний контур, жовтий маркер і герой, який вірить одному числу. Тут зібрано, як ми малюємо й розповідаємо короткі відео, щоб кожне було впізнаване, а відповідь лишалась на сайті.</p></div>${cast}</header>
<nav aria-label="Розділи"><a href="#heroes">Герої</a><a href="#colour">Колір</a><a href="#frame">Кадр</a><a href="#story">Сюжет</a><a href="#opening">Заставка</a><a href="#rules">Правила</a><a href="#mistakes">Помилки</a><a href="#motion">Рух</a><a href="#series">Серії</a><a href="#check">Перевірка</a></nav>

<section id="heroes"><div class="w"><h2>Герої діють, а не стоять поруч із текстом</h2><p class="lead">Намальовані в манері line-ери блогу eSputnik: тонка рівна лінія, велика кругла голова, очі-рисочки, ніс гачком, кілька волосин, живі долоні з пальцями й одяг в один блідо-блакитний. На кожній репліці поза змінюється.</p>
<div class="first"><h3>Пан Середній</h3><p>Лисий із зачосом, круглі окуляри, біла краватка, планшет, блакитні штани. Власного яскравого кольору не має: колір отримує те, на що він дивиться. Він не дурний, він послідовний, тому пояснює свою помилку спокійно.</p><div class="poses">${avg}</div></div>
<div class="who"><div><h3>Сусідка</h3><p>Гулька, бірюзовий шарф і чашка. Дивиться збоку й реагує так, як глядач.</p><div class="poses">${nb}</div></div><div><h3>Гості</h3><p>Усі інші в сцені. Без кольору й реквізиту, різняться лише зачіскою. Охоронець має жовтий значок на кашкеті.</p><div class="poses g4">${guests}</div></div></div></div></section>

<section id="colour" class="alt"><div class="w"><h2>У кожного кольору одна робота</h2><p class="lead">Акцент займає до 15% кадру. Щойно про предмет сказали, він сіріє. Градієнтів і м’яких тіней у сцені немає.</p><ul class="pal">${colours}</ul>
<h3 style="margin-top:44px">Папір береться зі сторінки задачі</h3><p>Це змінна <code>--tint</code>. Тому ролики схожі між собою як серія, але кожен має свій колір.</p><ul class="tints">${tints}</ul></div></section>

<section id="frame"><div class="w frame">${safe}<div><h2>Усе важливе всередині жовтої рамки</h2><p class="lead">Решту закривають кнопки й підписи TikTok, Reels і Shorts.</p><ul class="nums"><li><b>1080 × 1920</b>30 кадрів на секунду, українською й англійською</li><li><b>80–1000 px</b>безпечна зона по ширині</li><li><b>230–1540 px</b>безпечна зона по висоті</li><li><b>960 × 840 px</b>панель зі сценою; вона трохи ширша за рамку, тому текст тримаємо далі від її країв</li><li><b>Unbounded та Onest</b>заголовки й підписи, шрифти сайту</li></ul></div></div></section>

<section id="story" class="alt"><div class="w"><h2>Спершу весь жарт, потім правда, потім питання</h2><p class="lead">Розкадровка «Своєї бомби», кадри з готового ролика.</p><ol class="strip">${strip}</ol></div></section>

<section id="opening"><div class="w"><h2>Заставка без жодного слова</h2><p class="lead">Пан Середній дивиться на нас, а в його окулярах відбивається предмет історії. Герой той самий у кожному ролику, предмет щоразу новий. Останній кадр дорівнює першому, а остання фраза веде в першу: «А поки думаєте…» і знову «Пан Середній боїться літати». Тому ролик іде по колу.</p><ol class="strip">${dive}</ol></div></section>

<section id="rules" class="alt"><div class="w"><h2>Так і не так</h2><p class="lead">Чотири помилки, які найлегше зробити.</p><div class="do">${pairs}</div>
<h3 style="margin:52px 0 6px;font-size:22px">Жарт має бути завершеною історією</h3><p>Кожен крок видно в кадрі. Якщо пропустити перший, лишається бомба у валізі й незрозуміло, навіщо вона.</p>
<table class="stack" style="margin-top:14px"><thead><tr><th>Крок</th><th>Що робимо</th><th>«Своя бомба»</th></tr></thead><tbody>${rows([
  ['Причина', 'Чого герой хоче або боїться', 'Боїться, що в літаку бомба'], ['Число', 'Хтось каже йому правдиве число', 'Сусідка: «1 на мільйон»'],
  ['Хибний крок', 'Герой робить із числа логічний, але хибний висновок', 'Дві бомби: «1 на трильйон». Він заспокоївся'], ['Панч', 'Бачимо, що він зробив, і чуємо його пояснення', 'Бомба у валізі. «Спокійно, це моя. Другої не буде!»'], ['Місток', 'Одна фраза веде до справжнього випадку', '«Смішно?» І далі Монте-Карло']])}</tbody></table></div></section>

<section id="mistakes"><div class="w"><h2>Наші помилки</h2><p class="lead">Усе це вже траплялося в наших роликах. Після кожної помилки лишилося правило.</p>
<div class="was"><figure><img src="img/m-old.jpg" width="432" height="768" alt="Перша версія: герой біля валізи називає шанси, причини не видно"><figcaption>Було: він називає шанси, а навіщо бомба, незрозуміло</figcaption></figure><figure><img src="img/b3.jpg" width="432" height="768" alt="Нова версія: герой каже, що бомба його й другої не буде"><figcaption>Стало: ми вже знаємо, чого він боявся</figcaption></figure></div>
<table class="stack"><thead><tr><th>Помилка</th><th>Як було</th><th>Правило</th></tr></thead><tbody>${mistakes}</tbody></table></div></section>

<section id="motion" class="alt"><div class="w"><h2>Відлік рисками, як на полях зошита</h2><p class="lead">Чотири секунди на здогад: щосекунди одна риска, наприкінці перекреслення кольором ролика. Кола з цифрою не використовуємо: такі в усіх.</p><div class="tally">${[1, 2, 3, 4, 5].map(tally).join('')}</div>
<table class="stack" style="margin-top:40px"><thead><tr><th>Рух</th><th>Правило</th><th>Зараз у роликах</th></tr></thead><tbody>${rows([
  ['Камера', 'Стоїть. Ракурс міняється лише тоді, коли сам поворот щось пояснює', 'Так: у «Броді» панорама складається в розріз'],
  ['Поза', 'Нова на кожній репліці', 'Здебільшого: у «Троє в барі» герої майже не рухаються'],
  ['Репліка', 'Рядок з’являється тоді, коли його каже голос', 'Приблизно: час рахується від довжини фрази'],
  ['Маркер', 'Проводиться зліва направо за 0,3 с', 'Ще ні: проявляється цілим'],
  ['Дуги зламу', 'Пульсують 2–3 рази й зникають', 'Ще ні: статичні'],
  ['Дрижання лінії', 'Контур ледь дихає, ніби його перемальовують', 'Ще ні'],
])}</tbody></table></div></section>

<section id="series"><div class="w"><h2>Серію видно ще до заголовка</h2><p class="lead">Обкладинка жарту: перший кадр ролика й короткий гачок, більше нічого. Гачок питає й ніколи не відповідає. Інші серії впізнаються за кольором і назвою.</p>
<div class="covers">${[['ford', 'Брід'], ['bomb', 'Своя бомба'], ['bar', 'Троє в барі']].map(([k, a]) => `<img src="img/c-${k}.jpg" width="432" height="768" alt="Обкладинка «${a}»">`).join('')}</div><ul class="series">${series}</ul>
<h3 style="margin:48px 0 6px;font-size:22px">Одна тема, один предмет</h3><p>Предмет підказує родину задачі без жодного слова.</p>
<table class="stack" style="margin-top:12px"><thead><tr><th>Родина</th><th>Предмет</th></tr></thead><tbody>${rows([['Умовна ймовірність', 'Двері та конверт'], ['Комбінаторика й шанси', 'Монета й кубик'], ['Статистика й упередження', 'Табличка із середнім і планшет'], ['Ігри та стратегії', 'Гральні карти й торг'], ['Логіка й кмітливість', 'Мотузка й ваги'], ['Для співбесід', 'Ліхтарик і яйце']])}</tbody></table></div></section>

<section id="check" class="alt"><div class="w end"><div><h2>Перед публікацією</h2><ul class="check"><li>Відповіді немає ні в тексті, ні в кольорі, ні на обкладинці</li><li>Числа перевірені кодом, справжній випадок має джерело</li><li>Без звуку зрозуміло, що сталося, хто говорить і чому смішно</li><li>Останній кадр збігається з першим</li><li>Кожну сцену переглянуто стоп-кадрами обома мовами</li><li>На мініатюрі 160 px першим видно акцент</li><li>Тривалість 35–55 с</li><li>Голос із бібліотеки: Максим українською, Lowell англійською</li><li>Дмитро послухав наголоси</li><li>Ролик має номер у <code>reels.json</code> і підписи в <code>captions.json</code></li></ul></div>
<div><h2>Що ще не за playbook</h2><ul class="nums"><li><b>Довжина</b>Українські версії: «Брід» 60 с, «Своя бомба» 58 с, «Троє в барі» 53 с. Два перші довші за норму.</li><li><b>Заставка</b>Нова лише у «Своїй бомбі». «Брід» і «Троє в барі» ще зі старою заставкою й обкладинкою.</li></ul><p style="margin-top:20px;color:var(--mut)">Героїв на цій сторінці малює той самий код, що й у роликах: <code>video/style/cartoon.mjs</code>. Генеративного AI в кадрах немає.</p></div></div></section>
</body></html>`;
writeFileSync(new URL('./playbook/index.html', import.meta.url), page);
