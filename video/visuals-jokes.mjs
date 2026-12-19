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
function grid(ctx) {   // the millimetre paper of the canvas
  ctx.fillStyle = CT.tint; ctx.fillRect(0, 0, PW, PH);
  ctx.strokeStyle = CT.ink; ctx.lineWidth = .5;
  for (let v = 6; v < Math.max(PW, PH); v += 6) {
    ctx.globalAlpha = v % 30 ? .05 : .1;
    ctx.beginPath(); ctx.moveTo(v, 0); ctx.lineTo(v, PH); ctx.moveTo(0, v); ctx.lineTo(PW, v); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
function signBoard(ctx, v, x, y, state) {   // board centre x, post foot y; state: focus | plain | gone
  const ink = state === 'gone' ? CT.gone : CT.ink, bx = x - 37, by = y - 92;
  ctx.lineWidth = 1.6; ctx.strokeStyle = ink; ctx.fillStyle = state === 'gone' ? CT.tint : CT.white;
  ctx.fillRect(x - 2.5, by + 40, 5, y - by - 40); ctx.strokeRect(x - 2.5, by + 40, 5, y - by - 40);
  if (state === 'focus') drawSvg(ctx, marker(bx - 6, by - 4, 86, 52));
  ctx.fillStyle = state === 'gone' ? CT.tint : CT.white; ctx.lineWidth = 2;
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
  ctx.save(); ctx.globalAlpha = a;
  ctx.translate(PX0, top); ctx.scale(S, S);
  const frame = () => { ctx.beginPath(); ctx.roundRect(0, 0, PW, PH, 8); };
  ctx.save(); frame(); ctx.clip();
  if (v.phase !== 'section') panorama(ctx, v, k, false);
  else {
    // the turn: the panorama folds to a line, the section unfolds from it
    const p = easeInOut(prog(t, t0 + .15, .9)), cx = PW / 2;
    ctx.fillStyle = CT.tint; ctx.fillRect(0, 0, PW, PH);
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

export const JOKE_VISUALS = { pond, pilots, teams };
