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

const unit = (ctx, size, w = 700, fam = F.body) => `${w} ${size}px ${fam}`;
let TINT = CT.tint;   // the canvas colour of the panel being drawn: the short's own tint
function grid(ctx) {   // the millimetre paper of the canvas
  ctx.fillStyle = TINT; ctx.fillRect(0, 0, PW, PH);
  ctx.strokeStyle = CT.ink; ctx.lineWidth = .5;
  for (let v = 6; v < Math.max(PW, PH); v += 6) {
    ctx.globalAlpha = v % 30 ? .05 : .1;
    ctx.beginPath(); ctx.moveTo(v, 0); ctx.lineTo(v, PH); ctx.moveTo(0, v); ctx.lineTo(PW, v); ctx.stroke();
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

// ---- pilots: 4,063 pilots as a field of figures, then ten measurements, each leaving fewer «average on all so far».
// Schematic: the survey did not publish the count left after each step here, so no counts until the final zero.
function pilot(ctx, x, y, s) {
  ctx.beginPath(); ctx.arc(x, y - 15 * s, 6 * s, 0, 7); ctx.fill();
  rrect(ctx, x - 7 * s, y - 8 * s, 14 * s, 15 * s, 4 * s); ctx.fill();
}
function pilots(ctx, v, t0, t, a, dur, C, top) {
  const cols = 22, rows = 17, n = cols * rows, gx = 40, gy = 44, x0 = (W - (cols - 1) * gx) / 2, y0 = top + 120;
  const R = rng(1950), keep = Array.from({ length: n }, () => R());
  const steps = v.filter ? 10 : 0;
  const k = v.filter ? Math.floor(clamp((t - t0 - .3) / Math.max(.5, dur * .75 / 10), 0, 10)) : 0;
  // survival after step j: a figure stays lit while its random rank clears every step so far; none survive step 10
  const alive = i => k < 10 && keep[i] > 1 - .6 ** k;
  ctx.save(); ctx.globalAlpha = a;
  for (let i = 0; i < n; i++) {
    const p = easeOut(prog(t, t0 + (i % cols) * .012 + Math.floor(i / cols) * .02, .4));
    if (p <= 0) continue;
    ctx.fillStyle = alive(i) ? '#2B6CB0' : C.line;
    pilot(ctx, x0 + (i % cols) * gx, y0 + Math.floor(i / cols) * gy, .95 * p);
  }
  ctx.restore();
  const yb = y0 + rows * gy + 20;
  if (!v.filter) {
    text(ctx, v.count, W / 2, yb + 50, { font: `800 72px ${F.display}`, align: 'center', color: C.ink, alpha: a * easeOut(prog(t, t0 + .8, .6)) });
    text(ctx, v.note, W / 2, yb + 110, { font: `500 30px ${F.mono}`, align: 'center', color: C.muted, alpha: a * easeOut(prog(t, t0 + 1.2, .6)) });
    return;
  }
  // ten measurement ticks, then the zero
  for (let j = 0; j < steps; j++) {
    const on = j < k, cx = W / 2 + (j - 4.5) * 84;
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = on ? C.accent : C.line;
    ctx.beginPath(); ctx.arc(cx, yb + 30, 30, 0, 7); ctx.fill(); ctx.restore();
    text(ctx, String(j + 1), cx, yb + 42, { font: `700 30px ${F.body}`, align: 'center', color: on ? '#fff' : C.muted, alpha: a });
  }
  text(ctx, v.ticks, W / 2, yb + 110, { font: `600 32px ${F.body}`, align: 'center', color: C.muted, alpha: a });
  const z = easeOut(prog(t, t0 + .3 + dur * .78, .5));
  if (z > 0) {
    ctx.save(); ctx.globalAlpha = a * z; ctx.fillStyle = C.surface;
    rrect(ctx, W / 2 - 300, y0 + 150, 600, 380, 40); ctx.fill(); ctx.restore();
    text(ctx, '0', W / 2, y0 + 410, { font: `800 230px ${F.display}`, align: 'center', color: C.accent, alpha: a * z });
    text(ctx, v.zero, W / 2, y0 + 485, { font: `700 36px ${F.body}`, align: 'center', color: C.ink, alpha: a * z, maxW: 560, lh: 44 });
  }
}

// ---- teams: five teams, each finishing somewhere in 6–14 weeks (10 on average); finish dots shuffle to show
// the spread. Hint mode flags the launch: it waits for the dot furthest right. Never computes the chance.
function teams(ctx, v, t0, t, a, dur, C, top) {
  const x0 = 300, x1 = 990, wk = w => x0 + (w - 6) / 8 * (x1 - x0), rowH = 118, y0 = top + 40;
  const tick = Math.floor((t - t0) * 2.2);
  const fin = [0, 1, 2, 3, 4].map(i => { const R = rng(97 + i * 131 + tick * 7); return 6 + 8 * R(); });
  const late = fin.indexOf(Math.max(...fin));
  ctx.save(); ctx.globalAlpha = a;
  fin.forEach((w, i) => {
    const y = y0 + i * rowH, p = easeOut(prog(t, t0 + .2 + i * .15, .5));
    text(ctx, `${v.team} ${i + 1}`, 80, y + 14, { font: `700 34px ${F.body}`, color: C.ink, alpha: p });
    ctx.fillStyle = C.surface; rrect(ctx, x0, y - 22, (x1 - x0) * p, 44, 22); ctx.fill();
    ctx.strokeStyle = C.line; ctx.lineWidth = 2; rrect(ctx, x0, y - 22, (x1 - x0) * p, 44, 22); ctx.stroke();
    ctx.fillStyle = C.muted; ctx.fillRect(wk(10) - 2, y - 30, 4, 60);
    if (p < 1) return;
    const hl = v.hint && i === late;
    ctx.fillStyle = hl ? C.accent : '#2B6CB0';
    ctx.beginPath(); ctx.arc(wk(w), y, hl ? 22 : 17, 0, 7); ctx.fill();
  });
  const yb = y0 + 5 * rowH - 30;
  [6, 8, 10, 12, 14].forEach(w => text(ctx, String(w), wk(w), yb + 20, { font: `600 30px ${F.mono}`, align: 'center', color: w === 10 ? C.ink : C.muted }));
  text(ctx, v.axis, (x0 + x1) / 2, yb + 70, { font: `600 30px ${F.body}`, align: 'center', color: C.muted });
  text(ctx, v.avg, wk(10), y0 - 50, { font: `700 30px ${F.body}`, align: 'center', color: C.ink });
  if (v.hint) {
    const x = wk(fin[late]), p = easeOut(prog(t, t0 + 1, .5));
    ctx.globalAlpha = a * p; ctx.strokeStyle = C.accent; ctx.lineWidth = 5; ctx.setLineDash([14, 10]);
    ctx.beginPath(); ctx.moveTo(x, y0 - 30); ctx.lineTo(x, yb - 20); ctx.stroke(); ctx.setLineDash([]);
    text(ctx, v.launch, Math.min(x, 930), yb + 130, { font: `800 38px ${F.display}`, align: 'center', color: C.accent, alpha: 1 });
  }
  ctx.restore();
}


// ---- the cartoon panel every sketch scene sits in: 240×210 units on the short's tint with the millimetre grid
function panel(ctx, C, top, a, draw) {
  TINT = C.tint || CT.tint;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(PX0, top); ctx.scale(4, 4);
  const frame = () => { ctx.beginPath(); ctx.roundRect(0, 0, PW, PH, 8); };
  ctx.save(); frame(); ctx.clip(); grid(ctx); draw(); ctx.restore();
  ctx.strokeStyle = CT.ink; ctx.lineWidth = 2; frame(); ctx.stroke();
  ctx.restore();
}
const ink = (ctx, w = 2) => { ctx.strokeStyle = CT.ink; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; };
const box = (ctx, x, y, w, h, r = 3, fill = CT.white, lw = 2) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); ink(ctx, lw); ctx.stroke(); };
const floor = (ctx, y) => { ink(ctx); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PW, y); ctx.stroke(); };
function bomb(ctx, x, y, k) {   // a cartoon bomb: an ink ball, a fuse, a spark that flickers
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
function suitcase(ctx, x, y, open) {   // bottom centre (x, y)
  if (open) { ctx.save(); ctx.translate(x - 22, y - 16); ctx.rotate(-.5); box(ctx, 0, -26, 44, 26, 3); ctx.restore(); }
  box(ctx, x - 22, y - 18, 44, 18, 3);
  if (!open) { ink(ctx, 1.6); ctx.beginPath(); ctx.moveTo(x - 7, y - 18); ctx.lineTo(x - 7, y - 23); ctx.lineTo(x + 7, y - 23); ctx.lineTo(x + 7, y - 18); ctx.stroke(); }
  ctx.fillStyle = CT.shade; ctx.fillRect(x + 15, y - 16.5, 5.5, 15);
}

function bubble(ctx, x, y, w, h, tx, ty) {   // a speech balloon, its tail from the bottom edge to (tx, ty)
  const bx = clamp(tx, x + 14, x + w - 14);
  box(ctx, x, y, w, h, 5);
  ctx.fillStyle = CT.white; ctx.beginPath(); ctx.moveTo(bx - 6, y + h - 1); ctx.lineTo(tx, ty); ctx.lineTo(bx + 6, y + h - 1); ctx.closePath(); ctx.fill();
  ink(ctx, 2); ctx.beginPath(); ctx.moveTo(bx - 6, y + h); ctx.lineTo(tx, ty); ctx.lineTo(bx + 6, y + h); ctx.stroke();
}

// ---- airport, in three phases: scan (he walks through, it rings), found (the guard opens the case: a bomb, «?!»),
// excuse (he explains, line by line in a balloon, and ends with the punchline under the highlighter)
function airport(ctx, v, t0, t, a, dur, C, top) {
  const k = t - t0, FL = 186, ph = v.phase;
  panel(ctx, C, top, a, () => {
    floor(ctx, FL);
    const alarm = ph !== 'scan' || k > 1.7;
    const L = v.lines || [], t3 = Math.max(2.4, dur * .66), punch = ph === 'excuse' && k > t3;
    // the guard behind the belt
    drawSvg(ctx, hero({ x: ph === 'scan' ? 214 : 226, y: ph === 'scan' ? 150 : 138, s: .82, who: 'guest', hair: 'cap', face: punch ? 'think' : alarm ? 'shock' : 'calm', arms: ph === 'found' ? 'up' : 'down', dir: -1 }));
    // the belt, a counter in front of the guard
    box(ctx, 148, 128, 92, 10, 2); ink(ctx, 1.2);
    for (let x = 156; x < 240; x += 12) { ctx.beginPath(); ctx.arc(x, 133, 2.2, 0, Math.PI * 2); ctx.stroke(); }
    box(ctx, 160, 138, 70, 48, 2, CT.white); ctx.fillStyle = CT.shade; ctx.fillRect(220, 140, 8, 44);
    // the scanner arch: back post, the man, front post
    const AX0 = 84, AX1 = 134;
    box(ctx, AX0, 58, AX1 - AX0, 10, 2);
    box(ctx, AX1 - 8, 58, 8, FL - 58, 2);
    if (ph === 'scan') {
      const go = easeInOut(clamp(k / 1.6)), x = lerp(-10, 108, go), st = go < 1 ? Math.sin(k * 9) : 0;
      drawSvg(ctx, hero({ x, y: FL, s: .92, who: 'avg', face: 'smile', arms: 'down', step: st * .9 }));
      suitcase(ctx, lerp(250, 190, easeOut(clamp(k / 1.4))), 128, false);
    } else {
      // found: he steps out of the arch to the belt; excuse: he points at the case and explains
      const go = ph === 'found' ? easeInOut(clamp(k / .9)) : 1, x = lerp(108, 142, go), st = go < 1 ? Math.sin(k * 9) : 0;
      suitcase(ctx, 200, 128, true);
      bomb(ctx, 203, 112, k);
      drawSvg(ctx, hero({ x, y: FL, s: .92, who: 'avg', face: ph === 'excuse' ? 'smile' : 'calm', arms: ph === 'excuse' ? 'point' : 'down', step: st * .9, prop: false }));
    }
    box(ctx, AX0, 58, 8, FL - 58, 2);
    {   // the lamp: white, then blinking red with red pen arcs when it rings
      const on = alarm && ph !== 'excuse' && Math.floor(k * 4) % 2 === 0;
      ctx.fillStyle = on ? CT.brk : CT.white; ctx.beginPath(); ctx.arc((AX0 + AX1) / 2, 52, 5, 0, Math.PI * 2); ctx.fill(); ink(ctx, 1.6); ctx.stroke();
      if (alarm && ph === 'scan') drawSvg(ctx, arcs((AX0 + AX1) / 2, 46));
    }
    if (ph === 'found') {   // the guard: «?!»
      const p = easeOut(prog(k, .9, .3));
      if (p > 0) { ctx.globalAlpha = p; bubble(ctx, 176, 8, 52, 32, 214, 50); text(ctx, '?!', 202, 32, { font: unit(ctx, 22, 800, F.display), align: 'center', color: CT.brk }); ctx.globalAlpha = 1; }
    }
    if (ph === 'excuse') {   // his reasoning in a balloon, one line at a time; the last one is the punchline
      const p1 = easeOut(prog(k, .2, .3)), p2 = easeOut(prog(k, Math.max(1.4, dur * .44), .3)), p3 = easeOut(prog(k, t3, .3));
      ctx.globalAlpha = p1; bubble(ctx, 8, 8, 196, 70, 136, 92);
      text(ctx, L[0], 18, 28, { font: unit(ctx, 10, 700), color: CT.ink });
      ctx.globalAlpha = p2; text(ctx, L[1], 18, 47, { font: unit(ctx, 10, 700), color: CT.ink });
      if (p3 > 0) {
        ctx.globalAlpha = p3; ctx.font = unit(ctx, 11, 800, F.display);
        drawSvg(ctx, marker(14, 56, ctx.measureText(L[2]).width + 8, 14));
        text(ctx, L[2], 18, 67, { font: unit(ctx, 11, 800, F.display), color: CT.ink });
      }
      ctx.globalAlpha = 1;
    }
  });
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
      const col = i % 2, row = Math.floor(i / 2), x = 170 + col * 32, y = 42 + row * 11.6;
      ctx.fillStyle = CT.ink; ctx.beginPath(); ctx.arc(x, y, 4.6, 0, Math.PI * 2); ctx.fill();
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

export const JOKE_VISUALS = { pond, pilots, teams, airport, roulette, sheets, coins, bar, achilles, ruler };
