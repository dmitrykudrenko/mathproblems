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
//      'guest' (anyone else in a sketch: no colour, no prop; hair: curly | beard | cap | flat, so a few read apart)
export function hero(o) {
  const { x, y, s = 1, dir = 1, who = 'avg', face = 'calm', arms = 'down', ink = P.ink, fill = P.white, shade = P.shade, prop = true, step = 0, roll = 0, hair = 'curly' } = o;
  const X = v => x + dir * v * s, Y = v => y + v * s, w = 6.4 * s;
  let g = '';
  // legs and oval shoes
  for (const k of [-1, 1]) {
    const st = k * step * 5;   // walking: one foot forward, the other back
    const leg = [[X(k * 6), Y(-26)], [X(k * 7 + st / 2), Y(-12)], [X(k * 7.5 + st), Y(-3)]];
    if (who === 'avg') {   // trousers, wider than the shin; roll (0…1) turns the hems up to the knee
      const at = u => [X(k * (6 + 1.5 * u) + st * u), Y(-26 + 23 * u)];   // point on the leg, u = 0 hip … 1 ankle
      const hem = 1 - .55 * roll;
      if (roll > 0) g += tube([at(hem), at(1)], w * .72, ink, fill);
      g += tube([at(0), at(.5), at(hem)], w * 1.25, ink, fill === P.white ? shade : fill);   // trousers in the shade tone, shins white
      if (roll > 0) {   // the rolled cuff: a band across the leg
        const [cx, cy] = at(hem);
        g += `<rect x="${f(cx - w * .78)}" y="${f(cy - 2.6 * s)}" width="${f(w * 1.7)}" height="${f(5.2 * s)}" rx="${f(1.2 * s)}" fill="${fill === P.white ? shade : fill}" stroke="${ink}" stroke-width="${f(1.4 * s)}"/>`;
      }
    } else g += tube(leg, w, ink, fill);
    g += `<ellipse cx="${f(X(k * 7.5 + st + 4))}" cy="${f(Y(-2.5))}" rx="${f(8.5 * s)}" ry="${f(4.6 * s)}" fill="${fill}" stroke="${ink}" stroke-width="${f(1.9 * s)}"/>`;
  }
  // arm poses relative to the shoulder (back arm first, then torso, then front arm)
  const A = {
    down: [[[-15, -60], [-18, -45], [-17, -32]], [[15, -60], [18, -45], [17, -32]]],
    read: [[[-15, -60], [-10, -46], [6, -50]], [[15, -60], [22, -48], [14, -52]]],
    point: [[[-15, -60], [-18, -45], [-17, -32]], [[15, -60], [30, -66], [42, -76]]],
    up: [[[-15, -60], [-26, -74], [-28, -90]], [[15, -60], [26, -74], [28, -90]]],
    chin: [[[-15, -60], [-18, -45], [-17, -32]], [[15, -60], [20, -48], [8, -72]]],
  }[arms];
  const arm = a => tube(a.map(([u, v]) => [X(u), Y(v)]), w, ink, fill)
    + `<circle cx="${f(X(a[2][0]))}" cy="${f(Y(a[2][1]))}" r="${f(4.8 * s)}" fill="${fill}" stroke="${ink}" stroke-width="${f(1.9 * s)}"/>`;
  g += arm(A[0]);
  // torso: a soft trapezoid, flat shadow strip on the right
  const T = [[-16, -62], [16, -62], [13, -26], [-13, -26]];
  g += `<path d="M${T.map(([u, v]) => `${f(X(u))} ${f(Y(v))}`).join(' L')} Z" fill="${fill}" stroke="${ink}" stroke-width="${f(2 * s)}" stroke-linejoin="round"/>`;
  const sx = dir > 0 ? [[9, -61], [15.5, -61], [12.5, -27], [7, -27]] : [[-9, -61], [-15.5, -61], [-12.5, -27], [-7, -27]];
  g += `<path d="M${sx.map(([u, v]) => `${f(x + u * s)} ${f(Y(v))}`).join(' L')} Z" fill="${shade}"/>`;
  if (who === 'avg') { // tie, outline only: Mr Average has no colour of his own
    g += `<path d="M${f(X(0))} ${f(Y(-61))} l${f(-3 * s)} ${f(3 * s)} l${f(2 * s)} ${f(20 * s)} l${f(1 * s)} ${f(3 * s)} l${f(1 * s)} ${f(-3 * s)} l${f(2 * s)} ${f(-20 * s)} Z" fill="${fill}" stroke="${ink}" stroke-width="${f(1.4 * s)}" stroke-linejoin="round"/>`;
  } else if (who === 'guest') { // a plain collar
    g += `<path d="M${f(X(-7))} ${f(Y(-62))} L${f(X(0))} ${f(Y(-55))} L${f(X(7))} ${f(Y(-62))}" fill="none" stroke="${ink}" stroke-width="${f(1.4 * s)}" stroke-linejoin="round"/>`;
  } else { // scarf, her only colour
    const sc = fill === P.white ? P.hero2 : fill;
    g += `<path d="M${f(X(-14))} ${f(Y(-63))} Q${f(X(0))} ${f(Y(-55))} ${f(X(14))} ${f(Y(-63))} L${f(X(12))} ${f(Y(-58))} Q${f(X(0))} ${f(Y(-50))} ${f(X(-12))} ${f(Y(-58))} Z" fill="${sc}" stroke="${ink}" stroke-width="${f(1.5 * s)}" stroke-linejoin="round"/>`
      + `<path d="M${f(X(8))} ${f(Y(-58))} l${f(dir * 3 * s)} ${f(14 * s)} l${f(dir * 5 * s)} ${f(-1 * s)} l${f(dir * -2 * s)} ${f(-14 * s)} Z" fill="${sc}" stroke="${ink}" stroke-width="${f(1.5 * s)}" stroke-linejoin="round"/>`;
  }
  g += arm(A[1]);
  // head: shade disc, white disc shifted left, outline; ear on the far side
  const hx = X(0), hy = Y(-80), r = 18 * s;
  g += `<circle cx="${f(X(-15))}" cy="${f(Y(-79))}" r="${f(4.4 * s)}" fill="${fill}" stroke="${ink}" stroke-width="${f(1.7 * s)}"/>`;
  g += `<circle cx="${f(hx)}" cy="${f(hy)}" r="${f(r)}" fill="${shade}"/><circle cx="${f(hx - (dir > 0 ? 3 : -3) * s)}" cy="${f(hy - 1 * s)}" r="${f(r - 2.8 * s)}" fill="${fill}"/>`;
  g += `<circle cx="${f(hx)}" cy="${f(hy)}" r="${f(r)}" fill="none" stroke="${ink}" stroke-width="${f(2.1 * s)}"/>`;
  if (who === 'avg') { // comb-over: three thin lines across the top
    for (const k of [0, 1, 2]) g += `<path d="M${f(X(-11 + k * 2))} ${f(Y(-91 - k * 2.4))} Q${f(X(0))} ${f(Y(-99 - k * 1.2))} ${f(X(12 - k))} ${f(Y(-91 - k * 2.6))}" fill="none" stroke="${ink}" stroke-width="${f(1.2 * s)}" stroke-linecap="round"/>`;
  } else if (who === 'guest') {
    if (hair === 'curly') for (const [u, v] of [[-13, -90], [-6, -96], [2, -98], [10, -95], [15, -88]]) g += `<circle cx="${f(X(u))}" cy="${f(Y(v))}" r="${f(5.2 * s)}" fill="${ink}"/>`;
    if (hair === 'flat') g += `<path d="M${f(X(-18))} ${f(Y(-82))} Q${f(X(-17))} ${f(Y(-99))} ${f(X(0))} ${f(Y(-99))} Q${f(X(17))} ${f(Y(-99))} ${f(X(18))} ${f(Y(-86))} L${f(X(-18))} ${f(Y(-82))} Z" fill="${ink}"/>`;
    if (hair === 'cap') g += `<path d="M${f(X(-17))} ${f(Y(-86))} Q${f(X(-15))} ${f(Y(-101))} ${f(X(1))} ${f(Y(-101))} Q${f(X(16))} ${f(Y(-101))} ${f(X(17))} ${f(Y(-88))} Z" fill="${fill}" stroke="${ink}" stroke-width="${f(1.8 * s)}" stroke-linejoin="round"/>`
      + `<path d="M${f(X(4))} ${f(Y(-88))} L${f(X(27))} ${f(Y(-88))} Q${f(X(27))} ${f(Y(-85))} ${f(X(16))} ${f(Y(-85))} L${f(X(4))} ${f(Y(-85))} Z" fill="${ink}"/>`
      + `<rect x="${f(X(-4) - 3 * s)}" y="${f(Y(-97))}" width="${f(6 * s)}" height="${f(5 * s)}" rx="${f(1 * s)}" fill="${P.focus}" stroke="${ink}" stroke-width="${f(1 * s)}"/>`;
    if (hair === 'beard') g += `<path d="M${f(X(-14))} ${f(Y(-90))} Q${f(X(0))} ${f(Y(-102))} ${f(X(14))} ${f(Y(-92))}" fill="none" stroke="${ink}" stroke-width="${f(3 * s)}" stroke-linecap="round"/>`
      + `<path d="M${f(X(-2))} ${f(Y(-74))} Q${f(X(8))} ${f(Y(-56))} ${f(X(17))} ${f(Y(-74))} Q${f(X(8))} ${f(Y(-66))} ${f(X(-2))} ${f(Y(-74))} Z" fill="${ink}"/>`;
  } else { // hair cap and a bun
    g += `<path d="M${f(X(-18))} ${f(Y(-80))} Q${f(X(-16))} ${f(Y(-100))} ${f(X(2))} ${f(Y(-99))} Q${f(X(17))} ${f(Y(-97))} ${f(X(17))} ${f(Y(-84))} Q${f(X(4))} ${f(Y(-92))} ${f(X(-18))} ${f(Y(-80))} Z" fill="${ink}"/>`
      + `<circle cx="${f(X(-9))}" cy="${f(Y(-102))}" r="${f(6 * s)}" fill="${ink}"/>`;
  }
  // eyes (glasses for Mr Average) and mouth
  const ex = [X(4), X(12)], ey = Y(-81);
  if (who === 'avg') for (const e of ex) g += `<circle cx="${f(e)}" cy="${f(ey)}" r="${f(4.6 * s)}" fill="${fill}" stroke="${ink}" stroke-width="${f(1.5 * s)}"/>`;
  if (who === 'avg') g += `<line x1="${f(ex[0] + dir * 4.6 * s)}" y1="${f(ey)}" x2="${f(ex[1] - dir * 4.6 * s)}" y2="${f(ey)}" stroke="${ink}" stroke-width="${f(1.3 * s)}"/>`;
  const big = face === 'shock';
  for (const e of ex) g += `<ellipse cx="${f(e + dir * .6 * s)}" cy="${f(ey + .3 * s)}" rx="${f((big ? 2 : 1.6) * s)}" ry="${f((big ? 2.8 : 2.2) * s)}" fill="${ink}"/>`;
  const mx = X(8), my = Y(-70);
  g += {
    calm: `<path d="M${f(mx - 4 * s)} ${f(my)} Q${f(mx)} ${f(my + 2 * s)} ${f(mx + 4 * s)} ${f(my - .5 * s)}" fill="none" stroke="${ink}" stroke-width="${f(1.6 * s)}" stroke-linecap="round"/>`,
    smile: `<path d="M${f(mx - 5 * s)} ${f(my - 1 * s)} Q${f(mx)} ${f(my + 5 * s)} ${f(mx + 5 * s)} ${f(my - 1.5 * s)}" fill="none" stroke="${ink}" stroke-width="${f(1.8 * s)}" stroke-linecap="round"/>`,
    shock: `<ellipse cx="${f(mx)}" cy="${f(my + 1 * s)}" rx="${f(3.2 * s)}" ry="${f(4.4 * s)}" fill="${ink}"/>`,
    think: `<path d="M${f(mx - 4 * s)} ${f(my + 1 * s)} L${f(mx + 4 * s)} ${f(my - 1 * s)}" stroke="${ink}" stroke-width="${f(1.7 * s)}" stroke-linecap="round"/>`,
  }[face];
  if (big) for (const e of ex) g += `<path d="M${f(e - 3 * s)} ${f(ey - 7 * s)} q${f(3 * s)} ${f(-3 * s)} ${f(6 * s)} 0" fill="none" stroke="${ink}" stroke-width="${f(1.3 * s)}" stroke-linecap="round"/>`;
  // props
  if (prop && who === 'avg' && arms === 'read') g += clipboard(X(13), Y(-58), s * .9, dir * -8, ink);
  if (prop && who === 'nb') {
    const [hx2, hy2] = arms === 'up' ? [X(28), Y(-90)] : [X(17), Y(-32)];
    g += mug(hx2 + dir * 2 * s, hy2 + 3 * s, s, arms === 'up' ? 25 : 0, ink, fill);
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
