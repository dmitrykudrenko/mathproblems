// The cartoon kit of the shorts (video/style/STYLE.md): palette with roles, the two heroes and their props.
// Every piece returns an SVG fragment in the 270×480 frame (1 unit = 4 px of a 1080×1920 short). frames.mjs writes
// the reference SVGs from it; drawSvg() paints the same fragment on a canvas, so the model sheet and the video
// are one drawing. Change a proportion here, never in a drawing tool.

import { Path2D } from '@napi-rs/canvas';

// Palette with roles (STYLE.md «Палітра з ролями»)
export const P = {
  tint: '#F6E0CF',    // canvas: the problem's own --tint (flaw-of-averages)
  grid: '#141A30',    // millimetre grid, drawn at 6–11%
  ink: '#141A30',     // outline of everything, one weight per frame
  white: '#FFFFFF',   // volume of heroes and the main object
  shade: '#D3D8E5',   // the one flat shadow, always on the right
  back: '#CFE3EE',    // second plan (water, props): pale fill, thinner line
  gone: '#A3A9BB',    // already said: outline goes grey, fill goes to the canvas
  focus: '#FFD23F',   // what the voice is talking about: highlighter under the line
  brk: '#E8492A',     // the break: red pen, where intuition fails
  answer: '#D9318F',  // the answer: magenta, lives on the site; in a short only the door of the brand mark
  hero2: '#13A89E',   // the neighbour's scarf and mug: her only colour
};
export const f = n => +n.toFixed(1);
export const FONT = "Unbounded,Onest,sans-serif";

