// Pictures for the «Funny, but true» shorts (format 'joke', video/jokes.md): the sketch drawn as a cartoon until it is
// filmed (then the beat takes show.clip instead), and the signature pictures of the true story and the puzzle.
// Same signature as visuals.mjs: (ctx, v, t0, t, a, dur, C, top), area top…~1480 px. Never the page's answer.
import { W, F, clamp, prog, easeOut, easeInOut, rng, text, rrect } from './lib.mjs';
import { Path2D } from '@napi-rs/canvas';
import { P as CT, hero, clipboard, marker, arcs, drawSvg } from './style/cartoon.mjs';

const lerp = (p, q, k) => p + (q - p) * k;

// ---- the pond, in the cartoon style of video/style/STYLE.md: heroes and props from style/cartoon.mjs, drawn in
// its 270×480 units (1 unit = 4 px). Two views. The panorama (phases sign, wade): the river from the bank at eye
// level, a flat surface, so nothing tells how deep it is; Mr Average reads the sign and wades in, ankle-deep on
// the shelf, then one step and only the clipboard comes back. The section (phase section): the camera turns (the
// panorama folds like a card) and the cut through the river opens the picture. Depth honest to the sign: 10 cm at
// the shelf, 2 m in the channel, 0.5 m on average across the water (a Gaussian channel, its width set by that mean).
const PW = 240, PH = 210, PX0 = 60;                            // panel in units; left edge in px
const SHELF = .1, DEEP = 2, MEAN = .5;
const SX0 = 10, SX1 = 230, SURF = 66, PXM = 62, CH = 142;       // section: water edges, surface, units per metre, channel
const SIG = (MEAN - SHELF) * (SX1 - SX0) / ((DEEP - SHELF) * Math.sqrt(2 * Math.PI));
const depthM = x => x <= SX0 || x >= SX1 ? 0 : SHELF + (DEEP - SHELF) * Math.exp(-(((x - CH) / SIG) ** 2) / 2);
{ let m = 0; for (let x = SX0; x <= SX1; x += .01) m += depthM(x) * .01; m /= SX1 - SX0;
  if (Math.abs(m - MEAN) > .005) throw new Error(`pond: mean depth ${m}`); }
const PAN = { hor: 58, far: 66, near: 146, feet: 186 };         // panorama rows, units from the panel top

