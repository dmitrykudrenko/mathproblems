// Reference frames for the cartoon style of the shorts (video/style/STYLE.md), drawn on «Брід» (joke-ford).
// Writes four 9:16 SVGs (viewBox 270×480, shown at 1080×1920): setup, break, explain, question.
// node video/style/frames.mjs [uk|en]  → video/style/ford-<n>-<lang>.svg
// Heroes, props and palette come from cartoon.mjs, the same code the video draws with.
import { writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = dirname(fileURLToPath(import.meta.url));
const lang = process.argv[2] || 'uk';
const L = (uk, en) => (lang === 'uk' ? uk : en);
import { P, f, FONT, tube, text, marker, underline, arcs, hero, clipboard, mug, doors } from './cartoon.mjs';

// the millimetre grid as a pattern; ids carry the frame number so several frames can sit inline on one page
const canvas = id => `<defs><pattern id="mm${id}" width="30" height="30" patternUnits="userSpaceOnUse">`
  + [6, 12, 18, 24].map(v => `<path d="M${v} 0V30M0 ${v}H30" stroke="${P.grid}" stroke-opacity=".05" stroke-width=".5"/>`).join('')
  + `<path d="M30 0V30M0 30H30" stroke="${P.grid}" stroke-opacity=".1" stroke-width=".5"/></pattern></defs>`
  + `<rect width="270" height="480" fill="${P.tint}"/><rect width="270" height="480" fill="url(#mm${id})"/>`;
// scene parts for the ford
const GROUND = 380, SURF = 388, EDGE = 132;
const bank = (ink = P.ink) => `<path d="M0 ${GROUND} L${EDGE - 8} ${GROUND} Q${EDGE + 4} ${GROUND + 2} ${EDGE + 10} ${GROUND + 16} L${EDGE + 22} 480 L0 480 Z" fill="#E8C9AE" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>`
  + [[24, 400], [70, 420], [40, 452], [100, 445]].map(([x, y]) => `<path d="M${x} ${y} q4 -2 8 0" fill="none" stroke="${ink}" stroke-width="1.2" stroke-opacity=".5" stroke-linecap="round"/>`).join('');
const water = (wave = 0) => {
  let d = `M${EDGE + 4} ${SURF}`;
  for (let x = EDGE + 4; x <= 270; x += 12) d += ` Q${x + 6} ${SURF + (((x / 12) | 0) % 2 ? 2.4 : -2.4) + wave} ${x + 12} ${SURF}`;
  return `<path d="${d} L270 480 L${EDGE + 10} 480 Z" fill="${P.back}"/><path d="${d}" fill="none" stroke="${P.ink}" stroke-width="1.6" stroke-linecap="round"/>`
    + [[170, 420], [220, 440], [190, 465], [245, 410]].map(([x, y]) => `<path d="M${x} ${y} h14" stroke="${P.ink}" stroke-opacity=".25" stroke-width="1.2" stroke-linecap="round"/>`).join('');
};
const sign = (state = 'focus') => {
  const ink = state === 'gone' ? P.gone : P.ink, bx = 150, by = 214;
  let g = `<rect x="${bx + 34}" y="${by + 40}" width="5" height="${SURF - by - 40 + 10}" fill="${state === 'gone' ? P.tint : P.white}" stroke="${ink}" stroke-width="1.6"/>`;
  if (state === 'focus') g += marker(bx - 6, by - 4, 86, 52);
  g += `<rect x="${bx}" y="${by}" width="74" height="44" rx="3" fill="${state === 'gone' ? P.tint : P.white}" stroke="${ink}" stroke-width="2"/>`;
  if (state !== 'gone') g += `<rect x="${bx + 62}" y="${by + 2}" width="10" height="40" fill="${P.shade}"/>`;
  g += text(L('Середня', 'Average'), bx + 37, by + 17, { size: 9.5, fill: ink, font: 'Onest,sans-serif', weight: 600 });
  g += text(L('глибина', 'depth'), bx + 37, by + 28, { size: 9.5, fill: ink, font: 'Onest,sans-serif', weight: 600 });
  g += text(L('0,5 м', '0.5 m'), bx + 37, by + 40, { size: 11, fill: ink });
  return g;
};
const title = (a, b, deco = '') => `<g>${deco}${text(a, 135, 78, { size: 15 })}${text(b, 135, 102, { size: 15 })}</g>`;
let n = 0;
const svg = (label, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 270 480" role="img" aria-label="${label}">${canvas(`${lang}${++n}`)}${body}</svg>`;

// 1. setup: the sign in focus, Mr Average reads, the neighbour looks on
const f1 = svg(L('Кадр 1: Пан Середній читає табличку «Середня глибина 0,5 м» біля ставка, табличка підсвічена жовтим маркером, сусідка з бірюзовою чашкою дивиться', 'Frame 1: Mr Average reads the sign Average depth 0.5 m by the pond, the sign is highlighted in yellow, the neighbour with a teal mug looks on'),
  bank() + water() + sign('focus')
  + hero({ x: 40, y: GROUND, s: .92, who: 'nb', face: 'calm', dir: 1 })
  + hero({ x: 100, y: GROUND, s: 1, who: 'avg', face: 'smile', arms: 'read', dir: 1 })
  + title(L('Середня глибина 0,5 м.', 'Average depth 0.5 m.'), L('Можна вбрід?', 'Safe to wade?'), marker(L(76, 66), 89, L(118, 138), 17)));

// 2. break: only the clipboard comes back; red pen arcs over it; the sign has gone grey
const f2 = svg(L('Кадр 2: на воді лише планшет у колах, над ним червоні дуги, табличка посіріла, сусідка шокована, чашка падає', 'Frame 2: only the clipboard floats in rings, red arcs above it, the sign has gone grey, the neighbour is shocked and drops her mug'),
  bank() + water(1) + sign('gone')
  + [[232, 26, 4.5], [232, 38, 7]].map(([x, rx, ry]) => `<ellipse cx="${x}" cy="${SURF + 1}" rx="${rx}" ry="${ry}" fill="none" stroke="${P.ink}" stroke-width="1.2" stroke-opacity=".6"/>`).join('')
  + clipboard(232, SURF - 3, .95, 72)
  + [[222, 370, 2.4], [240, 360, 3.2], [230, 346, 2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${P.white}" stroke="${P.ink}" stroke-width="1.2"/>`).join('')
  + arcs(232, 334)
  + hero({ x: 60, y: GROUND, s: .92, who: 'nb', face: 'shock', arms: 'up', dir: 1 })
  + title(L('Пан Середній пішов убрід.', 'Mr Average waded in.'), L('Повернувся планшет.', 'His clipboard came back.'), underline(L(56, 50), 108, L(158, 170))));

// 3. explain: the cut through the pond. The mean line is in focus, the deep channel is the break.
// Depth profile: shelf 0.1 m plus a Gaussian channel; width chosen so the mean over the pond is exactly 0.5 m.
const X0 = 18, X1 = 252, S0 = 250, PX = 78, C = 178; // surface y, px per metre, channel centre
const sig = (0.5 - 0.1) * (X1 - X0) / (1.9 * Math.sqrt(2 * Math.PI));
const depth = x => 0.1 + 1.9 * Math.exp(-(((x - C) / sig) ** 2) / 2);
let mean = 0; for (let x = X0; x <= X1; x += .01) mean += depth(x) * .01; mean /= (X1 - X0);
if (Math.abs(mean - .5) > .005) throw new Error(`mean depth ${mean}`);
let bed = `M${X0} ${S0}`; for (let x = X0; x <= X1; x += 2) bed += ` L${x} ${f(S0 + depth(x) * PX)}`; bed += ` L${X1} ${S0}`;
const yMean = S0 + .5 * PX, yDeep = S0 + 2 * PX;
const f3 = svg(L('Кадр 3: розріз ставка, мілина 10 см, посередині яма 2 м, жовтим маркером лінія середньої глибини 0,5 м, червоною ручкою позначено 2 м, Пан Середній стоїть на дні ями, над ним плаває планшет', 'Frame 3: cut through the pond, a 10 cm shelf and a 2 m channel in the middle, the 0.5 m mean line in yellow highlighter, 2 m marked in red pen, Mr Average stands at the bottom, his clipboard floats above'),
  `<rect x="${X0}" y="${S0}" width="${X1 - X0}" height="${yDeep - S0 + 16}" fill="#E8C9AE"/>`
  + `<path d="${bed} Z" fill="${P.back}"/>`
  + hero({ x: C, y: yDeep - 1, s: .58, who: 'avg', face: 'shock', arms: 'up', dir: -1 })
  + `<path d="${bed}" fill="none" stroke="${P.ink}" stroke-width="2" stroke-linejoin="round"/>`
  + `<line x1="${X0}" y1="${S0}" x2="${X1}" y2="${S0}" stroke="${P.ink}" stroke-width="1.6"/>`
  + clipboard(C + 4, S0 - 4, .7, 70)
  + marker(X0, yMean - 5, X1 - X0, 9) + `<line x1="${X0}" y1="${yMean}" x2="${X1}" y2="${yMean}" stroke="${P.ink}" stroke-width="1.4" stroke-dasharray="5 4"/>`
  + text(L('середня 0,5 м', 'average 0.5 m'), X0 + 2, yMean + 17, { size: 10, anchor: 'start' })
  + text(L('мілина 10 см', 'shelf 10 cm'), 56, S0 - 8, { size: 9, anchor: 'middle', fill: '#586079', font: 'Onest,sans-serif', weight: 600 })
  + `<path d="M${C + 34} ${S0 + 4} L${C + 34} ${yDeep - 4}" stroke="${P.brk}" stroke-width="2.2" stroke-linecap="round"/><path d="M${C + 29} ${yDeep - 10} L${C + 34} ${yDeep - 3} L${C + 39} ${yDeep - 10}" fill="none" stroke="${P.brk}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`
  + text(L('2 м', '2 m'), C + 42, S0 + 78, { size: 14, anchor: 'start', fill: P.brk })
  + title(L('Середнє каже 0,5 м.', 'The average says 0.5 m.'), L('Але не каже, де.', 'Not where.'), underline(L(80, 90), 108, L(96, 90))));

// 4. question: the round-1 options and the countdown, no answer; the magenta door says the answer is on the site
const opts = L(['Кілька відсотків', 'Приблизно 1 з 10', 'Приблизно третина', 'Приблизно половина'], ['A few per cent', 'About 1 in 10', 'About a third', 'About half']);
let card = '';
opts.forEach((o, i) => {
  const y = 150 + i * 42;
  card += `<rect x="40" y="${y}" width="190" height="32" rx="7" fill="${P.white}" stroke="${P.ink}" stroke-width="1.8"/><rect x="216" y="${y + 2}" width="12" height="28" rx="5" fill="${P.shade}"/>`
    + `<rect x="49" y="${y + 7}" width="18" height="18" rx="4" fill="none" stroke="${P.ink}" stroke-width="1.3"/>`
    + text('ABCD'[i], 58, y + 21, { size: 11 }) + text(o, 76, y + 21, { size: 11, anchor: 'start', font: 'Onest,sans-serif', weight: 600 });
});
const ring = `<circle cx="135" cy="390" r="20" fill="${P.white}" stroke="${P.ink}" stroke-width="1.8"/><path d="M135 370 A20 20 0 1 1 115.0 390" fill="none" stroke="${P.focus}" stroke-width="5"/><circle cx="135" cy="390" r="20" fill="none" stroke="${P.ink}" stroke-width="1.8"/>` + text('3', 135, 396, { size: 16 });
const f4 = svg(L('Кадр 4: питання про п\'ять команд і чотири варіанти відповіді A–D, таймер на три секунди, Пан Середній думає, сусідка чекає, внизу знак сайту з пурпуровими дверима і напис «відповідь на сайті»', 'Frame 4: the five-teams question with options A to D, a three-second timer, Mr Average thinks, the neighbour waits, the site mark with the magenta door and the line answer on the site'),
  marker(L(88, 72), 104, L(94, 140), 15)
  + text(L('5 команд, кожна працює', '5 teams, each 10 weeks'), 135, 62, { size: 12.5 }) + text(L('в середньому 10 тижнів. Запуск,', 'on average. Launch when the'), 135, 80, { size: 12.5 })
  + text(L('коли закінчить остання. Шанс', 'last one is done. The chance'), 135, 98, { size: 12.5 }) + text(L('за 10 тижнів?', 'to launch in 10 weeks?'), 135, 116, { size: 12.5 })
  + card + `<line x1="12" y1="436" x2="258" y2="436" stroke="${P.ink}" stroke-width="1.6"/>`
  + hero({ x: 58, y: 436, s: .62, who: 'avg', face: 'think', arms: 'chin', dir: 1 })
  + hero({ x: 212, y: 436, s: .58, who: 'nb', face: 'calm', dir: -1 })
  + ring + doors(124, 443, .2) + text(L('відповідь на сайті', 'the answer is on the site'), 135, 474, { size: 9, font: 'Onest,sans-serif', weight: 600, fill: '#586079' }));

[f1, f2, f3, f4].forEach((s, i) => writeFileSync(`${dir}/ford-${i + 1}-${lang}.svg`, s));
console.log(`4 frames, ${lang}, mean depth ${mean.toFixed(3)} m`);