// a tube: outline under a narrower white stroke, so limbs read as filled shapes with an outline
export const tube = (pts, w, ink = P.ink, fill = P.white) => {
  const p = pts.map(q => q.map(f).join(',')).join(' ');
  return `<polyline points="${p}" fill="none" stroke="${ink}" stroke-width="${f(w + 3.6)}" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<polyline points="${p}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
};
export const text = (s, x, y, { size = 17, weight = 700, fill = P.ink, anchor = 'middle', font = FONT } = {}) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${font}" font-weight="${weight}" font-size="${size}" fill="${fill}">${s}</text>`;
// highlighter band under a word or a line: the focus colour is a flat fill under the ink, never the ink itself
export const marker = (x, y, w, h = 13, c = P.focus) => `<path d="M${x} ${y + 2} L${x + w} ${y} L${x + w + 2} ${y + h} L${x - 1} ${y + h + 1} Z" fill="${c}"/>`;
export const underline = (x, y, w, c = P.brk) => `<path d="M${x} ${y} Q${x + w / 2} ${y + 4} ${x + w} ${y - 1}" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>`;
export const arcs = (cx, cy, c = P.brk) => [14, 23, 32].map((r, i) =>
  `<path d="M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round" opacity="${1 - i * .22}"/>`).join('');

// One hero. x = centre, y = feet, s = scale, dir = 1 faces right. face: calm | smile | shock | think
// who: 'avg' (Mr Average: round glasses, comb-over, tie, clipboard; always white, no colour of his own)
//      'nb'  (the neighbour: bun, teal scarf, mug)
//      'guest' (anyone else in a sketch: no colour, no prop; hair: curly | beard | cap | flat | pilot, so a few read apart)
// Drawn in the manner of the eSputnik «line comic» covers (2019–2022): one thin even line, body and limbs as a single soft
// silhouette, hands with fingers, dash eyes, a hook nose, a few loose hairs, clothes in one pale blue.
// The silhouette trick: first every part of a layer in ink, then every part in its fill, so no seams show at the joints.
export function hero(o) {
  const { x, y, s = 1, dir = 1, who = 'avg', face = 'calm', arms = 'down', ink = P.ink, fill = P.white, prop = true, step = 0, roll = 0, hair = 'curly', lw = 1.3 * s, eyes = true } = o;   // lw: line weight, for a close-up; eyes: false leaves the lenses empty
  const X = v => f(x + dir * v * s), Y = v => f(y + v * s);
  const real = fill === P.white, cloth = real ? P.back : fill, dark = real ? ink : fill;              // a «gone» hero has no second colour
  const d = str => str.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, u, v) => `${X(+u)} ${Y(+v)}`);   // local "u,v" pairs → frame
  const line = (str, w = lw, c = ink) => `<path d="${d(str)}" fill="none" stroke="${c}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const area = (str, c = fill, w = lw) => `<path d="${d(str)}" fill="${c}" stroke="${ink}" stroke-width="${f(w)}" stroke-linejoin="round"/>`;
  const dot = (u, v, r, c = fill, w = lw) => `<circle cx="${X(u)}" cy="${Y(v)}" r="${f(r * s)}" fill="${c}" stroke="${ink}" stroke-width="${f(w)}"/>`;
  const p2 = ([u, v]) => `${u.toFixed(2)},${v.toFixed(2)}`;
  const mix = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
  // a limb through shoulder–elbow–wrist with a soft bend
  const limb = ([p, q, r], w) => ({ str: `M${p2(p)} L${p2(mix(p, q, .55))} Q${p2(q)} ${p2(mix(q, r, .45))} L${p2(r)}`, w });
  // a layer: tubes and shapes that read as one outline
  const layer = parts => parts.map(k => line(k.str, k.w ? k.w * s + 2 * lw : 2 * lw)).join('')
    + parts.map(k => k.w ? line(k.str, k.w * s, k.c || fill) : `<path d="${d(k.str)}" fill="${k.c || fill}"/>`).join('');
  // a hand at the wrist, along the forearm: three fingers and a thumb
  const hand = ([, e, w], kind) => {
    const a = Math.atan2(w[1] - e[1], w[0] - e[0]), out = Math.sign(w[0]) || 1;
    const at = (deg, r) => [w[0] + Math.cos(a + deg * Math.PI / 180) * r, w[1] + Math.sin(a + deg * Math.PI / 180) * r];
    const fin = (deg, r, k = 2.7) => ({ str: `M${p2(at(0, 1))} L${p2(at(deg, r))}`, w: k });
    const palm = { str: `M${p2(w)} L${p2(at(0, 2.4))}`, w: 6.4 };
    if (kind === 'open') return [palm, fin(-30, 10), fin(0, 11), fin(30, 10), fin(out > 0 ? -82 : 82, 7.5)];
    if (kind === 'point') return [palm, fin(0, 12.5), fin(-75, 6.5)];
    if (kind === 'fist') return [palm, fin(-70, 5.5)];
    return [palm, fin(-15, 8.4), fin(10, 9), fin(out > 0 ? 52 : -52, 6)];   // relaxed: fingers together, the thumb a little apart
  };
  const A = {
    down: [[[-9, -57.6], [-21.6, -46], [-20.6, -33]], [[9, -57.6], [21.6, -46], [20.6, -33]]],
    read: [[[-11, -57], [-22, -40], [-1, -40]], [[11, -57], [28, -47], [23, -41]]],
    point: [[[-9, -57.6], [-27, -46], [-15, -35]], [[9, -57], [25, -57], [36, -71]]],
    up: [[[-9, -57], [-26, -62], [-27, -80]], [[9, -57], [26, -62], [27, -80]]],
    chin: [[[-9, -57.6], [-37, -66], [-21, -88]], who === 'nb' ? [[9, -57.6], [21.6, -46], [20.6, -33]] : [[9, -57.6], [27, -46], [15, -35]]],
  }[arms];
  const held = who === 'nb' && prop ? 1 : -1;          // the hand with the mug
  const HAND = { down: ['rest', 'rest'], read: ['fist', 'fist'], point: ['fist', 'point'], up: ['open', 'open'], chin: ['open', 'fist'] }[arms];
  const shirt = who === 'guest' && (hair === 'cap' || hair === 'pilot') ? cloth : fill;             // the guard's uniform shirt is blue
  const arm = i => [limb(A[i], 6.6), ...hand(A[i], i === held ? 'fist' : HAND[i])].map((k, j) => (j ? k : { ...k, c: shirt }));
  const cuff = i => {                                                         // the edge of the sleeve
    const [, e, w] = A[i], L = Math.hypot(w[0] - e[0], w[1] - e[1]), [nx, ny] = [-(w[1] - e[1]) / L, (w[0] - e[0]) / L], c = mix(e, w, .86);
    return line(`M${p2([c[0] + nx * 3.6, c[1] + ny * 3.6])} L${p2([c[0] - nx * 3.6, c[1] - ny * 3.6])}`, lw * .9);
  };
  let g = '';

  // ---- legs and shoes
  const st = Math.min(1, Math.abs(step)), hip = k => [k * (5.4 - 2 * st), -27];
  const foot = k => [k * (7.2 * (1 - st) + step * 12), -4 - Math.max(0, -k * step) * 1.5];   // walking: the legs pass each other
  const legs = [-1, 1].map(k => [hip(k), mix(hip(k), foot(k), .5).map((v, i) => v + (i ? 0 : 2.6 * Math.abs(step) + .6)), foot(k)]);
  const shoe = k => {   // standing: toes apart; walking: both ahead
    const [u, v] = foot(k), t = st > .05 ? 1 : k, q = (a, b) => `${(u + t * a).toFixed(2)},${(v + b).toFixed(2)}`;
    return area(`M${q(-4.4, 3.4)} Q${q(-5.4, -3.6)} ${q(0, -3.8)} Q${q(4, -3.6)} ${q(7, -1.4)} Q${q(12.6, -.4)} ${q(12, 3.4)} Q${q(4, 4.4)} ${q(-4.4, 3.4)} Z`);
  };
  if (who === 'avg') {   // trousers; roll (0…1) turns the hems up to the knee
    const hem = 1 - .55 * roll;
    if (roll > 0) g += layer(legs.map(l => limb(l, 4.6)));
    const cut = l => { const m = mix(l[0], l[2], roll > 0 ? hem : .86); return [l[0], roll > 0 ? mix(l[0], m, .5) : l[1], m]; };
    const seat = { str: 'M-8.6,-34 L8.6,-34 L8,-25.4 L-8,-25.4 Z', c: cloth }, leg = l => ({ ...limb(cut(l), 8.4), c: cloth });
    g += st > .05 ? layer([leg(legs[0]), seat]) + layer([leg(legs[1])]) : layer([...legs.map(leg), seat]);
    g += shoe(-1) + shoe(1);
    if (roll > 0) for (const l of legs) { const [u, v] = mix(l[0], l[2], hem); g += area(`M${u - 6},${v - 2.6} Q${u},${v - 1.2} ${u + 6},${v - 2.6} L${u + 5.6},${v + 2.8} Q${u},${v + 4} ${u - 5.6},${v + 2.8} Z`, fill); }
  } else if (who === 'nb') {   // a skirt over thin legs
    g += layer(legs.map(l => limb([l[0], l[1], mix(l[0], l[2], .86)], 4.4))) + shoe(-1) + shoe(1) + area('M-11,-36 Q-13,-24 -16,-15 Q0,-11.5 16,-15 Q13,-24 11,-36 Z', cloth)
      + line('M-5,-24 L-6.4,-14.4', lw * .8) + line('M6,-24 L7.4,-14.4', lw * .8);
  } else {
    const leg = l => limb([l[0], l[1], mix(l[0], l[2], .86)], 7.6);
    g += (st > .05 ? layer([leg(legs[0])]) + layer([leg(legs[1])]) : layer(legs.map(leg))) + shoe(-1) + shoe(1);
  }

  // ---- torso with the arms that do not cross it, in one outline
  const belly = who === 'avg' ? 16.6 : who === 'nb' ? 11.6 : 13.6, wst = who === 'nb' ? 10.4 : 12;
  const torso = { str: `M-6,-63 Q-14,-62 -13.6,-50 Q-13.2,-38 -${wst},-29 Q0,-26.6 ${wst},-29 Q${belly},-38 13.6,-50 Q14,-62 6,-63 Z`, c: shirt };
  const neck = { str: 'M0.5,-60 L0.5,-68', w: 7 };
  const over = arms === 'read' ? [0, 1] : [];
  g += layer([neck, ...[0, 1].filter(i => !over.includes(i)).flatMap(arm), torso]);
  if (who === 'avg') {   // collar and tie: Mr Average has no colour of his own
    g += line('M-5.4,-63.4 L-1,-57.6 L2,-62 L5.4,-57.6 L8,-63', lw * .9) + area('M0.2,-60.6 L4,-60.6 L3.4,-56.6 L0.8,-56.6 Z', fill, lw * .9) + area('M0.8,-56.6 L3.4,-56.6 L6,-39 L2.6,-35 L-0.8,-39 Z', fill, lw * .9);
  } else if (who === 'guest') {
    if (hair === 'pilot') g += area('M-8,-63 L-10,-55 L0.5,-52 L11,-55 L9,-63 L0.5,-56 Z', fill, lw * .9) + line('M0.5,-52 L0.5,-28', lw * .8);
    else if (hair === 'cap') g += line('M-5,-63 L0.5,-56.6 L6,-63', lw * .9) + line('M0.5,-56.6 L0.5,-28', lw * .8) + line('M5,-50 L10.4,-50 L10.4,-44.6 L5,-44.6 Z', lw * .8);
    else if (hair === 'beard') g += line('M-5,-63 L0.5,-46 L6,-63', lw * .9) + [-40, -34].map(v => dot(0.8, v, .5, ink, lw * .5)).join('');
    else g += line('M-6,-62.6 Q0.5,-55.6 7,-62.6', lw * .9);
  }
  for (const i of [0, 1]) if (!over.includes(i)) g += cuff(i);

  // ---- props held in front, arms that cross the body
  const crossing = i => layer(arm(i)) + line(`M${p2(A[i][0])} L${A[i][0][0] * .62},-55.6`, 6.4 * s, shirt) + cuff(i);   // the patch opens the shoulder seam
  if (arms === 'read') g += crossing(0) + crossing(1);

  // ---- head
  const scarf = () => {
    const sc = real ? P.hero2 : fill;
    return area('M8,-62 Q12,-54 10.6,-45 L16.4,-46 Q17.6,-55 12.6,-63 Z', sc) + area('M-9.6,-65 Q0.5,-57.4 11.6,-65 Q15,-61 11.4,-58 Q0.5,-51 -10,-58 Q-13,-62 -9.6,-65 Z', sc) + line('M-3,-59.6 Q0,-57.6 3,-57.6', lw * .7);
  };
  if (who === 'nb') g += dot(-9, -101, 6.4, dark) + line('M-12,-101 Q-9,-105 -6,-101.4', lw * .7, cloth);
  g += area('M-14,-84 Q-20,-86.6 -19.6,-80.6 Q-18.6,-76 -13.6,-77.6 Z') + line('M-17.4,-82.4 Q-15,-82.4 -15.6,-79.8', lw * .8);   // ear
  g += area('M0,-99 C10.6,-99.6 18.4,-92.6 18.2,-82.4 C18,-72.4 10.6,-65.6 0.4,-65.8 C-9.8,-66 -16.4,-72.8 -16.2,-82.6 C-16,-92 -9.4,-98.4 0,-99 Z');
  if (who === 'avg') {   // three loose hairs combed over
    g += line('M-9.6,-95.4 Q-5,-105 5,-103.6') + line('M-6.4,-97.2 Q-1,-104 9,-100.4') + line('M-11.6,-93.8 Q-10,-102.6 -3,-106');
  } else if (who === 'nb') {
    g += area('M-16.6,-79 C-18.6,-94 -9.6,-101.6 1.6,-101 C12.6,-100.4 19,-93 18.4,-85.6 C12,-86.4 6.6,-89 3.4,-94 C0,-86.6 -8.6,-81.6 -16.6,-79 Z', dark) + line('M1.2,-96.4 Q-4,-89 -12,-85.4', lw * .7, cloth) + line('M6,-97 Q9.6,-92 15,-90', lw * .7, cloth);
  } else if (hair === 'curly') {
    g += area('M-16.6,-84 C-22,-87 -20,-94 -14.6,-93.6 C-16,-100 -8,-103 -4.8,-99.6 C-3,-105.6 6,-105.4 7,-100 C12,-103 18,-98 15.6,-93.4 C21,-92 20.4,-85.4 16.4,-85.6 C14,-91 9,-88 7.6,-91.6 C4,-88.4 0,-89.6 -1,-92.4 C-4,-88 -9,-89 -10,-90 C-11,-86 -14,-84.6 -16.6,-84 Z', cloth);
  } else if (hair === 'flat') {
    g += area('M-16.4,-82 C-19,-96 -10,-102.4 1,-102 C12,-101.6 19.6,-95 18.4,-86.4 L14.6,-90.4 L11,-87 L7,-91 L3,-87.4 L-1.4,-91 L-5.4,-86.6 L-10,-89.4 Z', cloth);
  } else if (hair === 'beard') {
    g += line('M-10,-95.4 Q-12,-101 -8,-104') + line('M-6.6,-97.4 Q-7,-102.6 -3,-105') + line('M-2.6,-98.6 Q-2,-103 2,-104.6');
  } else if (hair === 'pilot') {   // a leather helmet over the ear, goggles pushed up
    g += area('M-9,-66 C-21,-73 -22,-101 -3,-103 C11,-104.4 20.4,-97 18.4,-88 Q8,-92.4 -3,-89 Q-7,-78 -4.6,-67 Q-6.6,-65 -9,-66 Z', cloth) + line('M-17.4,-90 Q-8,-97 0,-97', lw * .9)
      + dot(3.4, -96, 4.8, fill) + dot(13.4, -95, 4.4, fill);
  } else if (hair === 'cap') {
    g += area('M-16.4,-87 C-19,-99.6 -9,-106 2,-105.4 C13,-105 19.6,-99 17.6,-89 Q1,-92.6 -16.4,-87 Z', cloth) + area('M3,-93.4 Q18,-97.4 29,-90.4 Q18,-88.6 8.6,-89.6 Q4,-90.2 3,-93.4 Z', fill)
      + area('M-0.6,-101 L5,-101 L5,-95.6 L2.2,-93.6 L-0.6,-95.6 Z', real ? P.focus : fill, lw * .8);
  }
  if (who === 'nb') g += scarf();

  // ---- face: dash eyes, hook nose, a mouth that does the acting
  const big = face === 'shock', eh = big ? 3.2 : 2.4, E = who === 'avg' ? [1.8, 11.4] : [3.6, 11.4];
  if (who === 'avg') g += E.map(u => dot(u, -84, 4.7, fill, lw * .95)).join('') + line('M6.4,-84.8 L6.8,-84.8', lw * .95) + line('M-2.9,-84.8 L-13.8,-84', lw * .8);
  if (eyes) g += E.map(u => line(`M${u + .9},${-84 - eh} L${u + .5},${-84 + eh}`, lw * 1.25)).join('');
  if (who === 'nb') g += line('M12.2,-86.4 L15,-88', lw * .8);
  g += line(who === 'avg' ? 'M7,-81 Q10.8,-79 8.8,-76.8 Q7.2,-75.8 6,-77' : 'M7.4,-84.4 Q11.4,-80.4 9.4,-78.2 Q7.8,-77 6.4,-78.2', lw * .95);
  const brows = who === 'avg' || (who === 'guest' && (hair === 'curly' || hair === 'beard'));   // fringes and caps hide them
  if (big && brows) g += E.map(u => line(`M${u - 2.6},-91.4 Q${u + .6},-94.4 ${u + 3.8},-91.8`, lw * .9)).join('');
  if (face === 'think' && brows) g += line(`M${E[0] - 3},-91 L${E[0] + 3},-90`, lw * .9) + line(`M${E[1] - 2.6},-91.6 Q${E[1] + .6},-95 ${E[1] + 3.4},-92.4`, lw * .9);
  g += {
    calm: line('M2.6,-72.4 Q6.6,-70.6 10.4,-72.8'),
    smile: line('M-0.8,-74 Q5.4,-66.8 12.4,-73.6') + line('M-2,-73.2 Q-1.4,-75 0.2,-75', lw * .9) + line('M11.6,-75 Q13.4,-74.6 13.4,-72.8', lw * .9),
    shock: area('M3,-71.4 C3,-75.4 10.4,-75.6 10.4,-71.4 C10.4,-67 3,-67 3,-71.4 Z', ink),
    think: line('M3,-71 Q7,-73.4 11.4,-72'),
  }[face];
  if (who === 'guest' && hair === 'beard') g += area('M7,-75.6 C3,-78 -1,-73 -4.4,-76.4 C-3.6,-70.4 4,-70 7,-73 C10,-70 16.6,-70.8 17,-76.6 C13.6,-73.4 11,-78 7,-75.6 Z', cloth);

  // ---- over everything: the hand scratching the head («chin», the thinking pose), the clipboard with the fingers on its edges, the mug
  if (arms === 'chin') g += layer(hand(A[0], 'open')) + cuff(0);
  if (prop && who === 'avg' && arms === 'read') {
    g += clipboard(X(11), Y(-48), s * .92, dir * -7, ink, fill);
    for (const [u, k] of [[0.4, 1], [21.4, -1]]) g += layer([-43.6, -40.6, -37.6].map((v, i) => ({ str: `M${u - k * 2.6},${v} L${u + k * (3 - i * .5)},${v - .5}`, w: 2 })));
  }
  if (held >= 0) {
    const [u, v] = A[held][2], up = arms === 'up', cu = u + (up ? 1 : 4), cv = v + (up ? -9 : 4);
    g += mug(X(cu), Y(cv), s, up ? 14 * dir : 0, ink, fill) + layer([-3, 0, 3].map(k => ({ str: `M${cu - 7},${cv + k} L${cu - 2.6},${cv + k}`, w: 2 })));
  }
  return g;
}
export function clipboard(x, y, s = 1, rot = 0, ink = P.ink, fill = P.white) {
  return `<g transform="rotate(${rot} ${f(x)} ${f(y)})"><rect x="${f(x - 11 * s)}" y="${f(y - 14 * s)}" width="${f(22 * s)}" height="${f(28 * s)}" rx="${f(2 * s)}" fill="${fill}" stroke="${ink}" stroke-width="${f(1.8 * s)}"/>`
    + `<rect x="${f(x - 5 * s)}" y="${f(y - 17 * s)}" width="${f(10 * s)}" height="${f(6 * s)}" rx="${f(1.5 * s)}" fill="${fill}" stroke="${ink}" stroke-width="${f(1.6 * s)}"/>`
    + [0, 1, 2, 3].map(k => `<line x1="${f(x - 7 * s)}" y1="${f(y - 5 * s + k * 5 * s)}" x2="${f(x + (k === 3 ? 2 : 7) * s)}" y2="${f(y - 5 * s + k * 5 * s)}" stroke="${ink}" stroke-width="${f(1.1 * s)}"/>`).join('') + '</g>';
}
export function mug(x, y, s, rot, ink, fill) {
  const c = fill === P.white ? P.hero2 : fill;
  return `<g transform="rotate(${rot} ${f(x)} ${f(y)})"><path d="M${f(x + 5 * s)} ${f(y - 4 * s)} q${f(6 * s)} 0 ${f(6 * s)} ${f(5 * s)} q0 ${f(5 * s)} ${f(-6 * s)} ${f(5 * s)}" fill="none" stroke="${ink}" stroke-width="${f(1.6 * s)}"/>`
    + `<rect x="${f(x - 6 * s)}" y="${f(y - 7 * s)}" width="${f(12 * s)}" height="${f(15 * s)}" rx="${f(2 * s)}" fill="${c}" stroke="${ink}" stroke-width="${f(1.7 * s)}"/></g>`;
}
// the brand mark: two outlined arches and the magenta door (the answer lives on the site)
export const doors = (x, y, s = .26) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M3 84V31A14 14 0 0 1 31 31V84" fill="none" stroke="${P.ink}" stroke-width="8"/><path d="M43 84V31A14 14 0 0 1 71 31V84" fill="none" stroke="${P.ink}" stroke-width="8"/><path d="M83 84V31A14 14 0 0 1 111 31V84Z" fill="${P.answer}" stroke="${P.answer}" stroke-width="8" stroke-linejoin="round"/><path d="M0 87H114" stroke="${P.ink}" stroke-width="8"/></g>`;