export const unit = (ctx, size, w = 700, fam = F.body) => `${w} ${size}px ${fam}`;
let TINT = CT.tint;   // the canvas colour of the panel being drawn: the short's own tint
export function grid(ctx, w = PW, h = PH) {   // the millimetre paper of the canvas
  ctx.fillStyle = TINT; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = CT.ink; ctx.lineWidth = .5;
  for (let v = 6; v < Math.max(w, h); v += 6) {
    ctx.globalAlpha = v % 30 ? .05 : .1;
    ctx.beginPath(); ctx.moveTo(v, 0); ctx.lineTo(v, h); ctx.moveTo(0, v); ctx.lineTo(w, v); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
function signBoard(ctx, v, x, y, state) {   // board centre x, post foot y; state: focus | plain | gone
  const ink = state === 'gone' ? CT.gone : CT.ink, bx = x - 37, by = y - 92;
  ctx.lineWidth = 1.6; ctx.strokeStyle = ink; ctx.fillStyle = state === 'gone' ? TINT : CT.white;
  ctx.fillRect(x - 2.5, by + 40, 5, y - by - 40); ctx.strokeRect(x - 2.5, by + 40, 5, y - by - 40);
  if (state === 'focus') drawSvg(ctx, marker(bx - 6, by - 4, 86, 52));
  ctx.fillStyle = state === 'gone' ? TINT : CT.white; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(bx, by, 74, 44, 3); ctx.fill(); ctx.stroke();
  if (state !== 'gone') { ctx.fillStyle = CT.shade; ctx.fillRect(bx + 62, by + 2, 10, 40); }
  text(ctx, v.sign[0], x, by + 15, { font: unit(ctx, 8.5, 600), align: 'center', color: ink, maxW: 66, lh: 10 });
  text(ctx, v.sign[1], x, by + 39, { font: unit(ctx, 11, 800, F.display), align: 'center', color: ink });
}
const rings = (ctx, x, y, k, s = 1) => {   // widening rings on the water where something went in
  ctx.strokeStyle = CT.ink; ctx.lineWidth = 1.2;
  for (const q of [0, .5]) {
    const r = ((k * .7 + q) % 1);
    ctx.globalAlpha = .6 * (1 - r);
    ctx.beginPath(); ctx.ellipse(x, y + 1, (10 + r * 34) * s, (2 + r * 6) * s, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
};
function wavyLine(ctx, x0, x1, y, amp, ph = 0) {
  ctx.beginPath(); ctx.moveTo(x0, y);
  for (let x = x0; x < x1; x += 12) ctx.quadraticCurveTo(x + 6, y + (((x / 12) | 0) % 2 ? amp : -amp) + ph, x + 12, y);
}

function panorama(ctx, v, k, after) {
  const { hor, far, near, feet } = PAN;
  grid(ctx);
  // far bank: a line of tree crowns in outline, and the meadow strip under them
  ctx.lineWidth = 1.4; ctx.strokeStyle = CT.ink;
  const R = rng(7);
  for (let x = 4; x < PW + 10; x += 16 + R() * 14) {
    const r = 6 + R() * 6;
    ctx.fillStyle = CT.white; ctx.beginPath(); ctx.arc(x, hor - r + 2, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = '#E8C9AE'; ctx.fillRect(0, hor, PW, far - hor);
  ctx.beginPath(); ctx.moveTo(0, hor); ctx.lineTo(PW, hor); ctx.stroke();
  // the river: one flat colour, wavy ink lines, short strokes closer together far away. No bottom, no depth.
  ctx.fillStyle = CT.back; ctx.fillRect(0, far, PW, near - far);
  ctx.lineWidth = 1.6; wavyLine(ctx, 0, PW, far, 1.4, Math.sin(k * 2)); ctx.stroke();
  ctx.lineWidth = 1.2; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const q = (i + 1) / 7, y = far + (near - far) * q * q, len = 6 + 12 * q, sh = Math.sin(k * 1.2 + i) * 6;
    ctx.globalAlpha = .3;
    for (let x = 16 + (i % 2) * 40; x < PW - 10; x += 80) { ctx.beginPath(); ctx.moveTo(x + sh, y); ctx.lineTo(x + sh + len, y); ctx.stroke(); }
  }
  ctx.globalAlpha = 1;
  // near bank, outlined, with a few grass ticks
  ctx.fillStyle = '#E8C9AE'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, near + 2); ctx.quadraticCurveTo(PW / 2, near - 6, PW, near + 4); ctx.lineTo(PW, PH); ctx.lineTo(0, PH); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, near + 2); ctx.quadraticCurveTo(PW / 2, near - 6, PW, near + 4); ctx.stroke();
  ctx.lineWidth = 1.2; ctx.globalAlpha = .5;
  [[20, 196], [74, 204], [150, 200], [196, 168], [120, 172]].forEach(([x, y]) => { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 4, y - 2, x + 8, y); ctx.stroke(); });
  ctx.globalAlpha = 1;

  // wade: 1.2 s rolling up the trousers; 1.8 s walking out over the shelf (water at the ankles); then one step and he is gone
  const go = after ? 1 : v.phase === 'wade' ? (k < 1.2 ? 0 : easeInOut(clamp((k - 1.2) / 1.8))) : 0;
  const drop = after ? 1 : v.phase === 'wade' ? clamp((k - 3) / .45) ** 2 : 0;
  const gone = drop >= 1;
  signBoard(ctx, v, 44, feet + 4, gone ? 'gone' : v.phase === 'sign' ? 'focus' : 'plain');
  const nbFace = gone ? 'shock' : 'calm';
  drawSvg(ctx, hero({ x: 212, y: feet + 6, s: .9, who: 'nb', face: nbFace, arms: gone ? 'up' : 'down', dir: -1 }));

  const x = lerp(110, 150, go), y = lerp(feet + 2, 108, go), s = lerp(1, .55, go);
  if (v.phase === 'sign') {
    const reading = k < 1.4;
    drawSvg(ctx, hero({ x, y, s, who: 'avg', face: reading ? 'calm' : 'smile', arms: reading ? 'read' : 'down', dir: reading ? -1 : 1 }));
    return;
  }
  if (!gone) {
    const inWater = y < near - 2;
    const sub = inWater ? (6 + drop * 120) * s : 0;     // how much of him is under the surface, units
    const stepK = k > 1.2 && k < 3 ? Math.sin(k * 8) : 0, bob = inWater ? Math.abs(stepK) * -1.2 : 0;
    ctx.save();
    if (inWater) { ctx.beginPath(); ctx.rect(0, 0, PW, y - sub); ctx.clip(); }
    drawSvg(ctx, hero({ x, y: y + bob, s, who: 'avg', face: drop > .05 ? 'shock' : 'smile', arms: drop > .05 ? 'up' : k < 1.2 ? 'down' : 'read', step: stepK * .9, dir: 1, roll: easeInOut(clamp((k - .1) / 1.1)) }));
    ctx.restore();
    if (inWater) {   // the waterline on him
      ctx.strokeStyle = CT.ink; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(x, y - sub, 16 * s, 2.6 * s, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
  if (drop > 0) {   // splash drops, then the clipboard floats in rings, red pen arcs over it: the break
    const sp = clamp((k - 3.3) / .6);
    if (!after && sp > 0 && sp < 1) {
      ctx.fillStyle = CT.white; ctx.strokeStyle = CT.ink; ctx.lineWidth = 1.1;
      for (let i = 0; i < 6; i++) {
        const ang = Math.PI * (.12 + .76 * i / 5);
        ctx.beginPath(); ctx.arc(x + Math.cos(ang) * 22 * sp, y - Math.sin(ang) * 30 * sp + 30 * sp * sp, 2.2 * (1 - sp * .5), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    }
    if (gone) {
      rings(ctx, x + 4, y, k, .8);
      drawSvg(ctx, clipboard(x + 4, y - 2 + Math.sin(k * 3) * .8, .6, 72));
      const ar = after ? 1 : easeOut(prog(k, 3.6, .4));
      if (ar > 0) { ctx.globalAlpha = ar; drawSvg(ctx, arcs(x + 4, y - 14)); ctx.globalAlpha = 1; }
    }
  }
}

function section(ctx, v, k, la) {
  grid(ctx);
  const bot = SURF + DEEP * PXM;
  // ground and water, cut through
  ctx.fillStyle = '#E8C9AE'; ctx.fillRect(0, SURF, PW, PH - SURF);
  const bed = new Path2D(); bed.moveTo(SX0, SURF);
  for (let x = SX0; x <= SX1; x += 1) bed.lineTo(x, SURF + depthM(x) * PXM);
  bed.lineTo(SX1, SURF);
  ctx.fillStyle = CT.back; ctx.fill(bed);
  // the banks above the surface on both sides, the sign on the left, the neighbour on the right
  ctx.strokeStyle = CT.ink; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, SURF); ctx.lineTo(PW, SURF); ctx.stroke();
  ctx.save(); ctx.translate(36, SURF); ctx.scale(.55, .55); signBoard(ctx, v, 0, 0, 'gone'); ctx.restore();
  drawSvg(ctx, hero({ x: 214, y: SURF, s: .5, who: 'nb', face: 'shock', arms: 'up', dir: -1 }));
  // Mr Average at the bottom of the channel, his clipboard on the surface above him
  drawSvg(ctx, hero({ x: CH, y: bot - .5, s: .5, who: 'avg', face: 'shock', arms: 'up', dir: -1, roll: 1 }));
  ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke(bed);
  rings(ctx, CH + 4, SURF, k, .7);
  drawSvg(ctx, clipboard(CH + 4, SURF - 3, .6, 72));
  if (la <= 0) return;
  ctx.globalAlpha = la;
  const ya = SURF + MEAN * PXM;
  drawSvg(ctx, marker(SX0, ya - 5, SX1 - SX0, 9));
  ctx.strokeStyle = CT.ink; ctx.lineWidth = 1.4; ctx.setLineDash([5, 4]);
  ctx.beginPath(); ctx.moveTo(SX0, ya); ctx.lineTo(SX1, ya); ctx.stroke(); ctx.setLineDash([]);
  text(ctx, v.labels.mean, SX0 + 4, ya + 16, { font: unit(ctx, 10, 800, F.display), color: CT.ink });
  text(ctx, v.labels.shelf, 52, SURF + 14, { font: unit(ctx, 9, 600), align: 'center', color: '#586079' });
  const ax = CH + 30;
  ctx.strokeStyle = CT.brk; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(ax, SURF + 4); ctx.lineTo(ax, bot - 3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax - 5, bot - 9); ctx.lineTo(ax, bot - 2); ctx.lineTo(ax + 5, bot - 9); ctx.stroke();
  text(ctx, v.labels.deep, ax + 5, SURF + 86, { font: unit(ctx, 11, 800, F.display), color: CT.brk });
  ctx.globalAlpha = 1;
}

function pond(ctx, v, t0, t, a, dur, C, top) {
  const k = t - t0, S = 4;
  TINT = C.tint || CT.tint;
  ctx.save(); ctx.globalAlpha = a;
  ctx.translate(PX0, top); ctx.scale(S, S);
  const frame = () => { ctx.beginPath(); ctx.roundRect(0, 0, PW, PH, 8); };
  ctx.save(); frame(); ctx.clip();
  if (v.phase !== 'section') panorama(ctx, v, k, false);
  else {
    // the turn: the panorama folds to a line, the section unfolds from it
    const p = easeInOut(prog(t, t0 + .15, .9)), cx = PW / 2;
    ctx.fillStyle = TINT; ctx.fillRect(0, 0, PW, PH);
    ctx.save(); ctx.translate(cx, 0);
    if (p < .5) { ctx.scale(Math.max(1 - 2 * p, .001), 1); ctx.translate(-cx, 0); panorama(ctx, v, k + 6, true); }
    else { ctx.scale(Math.max(2 * p - 1, .001), 1); ctx.translate(-cx, 0); section(ctx, v, k, easeOut(prog(t, t0 + 1.2, .6))); }
    ctx.restore();
  }
  ctx.restore();
  ctx.strokeStyle = CT.ink; ctx.lineWidth = 2; frame(); ctx.stroke();
  ctx.restore();
}

// ---- pilots, in two scenes. Without filter: the pilots queue up to the height board, each a different height, and Mr
// Average writes them down. With filter: ten measurements go by and at each one more pilots stop being «average on
// all so far» and go grey. Schematic: the survey did not publish the count left after each step, so no counts
// until the final zero.
const HEIGHTS = [.84, .7, .78, .66, .81, .73, .86, .69];
function pilots(ctx, v, t0, t, a, dur, C, top) {
  const k = t - t0;
  if (!v.filter) return panel(ctx, C, top, a, () => {
    const FL = 190, BX = 92, GAP = 46, T = 1.3;                 // floor, board, distance in the queue, seconds per pilot
    const n = Math.floor(k / T), u = k / T - n, move = easeInOut(clamp((u - .6) / .4)), q = n + move;
    floor(ctx, FL);
    box(ctx, BX - 11, 78, 22, FL - 78, 2); ctx.fillStyle = CT.shade; ctx.fillRect(BX + 5, 79.5, 4.5, FL - 81);
    ink(ctx, 1); for (let y = 84, i = 0; y < FL - 4; y += 6, i++) { ctx.beginPath(); ctx.moveTo(BX - 10, y); ctx.lineTo(BX - (i % 5 ? 6 : 1), y); ctx.stroke(); }
    for (let i = Math.max(0, n - 2); i < n + 6; i++) {
      const s = HEIGHTS[i % HEIGHTS.length], x = BX + (i - q) * GAP, walking = move > 0 && move < 1;
      drawSvg(ctx, hero({ x, y: FL, s, who: 'guest', hair: 'pilot', face: i === n && !walking ? 'smile' : 'calm', dir: -1, step: walking ? Math.sin(u * T * 13 + i) : 0 }));
      if (i === n && u < .6) {                                  // the slider comes down on the head
        const p = easeOut(prog(u, .08, .2)), y = lerp(82, FL - 105.5 * s, p);
        drawSvg(ctx, marker(BX - 25, y - 3.5, 50, 6)); ink(ctx, 2); ctx.beginPath(); ctx.moveTo(BX - 24, y); ctx.lineTo(BX + 24, y); ctx.stroke();
      }
    }
    drawSvg(ctx, hero({ x: 34, y: FL + 10, s: .98, who: 'avg', arms: 'read', face: u < .6 ? 'smile' : 'calm', dir: 1 }));
    const p = easeOut(prog(k, .8, .5));
    ctx.save(); ctx.globalAlpha *= p; ctx.font = unit(ctx, 18, 800, F.display);
    const cw = ctx.measureText(v.count).width; drawSvg(ctx, marker(PW / 2 - cw / 2 - 5, 19, cw + 10, 21)); ctx.restore();
    text(ctx, v.count, PW / 2, 36, { font: unit(ctx, 18, 800, F.display), align: 'center', color: CT.ink, alpha: p });
    text(ctx, v.note, PW / 2, 54, { font: unit(ctx, 8.5, 600), align: 'center', color: '#586079', alpha: p });
  });
  const COLS = 7, ROWS = 5, N = COLS * ROWS, R = rng(1950), keep = Array.from({ length: N }, () => R());
  const j = Math.floor(clamp((k - .3) / (dur * .075), 0, 10)), alive = i => j < 10 && keep[i] > 1 - .7 ** j;
  const z = easeOut(prog(k, .3 + dur * .78, .4));
  panel(ctx, C, top, a, () => {
    floor(ctx, 190);
    for (let i = 0; i < N; i++) {
      const p = easeOut(prog(k, i * .012, .25)), on = alive(i); if (p <= 0) continue;
      head(ctx, 21 + (i % COLS) * 22, 26 + Math.floor(i / COLS) * 23, .5 * p, { who: 'guest', hair: 'pilot', face: 'calm', ...(on ? {} : { ink: CT.gone, fill: TINT }) });
    }
    for (let i = 0; i < 10; i++) {                              // ten measurements, ticked one by one
      const x = 17 + i * 14.4, on = i < j;
      if (i === j - 1 && z <= 0) drawSvg(ctx, marker(x - 7, 139, 14, 16));
      text(ctx, String(i + 1), x, 151, { font: unit(ctx, 9, 800, F.display), align: 'center', color: on ? CT.ink : CT.gone });
    }
    text(ctx, v.ticks, 82, 170, { font: unit(ctx, 9, 600), align: 'center', color: '#586079' });
    drawSvg(ctx, hero({ x: 202, y: 200, s: 1, who: 'avg', arms: z > 0 ? 'up' : j > 5 ? 'chin' : 'read', face: z > 0 ? 'shock' : j > 5 ? 'think' : 'smile', dir: -1 }));
    if (z > 0) {
      ctx.save(); ctx.globalAlpha *= z; box(ctx, 26, 30, 122, 88, 5);
      text(ctx, '0', 87, 82, { font: unit(ctx, 44, 800, F.display), align: 'center', color: CT.ink });
      text(ctx, v.zero, 87, 97, { font: unit(ctx, 8.5, 700), align: 'center', color: CT.ink, maxW: 108, lh: 10.5 });
      ctx.strokeStyle = CT.brk; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(66, 87); ctx.quadraticCurveTo(87, 90, 66 + 42 * z, 86); ctx.stroke();
      drawSvg(ctx, arcs(202, 88)); ctx.restore();
    }
  });
}
// a hero's head alone, centre (x, y): the same drawing, cut at the neck
export function head(ctx, x, y, s, o) {
  ctx.save(); ctx.beginPath(); ctx.rect(x - 34 * s, y - 32 * s, 68 * s, 48.8 * s); ctx.clip();
  drawSvg(ctx, hero({ x, y: y + 82 * s, s, ...o })); ctx.restore();
}

// ---- teams: five teams on five tracks, each finishing somewhere in 6–14 weeks (10 on average); they shuffle to show
// the spread. Hint mode flags the launch: it waits for the one furthest right. Never computes the chance.
const CREW = [{ who: 'guest', hair: 'curly' }, { who: 'guest', hair: 'beard' }, { who: 'nb' }, { who: 'guest', hair: 'flat' }, { who: 'guest', hair: 'cap' }];
function teams(ctx, v, t0, t, a, dur, C, top) {
  const k = t - t0, x0 = 66, x1 = 224, wk = w => x0 + (w - 6) / 8 * (x1 - x0), y0 = 42, rowH = 27;
  const T = v.hint ? 1.5 : 1.1, n = Math.floor(k / T), u = easeInOut(clamp((k / T - n) / .4));
  const fin = (i, m) => { const R = rng(97 + i * 131 + m * 7); return 6 + 8 * R(); };
  const at = CREW.map((_, i) => n ? lerp(fin(i, n - 1), fin(i, n), u) : lerp(6, fin(i, 0), u));
  const late = at.indexOf(Math.max(...at));
  panel(ctx, C, top, a, () => {
    drawSvg(ctx, marker(wk(10) - 38, 10, 76, 13));
    text(ctx, v.avg, wk(10), 20, { font: unit(ctx, 9, 700), align: 'center', color: CT.ink });
    at.forEach((w, i) => {
      const y = y0 + i * rowH, p = easeOut(prog(k, i * .1, .35)); if (p <= 0) return;
      text(ctx, `${v.team} ${i + 1}`, 9, y + 3, { font: unit(ctx, 8.5, 700), color: CT.ink, alpha: p });
      box(ctx, x0, y - 3, (x1 - x0) * p, 6, 3, CT.white, 1.4);
      ctx.fillStyle = CT.back; ctx.fillRect(x0 + 1.5, y - 2.2, Math.max(0, wk(w) - x0 - 2), 4.4);
    });
    ink(ctx, 1.6); ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(wk(10), 25); ctx.lineTo(wk(10), 163); ctx.stroke(); ctx.setLineDash([]);
    const p = v.hint ? easeOut(prog(k, 1, .5)) : 0, lx = wk(at[late]);
    if (p > 0) {                                                // the launch: a red line at the last team
      ctx.strokeStyle = CT.brk; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(lx, 28); ctx.lineTo(lx, 28 + 135 * p); ctx.stroke();
      text(ctx, v.launch, Math.min(lx, 212), 173, { font: unit(ctx, 9.5, 800, F.display), align: 'center', color: CT.brk, alpha: p });
    }
    at.forEach((w, i) => {
      if (k < i * .1) return;
      const last = p > 0 && i === late;
      head(ctx, wk(w), y0 + i * rowH - 1, .56, { ...CREW[i], prop: false, face: last ? 'shock' : 'smile' });
    });
    [6, 8, 10, 12, 14].forEach(w => text(ctx, String(w), wk(w), 187, { font: unit(ctx, 9, 800, F.display), align: 'center', color: w === 10 ? CT.ink : '#586079' }));
    text(ctx, v.axis, (x0 + x1) / 2, 200, { font: unit(ctx, 9, 600), align: 'center', color: '#586079' });
  });
}

// ---- the cartoon panel every sketch scene sits in: 240×210 units on the short's tint with the millimetre grid
export function panel(ctx, C, top, a, draw) {
  TINT = C.tint || CT.tint;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(PX0, top); ctx.scale(4, 4);
  const frame = () => { ctx.beginPath(); ctx.roundRect(0, 0, PW, PH, 8); };
  ctx.save(); frame(); ctx.clip(); grid(ctx); draw(); ctx.restore();
  ctx.strokeStyle = CT.ink; ctx.lineWidth = 2; frame(); ctx.stroke();
  ctx.restore();
}
export const ink = (ctx, w = 2) => { ctx.strokeStyle = CT.ink; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; };
export const box = (ctx, x, y, w, h, r = 3, fill = CT.white, lw = 2) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); ink(ctx, lw); ctx.stroke(); };
export const floor = (ctx, y) => { ink(ctx); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PW, y); ctx.stroke(); };
export function bomb(ctx, x, y, k) {   // a cartoon bomb: an ink ball, a fuse, a spark that flickers
  ctx.fillStyle = CT.ink; ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = CT.white; ctx.beginPath(); ctx.ellipse(x - 4, y - 4, 2.6, 1.6, -.6, 0, Math.PI * 2); ctx.fill();
  box(ctx, x - 3.5, y - 14, 7, 4, 1, CT.ink, 1);
  ink(ctx, 1.6); ctx.beginPath(); ctx.moveTo(x, y - 14); ctx.quadraticCurveTo(x + 4, y - 22, x + 9, y - 20); ctx.stroke();
  const fl = 3 + Math.sin(k * 22) * 1.2;
  ctx.fillStyle = CT.focus; ctx.strokeStyle = CT.ink; ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const ang = i * Math.PI / 5, r = i % 2 ? fl * .45 : fl; ctx.lineTo(x + 9 + Math.cos(ang) * r, y - 20 + Math.sin(ang) * r); }
  ctx.closePath(); ctx.fill(); ctx.stroke();
}
export function suitcase(ctx, x, y, open) {   // bottom centre (x, y)
  if (open) { ctx.save(); ctx.translate(x - 22, y - 16); ctx.rotate(-.5); box(ctx, 0, -26, 44, 26, 3); ctx.restore(); }
  box(ctx, x - 22, y - 18, 44, 18, 3);
  if (!open) { ink(ctx, 1.6); ctx.beginPath(); ctx.moveTo(x - 7, y - 18); ctx.lineTo(x - 7, y - 23); ctx.lineTo(x + 7, y - 23); ctx.lineTo(x + 7, y - 18); ctx.stroke(); }
  ctx.fillStyle = CT.shade; ctx.fillRect(x + 15, y - 16.5, 5.5, 15);
}

export function bubble(ctx, x, y, w, h, tx, ty) {   // a speech balloon, its tail from the bottom edge to (tx, ty)
  const bx = clamp(tx, x + 14, x + w - 14);
  box(ctx, x, y, w, h, 5);
  ctx.fillStyle = CT.white; ctx.beginPath(); ctx.moveTo(bx - 6, y + h - 1); ctx.lineTo(tx, ty); ctx.lineTo(bx + 6, y + h - 1); ctx.closePath(); ctx.fill();
  ink(ctx, 2); ctx.beginPath(); ctx.moveTo(bx - 6, y + h); ctx.lineTo(tx, ty); ctx.lineTo(bx + 6, y + h); ctx.stroke();
}

// ---- airport, the joke told in order. At the window: fear (a bomb in his thoughts), million (she answers), two (he asks),
// trillion (she answers, he smiles). At security: found (the guard opens the case), mine (the punchline).
// One balloon at a time, its tail at whoever is speaking; the odds are said with bombs, not sentences.
function airport(ctx, v, t0, t, a, dur, C, top) {
  const k = t - t0, FL = 190, ph = v.phase;
  panel(ctx, C, top, a, () => {
    floor(ctx, FL);
    if (ph === 'found' || ph === 'mine') return security(ctx, v, k, dur, FL);
    // the window with a plane taking off
    box(ctx, 84, 14, 72, 50, 4, CT.back); ctx.save(); ctx.beginPath(); ctx.rect(85, 15, 70, 48); ctx.clip();
    const px = ph === 'fear' ? lerp(96, 122, clamp(k / Math.max(2, dur))) : 122;
    ctx.translate(px, 40); ctx.rotate(-.22); plane(ctx); ctx.restore();
    const calm = ph === 'trillion' && k > 1;
    drawSvg(ctx, hero({ x: 66, y: FL, s: 1.02, who: 'avg', prop: false, face: ph === 'fear' ? 'shock' : calm ? 'smile' : 'think', arms: ph === 'fear' ? 'chin' : ph === 'two' ? 'point' : 'down' }));
    drawSvg(ctx, hero({ x: 176, y: FL, s: 1, who: 'nb', dir: -1, face: ph === 'fear' || ph === 'two' ? 'calm' : 'smile' }));
    const p = easeOut(prog(k, ph === 'fear' ? 1.1 : .15, .3));
    if (p <= 0) return;
    ctx.save(); ctx.globalAlpha *= p;
    const small = (x, y, s = .8) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); PROPS.bomb(ctx, k); ctx.restore(); };
    if (ph === 'fear') {   // a thought: a cloud with circles down to his head
      ink(ctx, 2); ctx.fillStyle = CT.white;
      for (const [x, y, r] of [[52, 78, 2.4], [46, 70, 3.6]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      const puff = [[24, 38, 14], [38, 24, 15], [56, 26, 14], [66, 42, 13], [52, 52, 13], [34, 52, 13]];
      for (const [x, y, r] of puff) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); }
      for (const [x, y, r] of puff) { ctx.beginPath(); ctx.arc(x, y, r - .8, 0, Math.PI * 2); ctx.fill(); }
      ctx.beginPath(); ctx.arc(45, 39, 16, 0, Math.PI * 2); ctx.fill();
      small(45, 38, .95);
    } else if (ph === 'two') {
      bubble(ctx, 10, 8, 150, 60, 72, 82); small(42, 40, 1); small(80, 40, 1);
      text(ctx, '?', 124, 50, { font: unit(ctx, 32, 800, F.display), align: 'center', color: CT.ink });
    } else {
      const two = ph === 'trillion';
      bubble(ctx, 80, 8, 154, 60, 170, 82);
      if (two) { small(140, 28); small(174, 28); } else small(157, 28);
      text(ctx, v.line, 157, 60, { font: unit(ctx, 13, 800, F.display), align: 'center', color: CT.ink });
    }
    ctx.restore();
  });
}
function plane(ctx) {
  ink(ctx, 1.6); ctx.fillStyle = CT.white;
  for (const d of ['M-20 -2L-27 -13L-21 -13L-12 -3Z', 'M-24 0Q-22 -5 -12 -5L14 -5Q24 -4 25 0Q22 4 12 4L-16 4Q-23 4 -24 0Z', 'M-2 1L-12 14L-6 14L8 1Z']) { const q = new Path2D(d); ctx.fill(q); ctx.stroke(q); }
  for (const x of [-10, -4, 2, 8]) { ctx.beginPath(); ctx.arc(x, -1.6, .9, 0, Math.PI * 2); ctx.stroke(); }
}
function security(ctx, v, k, dur, FL) {
  const mine = v.phase === 'mine', open = mine || k > dur * .45, seen = mine || k > dur * .62;
  // the guard behind the belt, the belt, the counter
  drawSvg(ctx, hero({ x: 206, y: 148, s: .92, who: 'guest', hair: 'cap', face: seen ? 'shock' : 'calm', arms: seen && !mine ? 'up' : 'down', dir: -1 }));
  box(ctx, 128, 132, 114, 10, 2); ink(ctx, 1.2);
  for (let x = 136; x < 240; x += 12) { ctx.beginPath(); ctx.arc(x, 137, 2.2, 0, Math.PI * 2); ctx.stroke(); }
  box(ctx, 142, 142, 92, FL - 142, 2, CT.white); ctx.fillStyle = CT.shade; ctx.fillRect(222, 144, 10, FL - 146);
  if (open) {   // the lid stands up behind, the bomb in front of it, the near side of the case over both
    box(ctx, 132, 88, 48, 28, 3); bomb(ctx, 153, 108, k); box(ctx, 132, 114, 48, 18, 3);
    ctx.fillStyle = CT.shade; ctx.fillRect(173, 115.5, 5.5, 15);
  } else suitcase(ctx, 156, 132, false);
  drawSvg(ctx, hero({ x: 62, y: FL, s: 1.02, who: 'avg', prop: false, face: 'smile', arms: mine ? 'point' : 'down' }));
  if (!mine) return;
  const p1 = easeOut(prog(k, .15, .3)), p2 = easeOut(prog(k, Math.max(1.6, dur * .5), .3));
  ctx.font = unit(ctx, 11, 800, F.display); const bw = ctx.measureText(v.lines[1]).width + 24;
  ctx.save(); ctx.globalAlpha *= p1; bubble(ctx, 8, 8, bw, 56, 68, 80);
  text(ctx, v.lines[0], 18, 29, { font: unit(ctx, 11, 700), color: CT.ink });
  ctx.restore();
  if (p2 > 0) {
    ctx.save(); ctx.globalAlpha *= p2; ctx.font = unit(ctx, 11, 800, F.display);
    drawSvg(ctx, marker(14, 38, ctx.measureText(v.lines[1]).width + 8, 16));
    text(ctx, v.lines[1], 18, 50, { font: unit(ctx, 11, 800, F.display), color: CT.ink });
    ctx.restore();
  }
}

