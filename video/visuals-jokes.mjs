// Pictures for the «Funny, but true» shorts (format 'joke', video/jokes.md): the sketch drawn as a cartoon until it is
// filmed (then the beat takes show.clip instead), and the signature pictures of the true story and the puzzle.
// Same signature as visuals.mjs: (ctx, v, t0, t, a, dur, C, top), area top…~1480 px. Never the page's answer.
import { W, F, clamp, prog, easeOut, easeInOut, rng, text, rrect } from './lib.mjs';

const lerp = (p, q, k) => p + (q - p) * k;

// ---- Mr. Average: white shirt, red tie, clipboard; feet at (x, y), s = scale (1 ≈ 200 px tall)
export function mrAverage(ctx, x, y, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const skin = '#E9B48E';
  // legs: trousers, rolled up to bare shins when o.rolled
  ctx.fillStyle = '#2B3440';
  ctx.fillRect(-20, -80, 17, 80); ctx.fillRect(3, -80, 17, 80);
  if (o.rolled) {
    ctx.fillStyle = skin; ctx.fillRect(-20, -26, 17, 26); ctx.fillRect(3, -26, 17, 26);
    ctx.fillStyle = '#3D4856'; ctx.fillRect(-22, -34, 21, 9); ctx.fillRect(1, -34, 21, 9);
  }
  // shirt
  ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#C9D3DB'; ctx.lineWidth = 2;
  rrect(ctx, -32, -160, 64, 84, 12); ctx.fill(); ctx.stroke();
  // tie
  ctx.fillStyle = '#E8492A';
  ctx.beginPath(); ctx.moveTo(-6, -160); ctx.lineTo(6, -160); ctx.lineTo(9, -148); ctx.lineTo(4, -104); ctx.lineTo(0, -97);
  ctx.lineTo(-4, -104); ctx.lineTo(-9, -148); ctx.closePath(); ctx.fill();
  // head and hair
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(0, -188, 26, 0, 7); ctx.fill();
  ctx.fillStyle = '#3A2A1E';
  ctx.beginPath(); ctx.moveTo(-26, -190); ctx.quadraticCurveTo(-24, -222, 2, -219); ctx.quadraticCurveTo(28, -216, 27, -192);
  ctx.quadraticCurveTo(15, -206, 0, -205); ctx.quadraticCurveTo(-16, -204, -26, -190); ctx.fill();
  ctx.fillStyle = '#1B1B1B'; ctx.beginPath(); ctx.arc(o.face < 0 ? -10 : 10, -186, 3.2, 0, 7); ctx.fill();
  ctx.strokeStyle = '#7A4A32'; ctx.lineWidth = 3; ctx.beginPath();
  if (o.smile) { ctx.moveTo(4, -174); ctx.quadraticCurveTo(10, -169, 16, -174); } else { ctx.moveTo(5, -172); ctx.lineTo(15, -172); }
  ctx.stroke();
  // arm and clipboard
  if (!o.noBoard) {
    ctx.save(); ctx.translate(46, -120 + (o.boardUp || 0)); ctx.rotate(-.14);
    ctx.fillStyle = '#A77B4F'; rrect(ctx, -22, -30, 44, 58, 5); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-16, -22, 32, 44);
    ctx.fillStyle = '#9AA4AE'; for (let k = 0; k < 4; k++) ctx.fillRect(-11, -14 + k * 9, 22, 3);
    ctx.restore();
  }
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(24, -150); ctx.lineTo(40, -118 + (o.boardUp || 0)); ctx.stroke();
  ctx.restore();
}

// ---- the neighbour: teal top, a mug
function neighbour(ctx, x, y, s, a) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#2B3440'; ctx.fillRect(-18, -70, 15, 70); ctx.fillRect(3, -70, 15, 70);
  ctx.fillStyle = '#13A89E'; rrect(ctx, -30, -150, 60, 84, 14); ctx.fill();
  ctx.fillStyle = '#C98F6B'; ctx.beginPath(); ctx.arc(0, -176, 24, 0, 7); ctx.fill();
  ctx.fillStyle = '#1F1A17';
  ctx.beginPath(); ctx.moveTo(-26, -168); ctx.quadraticCurveTo(-28, -208, 0, -206); ctx.quadraticCurveTo(28, -208, 26, -168);
  ctx.quadraticCurveTo(22, -150, 22, -140); ctx.quadraticCurveTo(14, -186, 0, -190); ctx.quadraticCurveTo(-14, -186, -22, -140);
  ctx.quadraticCurveTo(-22, -150, -26, -168); ctx.fill();
  ctx.fillStyle = '#1B1B1B'; ctx.beginPath(); ctx.arc(-9, -176, 3, 0, 7); ctx.fill();
  ctx.fillStyle = '#FFFFFF'; rrect(ctx, -46, -118, 22, 26, 4); ctx.fill();
  ctx.restore();
}