// ---- paint an SVG fragment from this kit onto a 2D canvas (the elements and attributes the kit uses, nothing more)
const ATTR = /([\w-]+)="([^"]*)"/g;
function transform(ctx, tr) {
  for (const [, fn, args] of tr.matchAll(/(\w+)\(([^)]*)\)/g)) {
    const n = args.split(/[\s,]+/).filter(Boolean).map(Number);
    if (fn === 'translate') ctx.translate(n[0], n[1] || 0);
    else if (fn === 'scale') ctx.scale(n[0], n.length > 1 ? n[1] : n[0]);
    else if (fn === 'rotate') { if (n.length > 1) ctx.translate(n[1], n[2]); ctx.rotate(n[0] * Math.PI / 180); if (n.length > 1) ctx.translate(-n[1], -n[2]); }
  }
}
export function drawSvg(ctx, svg) {
  ctx.save();
  for (const [, close, tag, attrs] of svg.matchAll(/<(\/?)(\w+)([^>]*?)\/?>/g)) {
    if (tag === 'g') { if (close) ctx.restore(); else { ctx.save(); const tr = /transform="([^"]*)"/.exec(attrs); if (tr) transform(ctx, tr[1]); } continue; }
    if (close || tag === 'text' || tag === 'svg') continue;
    const A = Object.fromEntries([...attrs.matchAll(ATTR)].map(m => [m[1], m[2]]));
    const N = k => +A[k] || 0;
    const p = new Path2D();
    if (tag === 'polyline') { A.points.trim().split(/\s+/).forEach((q, i) => { const [x, y] = q.split(',').map(Number); i ? p.lineTo(x, y) : p.moveTo(x, y); }); }
    else if (tag === 'path') p.addPath(new Path2D(A.d));
    else if (tag === 'circle') p.arc(N('cx'), N('cy'), N('r'), 0, Math.PI * 2);
    else if (tag === 'ellipse') p.ellipse(N('cx'), N('cy'), N('rx'), N('ry'), 0, 0, Math.PI * 2);
    else if (tag === 'rect') { const r = N('rx'); if (r) p.roundRect(N('x'), N('y'), N('width'), N('height'), r); else p.rect(N('x'), N('y'), N('width'), N('height')); }
    else if (tag === 'line') { p.moveTo(N('x1'), N('y1')); p.lineTo(N('x2'), N('y2')); }
    else continue;
    ctx.save();
    if (A.transform) transform(ctx, A.transform);
    const op = A.opacity ? +A.opacity : 1;
    const fill = A.fill === undefined ? (tag === 'line' || tag === 'polyline' ? 'none' : '#000') : A.fill;
    if (fill !== 'none') { ctx.globalAlpha *= op * (A['fill-opacity'] ? +A['fill-opacity'] : 1); ctx.fillStyle = fill; ctx.fill(p); ctx.globalAlpha /= op * (A['fill-opacity'] ? +A['fill-opacity'] : 1); }
    if (A.stroke && A.stroke !== 'none') {
      ctx.globalAlpha *= op * (A['stroke-opacity'] ? +A['stroke-opacity'] : 1);
      ctx.strokeStyle = A.stroke; ctx.lineWidth = +(A['stroke-width'] || 1);
      ctx.lineCap = A['stroke-linecap'] || 'butt'; ctx.lineJoin = A['stroke-linejoin'] || 'miter';
      ctx.setLineDash(A['stroke-dasharray'] ? A['stroke-dasharray'].split(/[\s,]+/).map(Number) : []);
      ctx.stroke(p);
    }
    ctx.restore();
  }
  ctx.restore();
}