// ---- roulette, Monte Carlo 1913: the wheel turns, black lands again and again on the board, chips pile on red
function roulette(ctx, v, t0, t, a, dur, C, top) {
  const k = t - t0, n = v.run || 26;
  panel(ctx, C, top, a, () => {
    const cx = 70, cy = 92, R = 54, rot = k * .8;
    for (let i = 0; i < 37; i++) {
      const a0 = rot + i * 2 * Math.PI / 37, a1 = a0 + 2 * Math.PI / 37;
      ctx.fillStyle = i === 0 ? '#5BB37A' : i % 2 ? CT.ink : CT.brk;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, a0, a1); ctx.closePath(); ctx.fill();
    }
    ink(ctx, 2); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    box(ctx, cx - 24, cy - 24, 48, 48, 24); ctx.fillStyle = CT.shade; ctx.beginPath(); ctx.arc(cx, cy, 9, 0, Math.PI * 2); ctx.fill(); ink(ctx, 1.6); ctx.stroke();
    const ba = -rot * 2.3;
    ctx.fillStyle = CT.white; ctx.beginPath(); ctx.arc(cx + Math.cos(ba) * (R - 6), cy + Math.sin(ba) * (R - 6), 3.4, 0, Math.PI * 2); ctx.fill(); ink(ctx, 1.2); ctx.stroke();
    // the board of results: the run of blacks lands one by one
    box(ctx, 140, 14, 92, 182, 4);
    text(ctx, v.board, 186, 28, { font: unit(ctx, 8, 600), align: 'center', color: '#586079' });
    const shown = Math.min(n, Math.floor(clamp((k - .2) / Math.max(dur * .5, .5)) * n + .0001));
    for (let i = 0; i < shown; i++) {
      const col = i % 2, row = Math.floor(i / 2), x = 170 + col * 32, y = 40 + row * 10.9;
      ctx.fillStyle = CT.ink; ctx.beginPath(); ctx.arc(x, y, 4.4, 0, Math.PI * 2); ctx.fill();
    }
    if (shown >= n) {
      drawSvg(ctx, marker(146, 178, 80, 13));
      text(ctx, `${n} ×`, 186, 188, { font: unit(ctx, 11, 800, F.display), align: 'center', color: CT.ink });
    }
    // chips pile up on red, «it's due»
    box(ctx, 22, 168, 96, 26, 3, CT.brk);
    const chips = Math.floor(clamp(k / Math.max(dur * .8, .5)) * 9);
    for (let i = 0; i < chips; i++) {
      const x = 46 + (i % 3) * 24, y = 176 - Math.floor(i / 3) * 5;
      ctx.fillStyle = CT.white; ctx.beginPath(); ctx.ellipse(x, y, 9, 3.4, 0, 0, Math.PI * 2); ctx.fill(); ink(ctx, 1.4); ctx.stroke();
    }
  });
}