// ---- pond: the sign, the wade, the cross-section. Depth profile honest to the sign: 10 cm at the shelf,
// 2 m in the channel, 0.5 m on average across the water (a Gaussian channel, its width set by that mean).
const POND = { x0: 60, x1: 1020, wl: 250, wr: 870, surf: 430, h: 840, pxm: 180 };
const SHELF = .1, DEEP = 2, MEAN = .5;
const WID = (MEAN - SHELF) * (POND.wr - POND.wl) / ((DEEP - SHELF) * Math.sqrt(Math.PI));   // px, so the mean is 0.5 m
const MID = (POND.wl + POND.wr) / 2 + 40;
const depthM = x => x <= POND.wl || x >= POND.wr ? 0 : SHELF + (DEEP - SHELF) * Math.exp(-(((x - MID) / WID) ** 2));

function pond(ctx, v, t0, t, a, dur, C, top) {
  const { x0, x1, wl, wr, h, pxm } = POND, y0 = top, surf = y0 + POND.surf;
  const k = t - t0, f = clamp(k / Math.max(dur, .1));
  const reveal = v.phase === 'section' ? easeInOut(prog(t, t0 + .2, 1.2)) : 0;
  ctx.save(); ctx.globalAlpha = a;
  rrect(ctx, x0, y0, x1 - x0, h, 36); ctx.clip();
  // sky, far meadow
  const sky = ctx.createLinearGradient(0, y0, 0, surf);
  sky.addColorStop(0, '#9FD3F0'); sky.addColorStop(1, '#E4F4FB');
  ctx.fillStyle = sky; ctx.fillRect(x0, y0, x1 - x0, surf - y0);
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  [[820, y0 + 90, 90, 24], [880, y0 + 74, 56, 22], [250, y0 + 70, 70, 17]].forEach(([cx, cy, rx, ry]) => { ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 7); ctx.fill(); });
  ctx.fillStyle = '#A9CFA0'; ctx.beginPath(); ctx.moveTo(x0, surf - 40);
  ctx.quadraticCurveTo(300, surf - 90, 560, surf - 45); ctx.quadraticCurveTo(800, surf - 10, x1, surf - 50); ctx.lineTo(x1, surf); ctx.lineTo(x0, surf); ctx.fill();
  // soil below; the water body follows the profile
  const soil = ctx.createLinearGradient(0, surf, 0, y0 + h);
  soil.addColorStop(0, '#8A6747'); soil.addColorStop(1, '#5A4130');
  ctx.fillStyle = soil; ctx.fillRect(x0, surf - 8, x1 - x0, y0 + h - surf + 8);
  const wat = ctx.createLinearGradient(0, surf, 0, surf + DEEP * pxm);
  wat.addColorStop(0, '#4AA3E0'); wat.addColorStop(1, '#123F66');
  ctx.fillStyle = wat; ctx.beginPath(); ctx.moveTo(wl, surf);
  for (let x = wl; x <= wr; x += 4) ctx.lineTo(x, surf + depthM(x) * pxm);
  ctx.lineTo(wr, surf); ctx.fill();
  ctx.fillStyle = '#5C9E48'; ctx.fillRect(x0, surf - 14, wl - x0 + 6, 16); ctx.fillRect(wr - 6, surf - 14, x1 - wr + 6, 16);
  // the sign on the left bank
  ctx.fillStyle = '#6B4A2E'; ctx.fillRect(140, surf - 140, 12, 130);
  ctx.fillStyle = '#FFD23F'; ctx.strokeStyle = '#1B1600'; ctx.lineWidth = 3;
  rrect(ctx, 52, surf - 270, 190, 140, 10); ctx.fill(); ctx.stroke();
  const sl = text(ctx, v.sign[0], 147, surf - 232, { font: `700 24px ${F.body}`, align: 'center', color: '#1B1600', maxW: 170, lh: 28 });
  text(ctx, v.sign[1], 147, surf - 232 + sl * 28 + 34, { font: `800 40px ${F.display}`, align: 'center', color: '#1B1600' });

  // murk: the water as seen from the bank, no bottom in sight; fades into the soil, the banks drawn back on top
  function murk(m) {
    if (m <= 0) return;
    ctx.save(); ctx.globalAlpha *= m;
    const g = ctx.createLinearGradient(0, surf, 0, y0 + h);
    g.addColorStop(0, '#3F8FC4'); g.addColorStop(.45, '#2C5F7E'); g.addColorStop(1, '#5A4130');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(wl, surf);
    ctx.bezierCurveTo(wl + 60, surf + 220, wl + 20, y0 + h, wl + 40, y0 + h); ctx.lineTo(wr - 40, y0 + h);
    ctx.bezierCurveTo(wr - 20, y0 + h, wr - 60, surf + 220, wr, surf); ctx.fill();
    ctx.restore();
  }
  // Mr. Average
  if (v.phase === 'sign') murk(1);
  if (v.phase === 'sign') {
    const nod = Math.sin(clamp(k - 1.2, 0, 2) * 9) * 4 * (k > 1.2 && k < 2.6 ? 1 : 0);
    mrAverage(ctx, 320, surf - 12, 1.45, { smile: k > 1.4, face: k < 1.2 ? -1 : 1, boardUp: nod });
  }
  let sunk = 0, boardX = 0;
  if (v.phase === 'wade') {
    // walks in from the bank, the shelf holds, then the channel: a sudden drop
    // 0.8 s: trousers rolled; 2.2 s along the shelf, ankle-deep; then one step into the channel
    const x = k < .8 ? 320 : k < 3 ? lerp(320, 470, easeInOut((k - .8) / 2.2)) : lerp(470, MID - 20, clamp((k - 3) / .45) ** 2);
    const w = k > .8 && k < 3 ? .5 : 0;
    const d = depthM(x) * pxm, drop = clamp((d - 30) / 260);
    const bob = Math.sin(k * 9) * 3 * w * 2;
    const y = surf + (x < wl ? -12 : Math.min(d, 60) + easeInOut(drop) * 520) + bob;
    sunk = drop; boardX = x + 66;
    if (drop < .98) mrAverage(ctx, x, y, 1.45, { rolled: true, smile: drop < .1, boardUp: -drop * 60 });
    murk(1);
  }
  if (v.phase === 'section' || (v.phase === 'wade' && sunk > .98)) {
    // the clipboard floats where he went in, with rings
    const fx = v.phase === 'wade' ? boardX : MID + 10, drift = v.phase === 'section' ? 0 : 0;
    const ring = (k * .9) % 1;
    ctx.strokeStyle = 'rgba(216,239,255,.8)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(fx, surf + 4, 40 + ring * 70, 6 + ring * 6, 0, 0, 7); ctx.stroke();
    ctx.save(); ctx.translate(fx + drift, surf - 2 + Math.sin(k * 3) * 3); ctx.rotate(-.08);
    ctx.fillStyle = '#A77B4F'; rrect(ctx, -30, -9, 60, 14, 3); ctx.fill(); ctx.fillStyle = '#FFF'; ctx.fillRect(-22, -11, 44, 5);
    ctx.restore();
  }
  if (v.phase === 'section') {
    // murk clears to the cross-section, labels in place
    murk(1 - reveal);
    const ya = surf + MEAN * pxm;
    ctx.save(); ctx.globalAlpha *= reveal;
    ctx.strokeStyle = '#FFD23F'; ctx.lineWidth = 5; ctx.setLineDash([18, 12]);
    ctx.beginPath(); ctx.moveTo(wl + 10, ya); ctx.lineTo(wr - 10, ya); ctx.stroke(); ctx.setLineDash([]);
    text(ctx, v.labels.mean, wl + 20, ya + 52, { font: `800 34px ${F.display}`, color: '#FFD23F' });
    text(ctx, v.labels.shelf, wr - 20, surf + 62, { font: `700 32px ${F.body}`, align: 'right', color: '#FFFFFF' });
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(MID, surf + 10); ctx.lineTo(MID, surf + DEEP * pxm - 16); ctx.stroke();
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(MID - 12, surf + DEEP * pxm - 24); ctx.lineTo(MID, surf + DEEP * pxm - 4); ctx.lineTo(MID + 12, surf + DEEP * pxm - 24); ctx.fill();
    text(ctx, v.labels.deep, MID + 22, surf + DEEP * pxm * .72, { font: `700 34px ${F.body}`, color: '#FFFFFF' });
    ctx.restore();
    neighbour(ctx, 960, surf - 12, .95, easeOut(prog(t, t0 + .1, .6)));
  }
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