// ---- two pages of «coin flips» on the teacher's desk: one real, one invented. Scribbles only: no runs to read.
function sheets(ctx, v, t0, t, a, dur, C, top) {
  const k = t - t0;
  panel(ctx, C, top, a, () => {
    floor(ctx, 186);
    const R = rng(13);
    [[20, -.06, v.tags[0]], [112, .05, v.tags[1]]].forEach(([x0, rot, tag], j) => {
      const p = easeOut(prog(k, .2 + j * .3, .5));
      ctx.save(); ctx.globalAlpha *= p; ctx.translate(x0 + 45, 70); ctx.rotate(rot);
      box(ctx, -45, -52, 90, 104, 2); ctx.fillStyle = CT.shade; ctx.fillRect(34, -50, 9, 100);
      ink(ctx, 1); ctx.globalAlpha *= .55;
      for (let r = 0; r < 9; r++) { ctx.beginPath(); const y = -40 + r * 10; ctx.moveTo(-36, y); for (let x = -36; x < 30; x += 4) ctx.lineTo(x + 4, y + (R() - .5) * 3); ctx.stroke(); }
      ctx.restore();
      text(ctx, tag, x0 + 45, 140, { font: unit(ctx, 14, 800, F.display), align: 'center', color: CT.ink, alpha: p });
    });
    // the teacher looks from one to the other
    const look = Math.sin(k * 1.6) > 0 ? 1 : -1;
    drawSvg(ctx, hero({ x: 120, y: 236, s: .9, who: 'guest', hair: 'flat', face: k > dur * .6 ? 'smile' : 'think', arms: 'chin', dir: look }));
    if (k > dur * .6) text(ctx, '?', 150, 168, { font: unit(ctx, 22, 800, F.display), align: 'center', color: CT.brk });
  });
}

// ---- the hint: a short strip of flips (20, not 100), runs of either side under the yellow marker as they come
function coins(ctx, v, t0, t, a, dur, C, top) {
  const k = t - t0, seq = 'HHTHTTTHHTHHHTTHTHHT';
  panel(ctx, C, top, a, () => {
    const runs = []; let i0 = 0;
    for (let i = 1; i <= seq.length; i++) if (i === seq.length || seq[i] !== seq[i0]) { if (i - i0 > 1) runs.push([i0, i]); i0 = i; }
    const pos = i => [26 + (i % 10) * 21, 70 + Math.floor(i / 10) * 60];
    const shown = Math.floor(clamp(k / Math.max(dur * .5, .5)) * seq.length + .0001);
    runs.forEach(([b, e], j) => {
      if (e > shown || k < dur * .5) return;
      const p = easeOut(prog(k, dur * .5 + j * .15, .3)); if (p <= 0) return;
      const [x0, y0] = pos(b), [x1] = pos(e - 1);
      ctx.globalAlpha = p; drawSvg(ctx, marker(x0 - 11, y0 - 11, x1 - x0 + 22, 22)); ctx.globalAlpha = 1;
    });
    for (let i = 0; i < shown; i++) {
      const [x, y] = pos(i), p = easeOut(prog(k, i * Math.max(dur * .5, .5) / seq.length, .2));
      ctx.save(); ctx.translate(x, y); ctx.scale(1, Math.max(p, .05));
      ctx.fillStyle = CT.white; ctx.beginPath(); ctx.arc(0, 0, 8.5, 0, Math.PI * 2); ctx.fill(); ink(ctx, 1.8); ctx.stroke();
      text(ctx, seq[i] === 'H' ? v.faces[0] : v.faces[1], 0, 3.6, { font: unit(ctx, 10, 800, F.display), align: 'center', color: CT.ink });
      ctx.restore();
    }
    text(ctx, v.note, PW / 2, 190, { font: unit(ctx, 9, 600), align: 'center', color: '#586079' });
  });
}

// ---- the bar: three patrons order 1, ½, ¼…; 1, ¼, 1/9…; 1, ½, ⅓…; the barman counts whom to cut off
const SEQ = [n => 1 / 2 ** n, n => 1 / (n + 1) ** 2, n => 1 / (n + 1)];
function glass(ctx, x, y, v) {   // a glass on the counter, bottom centre (x, y), filled to v of a pint
  const h = 20, w = 8;
  ctx.fillStyle = CT.white; ctx.beginPath(); ctx.moveTo(x - w / 2, y - h); ctx.lineTo(x + w / 2, y - h); ctx.lineTo(x + w / 2 - 1, y); ctx.lineTo(x - w / 2 + 1, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = CT.focus; ctx.fillRect(x - w / 2 + 1, y - h * v, w - 2, h * v);
  ink(ctx, 1.4); ctx.beginPath(); ctx.moveTo(x - w / 2, y - h); ctx.lineTo(x - w / 2 + 1, y); ctx.lineTo(x + w / 2 - 1, y); ctx.lineTo(x + w / 2, y - h); ctx.stroke();
}
function bar(ctx, v, t0, t, a, dur, C, top) {
  const k = t - t0, CT_Y = 132, xs = [34, 96, 158];
  panel(ctx, C, top, a, () => {
    // shelf of bottles in the back
    ink(ctx, 1.4); ctx.beginPath(); ctx.moveTo(0, 46); ctx.lineTo(PW, 46); ctx.stroke();
    for (let x = 12; x < PW; x += 19) { ctx.fillStyle = CT.white; ctx.beginPath(); ctx.roundRect(x, 24, 8, 22, 2); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(x + 2.5, 17, 3, 7, 1); ctx.fill(); ctx.stroke(); }
    const hairs = ['curly', 'beard', 'flat'];
    xs.forEach((x, i) => drawSvg(ctx, hero({ x, y: CT_Y + 22, s: .8, who: 'guest', hair: hairs[i], face: 'smile', dir: 1 })));
    const count = v.phase === 'count';
    drawSvg(ctx, hero({ x: 214, y: CT_Y + 22, s: .8, who: 'avg', face: count ? 'think' : 'calm', arms: count ? 'read' : 'down', dir: -1 }));
    // the counter
    box(ctx, -4, CT_Y, PW + 8, 10, 2); box(ctx, -4, CT_Y + 10, PW + 8, 80, 0); ctx.fillStyle = CT.shade; ctx.fillRect(0, CT_Y + 11, PW, 5);
    xs.forEach((x, i) => {
      const order = v.phase === 'one' ? (i === 0 ? 1 : 0) : v.phase === 'two' ? (i === 0 ? 2 : 1) : 2;
      const start = order === 1 ? .3 : -9;
      for (let n = 0; n < 5; n++) {
        const p = order === 2 ? 1 : order === 1 ? easeOut(prog(k, start + n * Math.max(dur * .7, 1) / 5, .25)) : 0;
        if (p <= 0) continue;
        ctx.save(); ctx.globalAlpha *= p; glass(ctx, x - 22 + n * 11, CT_Y, SEQ[i](n)); ctx.restore();
      }
      const shownAll = order === 2 || (order === 1 && k > .3 + Math.max(dur * .7, 1));
      if (shownAll) text(ctx, '…', x + 32, CT_Y - 2, { font: unit(ctx, 12, 800), color: CT.ink });
      text(ctx, 'ABC'[i], x, CT_Y + 30, { font: unit(ctx, 13, 800, F.display), align: 'center', color: CT.ink, alpha: order ? 1 : .25 });
      text(ctx, v.seq[i], x, CT_Y + 46, { font: unit(ctx, 8.5, 700), align: 'center', color: CT.ink, alpha: order ? 1 : .25 });
    });
    if (count) {
      text(ctx, '?', 222, 60, { font: unit(ctx, 26, 800, F.display), align: 'center', color: CT.brk, alpha: easeOut(prog(k, .6, .4)) });
      drawSvg(ctx, arcs(222, 40));
    }
  });
}

// ---- Achilles and the tortoise, Zeno's stages: each time he reaches where it was, it has moved on. Not to scale.
function achilles(ctx, v, t0, t, a, dur, C, top) {
  const k = t - t0, Y = 150, gaps = v.gaps;
  panel(ctx, C, top, a, () => {
    floor(ctx, Y);
    ink(ctx, 1); ctx.globalAlpha = .4;
    for (let x = 8; x < PW; x += 16) { ctx.beginPath(); ctx.moveTo(x, Y + 12); ctx.lineTo(x + 8, Y + 12); ctx.stroke(); }
    ctx.globalAlpha = 1;
    const stageT = Math.max(dur * .8, 2) / gaps.length;
    const st = Math.min(gaps.length - 1, Math.floor(k / stageT)), u = easeInOut(clamp((k - st * stageT) / (stageT * .6)));
    // gap shown on screen shrinks by a fixed ratio per stage; the label gives the real metres
    const disp = i => 120 * .62 ** i;
    const tortX = 160 + 12 * (st + u), gap = lerp(disp(st), disp(st + 1), u), achX = tortX - gap;
    // tortoise, twice the size of life next to a man, a cartoon
    ctx.save(); ctx.translate(tortX, Y); ctx.scale(1.7, 1.7);
    ctx.fillStyle = CT.white; ink(ctx, 1.2);
    ctx.beginPath(); ctx.ellipse(13, -5, 4, 3, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    [[-7, 0], [6, 0]].forEach(([x]) => { ctx.beginPath(); ctx.ellipse(x, -1.5, 2.6, 2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
    ctx.beginPath(); ctx.ellipse(0, -3, 12, 9, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = CT.shade; ctx.beginPath(); ctx.ellipse(4, -7, 5, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-8, -6); ctx.lineTo(8, -6); ctx.moveTo(0, -12); ctx.lineTo(0, -3); ctx.stroke();
    ctx.restore();
    drawSvg(ctx, hero({ x: achX - 14, y: Y, s: .85, who: 'guest', hair: 'curly', face: 'smile', arms: 'down', step: Math.sin(k * 10), dir: 1 }));
    // the gap still to run, in real metres
    const gx0 = achX - 2, gx1 = tortX - 20;
    if (gx1 - gx0 > 6) {
      ctx.strokeStyle = CT.brk; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(gx0, Y + 26); ctx.lineTo(gx1, Y + 26); ctx.stroke();
      [gx0, gx1].forEach(x => { ctx.beginPath(); ctx.moveTo(x, Y + 22); ctx.lineTo(x, Y + 30); ctx.stroke(); });
    }
    text(ctx, gaps[Math.min(st + (u > .5 ? 1 : 0), gaps.length - 1)], (gx0 + gx1) / 2, Y + 46, { font: unit(ctx, 11, 800, F.display), align: 'center', color: CT.brk });
    text(ctx, v.scale, PW - 8, 16, { font: unit(ctx, 7.5, 600), align: 'right', color: '#586079' });
  });
}

// ---- the hint for walker A: his steps on a 0–2 km line, seen from the 2 km mark
function ruler(ctx, v, t0, t, a, dur, C, top) {
  const k = t - t0, X0 = 20, KM = 100, Y = 120;
  panel(ctx, C, top, a, () => {
    ink(ctx, 2); ctx.beginPath(); ctx.moveTo(X0 - 6, Y); ctx.lineTo(X0 + 2 * KM + 6, Y); ctx.stroke();
    [0, 1, 2].forEach(m => { ctx.beginPath(); ctx.moveTo(X0 + m * KM, Y - 5); ctx.lineTo(X0 + m * KM, Y + 5); ctx.stroke();
      text(ctx, `${m} ${v.km}`, X0 + m * KM, Y + 20, { font: unit(ctx, 9, 700), align: 'center', color: CT.ink }); });
    drawSvg(ctx, marker(X0 + 2 * KM - 14, Y + 9, 30, 14));
    text(ctx, `2 ${v.km}`, X0 + 2 * KM, Y + 20, { font: unit(ctx, 9, 800), align: 'center', color: CT.ink });
    const steps = [1, .5, .25, .125], lab = ['1', '½', '¼', '⅛'];
    let pos = 0;
    steps.forEach((d, i) => {
      const p = easeOut(prog(k, .3 + i * .7, .5)); if (p <= 0) { return; }
      const x0 = X0 + pos * KM, x1 = X0 + (pos + d * p) * KM, h = 30 * Math.sqrt(d) + 6;
      ink(ctx, 1.8); ctx.beginPath(); ctx.moveTo(x0, Y - 2); ctx.quadraticCurveTo((x0 + x1) / 2, Y - 2 - h * 2 * p, x1, Y - 2); ctx.stroke();
      text(ctx, lab[i], (x0 + x0 + d * KM) / 2, Y - 8 - h, { font: unit(ctx, 10, 800, F.display), align: 'center', color: CT.ink, alpha: p });
      // what is left to the 2 km mark after this step
      const left = X0 + (pos + d) * KM;
      if (p >= 1 && i === Math.min(3, Math.floor((k - .3) / .7))) {
        ctx.strokeStyle = CT.brk; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(left, Y + 34); ctx.lineTo(X0 + 2 * KM, Y + 34); ctx.stroke();
        [left, X0 + 2 * KM].forEach(x => { ctx.beginPath(); ctx.moveTo(x, Y + 30); ctx.lineTo(x, Y + 38); ctx.stroke(); });
        text(ctx, '?', (left + X0 + 2 * KM) / 2, Y + 52, { font: unit(ctx, 13, 800, F.display), align: 'center', color: CT.brk });
      }
      pos += d;
    });
    text(ctx, v.who, X0, 30, { font: unit(ctx, 11, 800, F.display), color: CT.ink });
  });
}

// the thing each story turns on, centred at (0, 0) about 40 units tall: it opens and closes the short (loop.mjs)
export const PROPS = {
  bomb: (ctx, t) => bomb(ctx, -2, 7, t),
};
// the short's paper with its millimetre grid over any area
export function paper(ctx, tint, w, h) {
  TINT = tint; grid(ctx, w, h);
}

export const JOKE_VISUALS = { pond, pilots, teams, airport, roulette, sheets, coins, bar, achilles, ruler };
