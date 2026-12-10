// Pictures for the long holiday video (long-holiday-paradoxes.mjs): the article's own models, drawn on the
// 1920×1080 frame. Same signature as the pictures in long.mjs: (ctx, C, v, box {x, y, w, h}, t0, t, alpha, length).
// The shorts draw the same ideas for the vertical frame (visuals.mjs: ring, split, dance, busy, bulbs, road);
// these are laid out for a wide box and add the article's «do it 1,000 times» runs (seeded, so every render agrees).
import { F, clamp, prog, easeOut, easeInOut, back, text, rrect } from './lib.mjs';

// the runs on screen count real outcomes, so they need a sound generator: lib.mjs's rng() is a quick LCG that
// loses precision past 2^53 (0.99^100 comes out ≈ 15% with it), fine for scattering, not for statistics
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
}

const HUES = ['#FFC94D', '#FF6B6B', '#6FD08C', '#6FB7FF'];

// the cycles of a permutation, each in handing-over order
function cyclesOf(perm) {
  const seen = new Set(), out = [];
  for (let s = 0; s < perm.length; s++) {
    if (seen.has(s)) continue;
    const c = []; let k = s;
    do { seen.add(k); c.push(k); k = perm[k]; } while (k !== s);
    out.push(c);
  }
  return out;
}

// a Secret Santa draw as the article does it: shuffle, redraw while someone has drawn themselves
export function draw(n, r) {
  for (;;) {
    const p = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
    if (p.every((x, i) => x !== i)) return p;
  }
}

// ---- santa: the handover chains of one draw, each its own circle, arrows from giver to recipient
// perm[i] = whom i gives to; names; label under the picture
function santa(ctx, C, v, b, t0, t, a, dur) {
  const n = v.perm.length, cyc = cyclesOf(v.perm), nodeR = v.nodeR || 44;
  const cy0 = b.y + (b.h - 70) / 2;
  const circles = cyc.length === 1
    ? [{ cx: b.x + b.w / 2, cy: cy0, R: Math.min(b.w, b.h - 70) * .4 }]
    : cyc.map((c, i) => {
      if (i === 0) return { cx: b.x + b.w * .32, cy: cy0, R: Math.min(b.w * .3, (b.h - 70) * .4) };
      const m = cyc.length - 1, slot = (b.h - 70) / m;
      return { cx: b.x + b.w * .78, cy: b.y + slot * (i - .5), R: Math.min(110, slot * .32) };
    });
  const step = Math.min(.45, dur * .55 / n);
  let k = 0;
  ctx.save(); ctx.globalAlpha = a * easeOut(prog(t, t0, .5));
  cyc.forEach((c, ci) => {
    const { cx, cy, R } = circles[ci], m = c.length, col = ci === 0 ? C.ink : C.accent;
    const ang = j => -Math.PI / 2 + j * 2 * Math.PI / m;
    c.forEach((_, j) => {
      const p = easeOut(prog(t, t0 + .4 + (k++) * step, step * 1.4));
      if (p <= 0) return;
      const gap = Math.asin(Math.min(1, (nodeR + 10) / R)) * (m === 2 ? 1.25 : 1);
      const a0 = ang(j) + gap, a1 = ang(j + 1) - gap, ae = a0 + (a1 - a0) * p;
      ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(cx, cy, R, a0, ae - .04); ctx.stroke();
      if (p > .3) {
        const hx = cx + R * Math.cos(ae), hy = cy + R * Math.sin(ae), tx = -Math.sin(ae), ty = Math.cos(ae);
        ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(hx + tx * 7, hy + ty * 7);
        ctx.lineTo(hx - tx * 22 - ty * 13, hy - ty * 22 + tx * 13); ctx.lineTo(hx - tx * 22 + ty * 13, hy - ty * 22 - tx * 13);
        ctx.closePath(); ctx.fill();
      }
    });
    c.forEach((g, j) => {
      const x = cx + R * Math.cos(ang(j)), y = cy + R * Math.sin(ang(j)), hot = ci > 0;
      ctx.fillStyle = hot ? C.accent : C.surface; ctx.strokeStyle = hot ? C.accent : C.ink; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(x, y, nodeR, 0, 7); ctx.fill(); ctx.stroke();
      text(ctx, v.names[g], x, y + 9, { font: `700 24px ${F.body}`, align: 'center', color: hot ? '#fff' : C.ink });
    });
  });
  ctx.restore();
  if (v.label) text(ctx, v.label, b.x + b.w / 2, b.y + b.h - 10, { font: `700 40px ${F.body}`, align: 'center', color: C.accent, maxW: b.w, lh: 50,
    alpha: a * easeOut(prog(t, t0 + .4 + n * step, .5)) });
}

// ---- draws: the article's «Draw 1,000 times»: one square per draw, accent when it made one circle
// n: people; N: draws; the counter under the grid; seeded, so the count is the same in every render
function draws(ctx, C, v, b, t0, t, a, dur) {
  const N = v.N || 1000, n = v.n || 10, r = rng(v.seed || 2026);
  if (!draws.cache) draws.cache = new Map();
  const key = `${n}-${N}-${v.seed || 2026}`;
  if (!draws.cache.has(key)) draws.cache.set(key, Array.from({ length: N }, () => cyclesOf(draw(n, r)).length === 1));
  const res = draws.cache.get(key);
  const cols = v.cols || 50, rows = Math.ceil(N / cols), gap = 4;
  const cell = Math.min((b.w - gap * (cols - 1)) / cols, (b.h - 140 - gap * (rows - 1)) / rows);
  const gw = cols * cell + (cols - 1) * gap, x0 = b.x + (b.w - gw) / 2, y0 = b.y + 20;
  const shown = Math.floor(N * easeInOut(prog(t, t0 + .3, Math.max(1.5, dur * .7))));
  let ones = 0;
  ctx.save(); ctx.globalAlpha = a;
  for (let i = 0; i < N; i++) {
    const x = x0 + (i % cols) * (cell + gap), y = y0 + Math.floor(i / cols) * (cell + gap);
    const on = i < shown;
    if (on && res[i]) ones++;
    ctx.fillStyle = !on ? C.line : res[i] ? C.accent : C.ink;
    ctx.globalAlpha = a * (on ? 1 : .45);
    rrect(ctx, x, y, cell, cell, cell * .2); ctx.fill();
  }
  ctx.restore();
  const yb = y0 + rows * (cell + gap) + 80;
  const lab = v.count || ((k, m) => `One circle: ${k} of ${m}`);
  text(ctx, lab(ones, shown), b.x + b.w / 2, yb, { font: `800 52px ${F.display}`, align: 'center', color: C.accent, alpha: a * easeOut(prog(t, t0 + .3, .4)) });
}

// ---- plate: the dessert's price on a plate that breaks into n equal slices; yours is the accent one
function plate(ctx, C, v, b, t0, t, a, dur) {
  const n = v.n, R = Math.min(b.w * .3, (b.h - 160) / 2), cx = b.x + b.w / 2, cy = b.y + 20 + R;
  const ps = easeOut(prog(t, t0 + .2, .5)), pk = easeInOut(prog(t, t0 + dur * (v.splitAt ?? .3), .8));
  ctx.save(); ctx.globalAlpha = a * ps;
  for (let i = 0; i < n; i++) {
    const a0 = -Math.PI / 2 + i * 2 * Math.PI / n, a1 = a0 + 2 * Math.PI / n, mid = (a0 + a1) / 2, off = 34 * pk;
    const x = cx + Math.cos(mid) * off, y = cy + Math.sin(mid) * off;
    ctx.fillStyle = i === 0 && pk > .5 ? C.accent : C.surface; ctx.strokeStyle = C.ink; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, R * (.85 + .15 * back(ps)), a0, a1); ctx.closePath(); ctx.fill();
    if (pk > .02) ctx.stroke();
  }
  if (pk < .02) { ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, R * (.85 + .15 * back(ps)), 0, 7); ctx.stroke(); }
  ctx.restore();
  text(ctx, v.price, cx, cy + 34, { font: `800 100px ${F.display}`, align: 'center', color: C.ink, alpha: a * ps * (1 - pk) });
  for (let i = 0; i < n; i++) {
    const mid = -Math.PI / 2 + (i + .5) * 2 * Math.PI / n, rr = R * .6 + 34 * pk;
    text(ctx, v.share, cx + Math.cos(mid) * rr, cy + Math.sin(mid) * rr + 12, { font: `800 34px ${F.display}`, align: 'center', color: i === 0 ? '#fff' : C.ink, alpha: a * pk });
  }
  text(ctx, pk > .5 ? v.yours : v.whole, cx, cy + R + 90, { font: `700 42px ${F.body}`, align: 'center', color: pk > .5 ? C.accent : C.ink, maxW: b.w, lh: 52, alpha: a * ps });
}

// ---- dance: Granovetter's thresholds, 100 guests as numbered dots; tired: guest 1's threshold becomes 2;
// run: the cascade plays; random: thresholds 0…30 at random (seeded)
function dance(ctx, C, v, b, t0, t, a, dur) {
  const r = rng(v.seed || 7);
  const th = v.random ? Array.from({ length: 100 }, () => Math.floor(r() * 31)).sort((x, y) => x - y) : Array.from({ length: 100 }, (_, i) => i);
  const turn = v.tired ? easeOut(prog(t, t0 + dur * (v.tiredAt ?? .3), .5)) : 0;
  if (turn > .5) th[1] = 2;
  const steps = [0];
  for (let k = 0; k < 150; k++) { const m = th.filter(x => x <= steps[steps.length - 1]).length; if (m === steps[steps.length - 1]) break; steps.push(m); }
  const sp = v.run ? prog(t, t0 + dur * (v.runAt ?? .15), Math.max(1, dur * .6)) : 0;
  const dancing = v.run ? steps[Math.min(steps.length - 1, Math.floor(sp * steps.length))] : 0;
  const cell = Math.min(b.w / 10, (b.h - 110) / 10), rad = cell * .4;
  const x0 = b.x + (b.w - cell * 9) / 2, y0 = b.y + rad + 10, appear = prog(t, t0, .8);
  for (let i = 0; i < 100; i++) {
    const row = Math.floor(i / 10), col = i % 10;
    if (row / 10 > appear * 1.2) continue;
    const x = x0 + col * cell, y = y0 + row * cell, on = v.run && i < dancing;
    const bob = on ? Math.sin((t - t0) * 9 + i) * 4 : 0, tiredOne = v.tired && i === 1;
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = on ? C.accent : C.surface; ctx.strokeStyle = (v.hi || []).includes(i) || tiredOne ? C.accent : C.line; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y + bob, rad, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
    const lab = tiredOne ? (turn > .5 ? '2' : '1') : String(th[i]);
    text(ctx, lab, x, y + bob + rad * .3, { font: `700 ${Math.round(rad * (lab.length > 1 ? .68 : .8))}px ${F.mono}`, align: 'center',
      color: on ? '#fff' : tiredOne && turn > .5 ? C.accent : C.ink, alpha: a });
  }
  if (v.tired) {
    const p = prog(t, t0 + dur * (v.tiredAt ?? .3), 1.2);
    if (p > 0 && p < 1) { ctx.save(); ctx.globalAlpha = a * (1 - p); ctx.strokeStyle = C.accent; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x0 + cell, y0, rad + 8 + 60 * p, 0, 7); ctx.stroke(); ctx.restore(); }
  }
  const yb = y0 + 9 * cell + rad + 70, unit = v.unit || (k => `${k} dancing`);
  if (v.run) text(ctx, unit(dancing), b.x + b.w / 2, yb, { font: `800 54px ${F.display}`, align: 'center', color: C.accent, alpha: a * easeOut(prog(t, t0 + dur * (v.runAt ?? .15), .4)) });
  else if (v.label) text(ctx, v.label, b.x + b.w / 2, yb, { font: `700 40px ${F.body}`, align: 'center', color: C.ink, maxW: b.w, lh: 50, alpha: a * easeOut(prog(t, t0 + .8, .5)) });
}

// ---- queues: three identical checkouts, five shoppers each, random service times (exponential, same mean).
// trips: how many shopping trips to play; the first is shown as a race, the rest add to the tally under it
const TRIPS = new Map();
function trips(seed, N) {
  const key = `${seed}-${N}`;
  if (!TRIPS.has(key)) {
    const r = rng(seed);
    TRIPS.set(key, Array.from({ length: N }, () => [0, 1, 2].map(() => Array.from({ length: 5 }, () => -Math.log(1 - r())))));
  }
  return TRIPS.get(key);
}
function queues(ctx, C, v, b, t0, t, a, dur) {
  const N = v.trips || 1, all = trips(v.seed || 31, Math.max(N, 1)), lab = v.labels || ['Yours', 'Checkout 2', 'Checkout 3'];
  const q = easeOut(prog(t, t0, .5));
  if (N === 1) {
    // one trip: shoppers leave each queue as they are served; the first queue to empty wins
    const trip = all[0], tot = trip.map(s => s.reduce((x, y) => x + y, 0)), T = Math.max(...tot);
    const el = clamp((t - t0 - .6) / Math.max(1, dur * .75)) * T, laneH = Math.min(150, (b.h - 120) / 3);
    const win = tot.indexOf(Math.min(...tot));
    trip.forEach((s, k) => {
      const y = b.y + 30 + k * (laneH + 20), xr = b.x + b.w - 120;
      let acc = 0, left = 5;
      for (const d of s) { acc += d; if (el >= acc) left--; }
      ctx.save(); ctx.globalAlpha = a * q;
      ctx.fillStyle = C.surface; rrect(ctx, b.x + 260, y, b.w - 260, laneH, 22); ctx.fill();
      ctx.fillStyle = k === 0 ? C.accent : C.ink; rrect(ctx, xr, y + 18, 90, laneH - 36, 14); ctx.fill();      // the till
      for (let j = 0; j < left; j++) {
        const x = xr - 80 - j * 110, yy = y + laneH / 2;
        ctx.fillStyle = k === 0 && j === left - 1 ? C.accent : C.ink;
        ctx.beginPath(); ctx.arc(x, yy - 22, 20, 0, 7); ctx.fill(); rrect(ctx, x - 24, yy, 48, 44, 14); ctx.fill();
      }
      ctx.restore();
      text(ctx, lab[k], b.x, y + laneH / 2 + 14, { font: `700 38px ${F.body}`, color: k === 0 ? C.accent : C.ink, alpha: a * q });
      if (el >= tot[k] && k === win) text(ctx, v.first || 'first!', b.x + 300, y + laneH / 2 + 16, { font: `800 44px ${F.display}`, color: C.accent, alpha: a });
    });
    return;
  }
  // many trips: a tally of which queue finished first
  const shown = Math.floor(N * easeInOut(prog(t, t0 + .3, Math.max(1.5, dur * .6))));
  const wins = [0, 0, 0];
  for (let i = 0; i < shown; i++) { const tot = all[i].map(s => s.reduce((x, y) => x + y, 0)); wins[tot.indexOf(Math.min(...tot))]++; }
  const barW = b.w - 420, rowH = Math.min(170, (b.h - 140) / 3);
  wins.forEach((w, k) => {
    const y = b.y + 40 + k * rowH;
    text(ctx, lab[k], b.x, y + 50, { font: `700 38px ${F.body}`, color: k === 0 ? C.accent : C.ink, alpha: a * q });
    ctx.save(); ctx.globalAlpha = a * q;
    ctx.fillStyle = C.line; rrect(ctx, b.x + 280, y + 14, barW, 48, 24); ctx.fill();
    ctx.fillStyle = k === 0 ? C.accent : C.ink; if (w) { rrect(ctx, b.x + 280, y + 14, Math.max(48, barW * w / N), 48, 24); ctx.fill(); }
    ctx.restore();
    text(ctx, String(w), b.x + 280 + barW + 30, y + 54, { font: `800 46px ${F.display}`, color: k === 0 ? C.accent : C.ink, alpha: a * q });
  });
  const tl = v.tally || ((k, m) => `Yours was fastest ${k} times out of ${m}`);
  text(ctx, tl(wins[0], shown), b.x + b.w / 2, b.y + 40 + 3 * rowH + 60, { font: `800 46px ${F.display}`, align: 'center', color: C.accent, maxW: b.w, lh: 56, alpha: a * q });
}

// ---- road: home → parents and back; the car drives each leg at its speed (screen time ∝ real time),
// and each leg's time fills a bar under the road
function road(ctx, C, v, b, t0, t, a, dur) {
  const xa = b.x + 120, xb = b.x + b.w - 120, y = b.y + 230;
  const T = v.legs.map(l => v.km / l.speed), tot = T[0] + T[1];
  const tt = prog(t, t0 + .4, Math.max(2, dur * .7)) * tot;
  const leg = tt < T[0] ? 0 : 1, f = leg === 0 ? tt / T[0] : Math.min(1, (tt - T[0]) / T[1]);
  const cx = leg === 0 ? xa + (xb - xa) * f : xb - (xb - xa) * f;
  ctx.save(); ctx.globalAlpha = a;
  ctx.strokeStyle = C.ink; ctx.lineWidth = 14; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(xa, y); ctx.lineTo(xb, y); ctx.stroke();
  ctx.strokeStyle = C.surface; ctx.lineWidth = 3; ctx.setLineDash([22, 18]);
  ctx.beginPath(); ctx.moveTo(xa, y); ctx.lineTo(xb, y); ctx.stroke(); ctx.setLineDash([]);
  [xa, xb].forEach(x => {
    ctx.fillStyle = C.ink; ctx.fillRect(x - 40, y - 110, 80, 60);
    ctx.beginPath(); ctx.moveTo(x - 52, y - 108); ctx.lineTo(x, y - 156); ctx.lineTo(x + 52, y - 108); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FFC94D'; ctx.fillRect(x - 12, y - 92, 24, 24);
  });
  ctx.translate(cx, y - 44); if (leg === 1) ctx.scale(-1, 1);
  ctx.fillStyle = C.accent; rrect(ctx, -60, -20, 120, 36, 12); ctx.fill(); rrect(ctx, -30, -46, 64, 30, 10); ctx.fill();
  ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(-34, 18, 14, 0, 7); ctx.arc(34, 18, 14, 0, 7); ctx.fill();
  ctx.restore();
  text(ctx, v.from, xa, y + 60, { font: `700 34px ${F.body}`, align: 'center', color: C.ink, alpha: a });
  text(ctx, v.to, xb, y + 60, { font: `700 34px ${F.body}`, align: 'center', color: C.ink, alpha: a });
  text(ctx, v.kmLabel, (xa + xb) / 2, y - 170, { font: `800 52px ${F.display}`, align: 'center', color: C.ink, alpha: a });
  const bw = (b.w - 560) / T[0] * .9;
  v.legs.forEach((l, k) => {
    const yy = y + 150 + k * 120, on = k === 0 || tt >= T[0];
    text(ctx, l.label, b.x, yy + 40, { font: `700 40px ${F.body}`, color: k === leg ? C.accent : C.ink, alpha: a * (on ? 1 : .35) });
    const share = k === 0 ? Math.min(tt, T[0]) : Math.max(0, tt - T[0]);
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = C.line; rrect(ctx, b.x + 400, yy, bw * T[k], 50, 25); ctx.fill();
    ctx.fillStyle = k ? C.accent : C.ink; if (share > 0) { rrect(ctx, b.x + 400, yy, Math.max(50, bw * share), 50, 25); ctx.fill(); }
    ctx.restore();
    if (share >= T[k] - 1e-9) text(ctx, l.time, b.x + 400 + bw * T[k] + 24, yy + 40, { font: `700 38px ${F.mono}`, color: C.ink, alpha: a });
  });
}

// ---- bulbs: a string of n bulbs wired in series, zig-zag; they light one after another.
// dead: the bulb that burns out at share `deadAt`; the whole string goes dark right after.
// random: each bulb works with chance p (seeded): the string lights only if every one does
function bulbs(ctx, C, v, b, t0, t, a, dur) {
  const n = v.n || 100, cols = v.cols || 20, rows = Math.ceil(n / cols);
  const cw = b.w / cols, rh = Math.min(100, (b.h - 120) / rows), x0 = b.x + cw / 2, y0 = b.y + 40;
  const pos = i => { const r = Math.floor(i / cols), c = r % 2 ? cols - 1 - (i % cols) : i % cols; return [x0 + c * cw, y0 + r * rh]; };
  const lit = Math.floor(n * easeInOut(prog(t, t0 + .2, Math.min(2.4, dur * .45))));
  const dead = v.dead != null && t > t0 + dur * v.deadAt, dark = dead && t > t0 + dur * v.deadAt + .45;
  ctx.save(); ctx.globalAlpha = a;
  ctx.strokeStyle = C.muted; ctx.lineWidth = 3; ctx.beginPath();
  for (let i = 0; i < n; i++) { const [x, y] = pos(i); i ? ctx.lineTo(x, y - 22) : ctx.moveTo(x, y - 22); }
  ctx.stroke();
  for (let i = 0; i < n; i++) {
    const [x, y] = pos(i), on = i < lit && !dark && !(dead && i === v.dead);
    const col = HUES[i % 4], tw = on ? .75 + .25 * Math.sin((t - t0) * 6 + i * 1.7) : 0;
    if (on) {
      const g = ctx.createRadialGradient(x, y, 2, x, y, 38);
      g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = a * .55 * tw; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 38, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = a;
    ctx.fillStyle = on ? col : (dead && i === v.dead ? '#3A3A3A' : C.line);
    ctx.beginPath(); ctx.ellipse(x, y, 13, 18, 0, 0, 7); ctx.fill();
    ctx.fillStyle = C.muted; ctx.fillRect(x - 7, y - 25, 14, 9);
    if (dead && i === v.dead) {
      ctx.strokeStyle = C.accent; ctx.lineWidth = 6; ctx.beginPath();
      ctx.moveTo(x - 22, y - 22); ctx.lineTo(x + 22, y + 22); ctx.moveTo(x + 22, y - 22); ctx.lineTo(x - 22, y + 22); ctx.stroke();
    }
  }
  ctx.restore();
  if (v.label) text(ctx, dark && v.darkLabel ? v.darkLabel : v.label, b.x + b.w / 2, y0 + (rows - 1) * rh + 100, { font: `700 42px ${F.body}`, align: 'center',
    color: dark ? C.accent : C.ink, maxW: b.w, lh: 52, alpha: a * easeOut(prog(t, t0 + .6, .5)) });
}

// ---- strings: the article's «Switch on» many times: a row of strings, each lit only if all 100 bulbs work
function strings(ctx, C, v, b, t0, t, a, dur) {
  const N = v.N || 100, n = v.n || 100, p = v.p ?? .99, r = rng(v.seed || 99);
  if (!strings.cache) strings.cache = new Map();
  const key = `${N}-${n}-${p}-${v.seed || 99}`;
  if (!strings.cache.has(key)) strings.cache.set(key, Array.from({ length: N }, () => { let ok = true; for (let k = 0; k < n; k++) if (r() >= p) ok = false; return ok; }));
  const res = strings.cache.get(key), cols = 20, rows = Math.ceil(N / cols);
  const cw = b.w / cols, rh = Math.min(90, (b.h - 140) / rows), shown = Math.floor(N * easeInOut(prog(t, t0 + .3, Math.max(1.5, dur * .65))));
  let ok = 0;
  for (let i = 0; i < N; i++) {
    const x = b.x + (i % cols + .5) * cw, y = b.y + 40 + Math.floor(i / cols) * rh, on = i < shown;
    if (on && res[i]) ok++;
    ctx.save(); ctx.globalAlpha = a * (on ? 1 : .35);
    if (on && res[i]) {
      const g = ctx.createRadialGradient(x, y, 2, x, y, 34);
      g.addColorStop(0, HUES[i % 4]); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 34, 0, 7); ctx.fill();
    }
    ctx.fillStyle = on && res[i] ? HUES[i % 4] : on ? '#3A3A3A' : C.line;
    ctx.beginPath(); ctx.ellipse(x, y, 13, 18, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
  const lab = v.count || ((k, m) => `Lit up: ${k} of ${m}`);
  text(ctx, lab(ok, shown), b.x + b.w / 2, b.y + 40 + rows * rh + 60, { font: `800 52px ${F.display}`, align: 'center', color: C.accent, alpha: a * easeOut(prog(t, t0 + .3, .4)) });
}

// ---- votes: ten people as dots, coloured by their favourite; groups slide apart into piles
// groups: [{ n, label, col }]; stage 'all' = everyone at once; pair: [i, j] = only those two places, the rest vote too
function votes(ctx, C, v, b, t0, t, a, dur) {
  const G = v.groups, q = easeOut(prog(t, t0, .5)), sp = easeInOut(prog(t, t0 + dur * .25, 1));
  const total = G.reduce((s, g) => s + g.n, 0), colW = b.w / G.length;
  let idx = 0;
  // where each person ends up: their own group's pile, or (pair) the side of the pair they prefer
  const piles = v.pair ? v.pair : G.map((_, i) => i);
  const sideOf = v.side || (g => g);
  const count = piles.map(() => 0);
  G.forEach((g, gi) => {
    for (let k = 0; k < g.n; k++, idx++) {
      const x1 = b.x + (idx + .5) * b.w / total, y1 = b.y + 60;
      const pi = piles.indexOf(sideOf(gi)), slot = count[pi]++;
      const px = b.x + (pi + .5) * b.w / piles.length + ((slot % 4) - 1.5) * 70, py = b.y + 200 + Math.floor(slot / 4) * 80;
      const x = x1 + (px - x1) * sp, y = y1 + (py - y1) * sp;
      ctx.save(); ctx.globalAlpha = a * q; ctx.fillStyle = g.col;
      ctx.beginPath(); ctx.arc(x, y - 18, 18, 0, 7); ctx.fill(); rrect(ctx, x - 22, y + 4, 44, 40, 14); ctx.fill(); ctx.restore();
    }
  });
  piles.forEach((gi, pi) => {
    const x = b.x + (pi + .5) * b.w / piles.length;
    text(ctx, v.pileLabels?.[pi] ?? G[gi].label, x, b.y + 470, { font: `800 40px ${F.display}`, align: 'center', color: G[gi].col, maxW: b.w / piles.length - 20, lh: 46, alpha: a * sp });
    text(ctx, String(count[pi]), x, b.y + 560, { font: `800 72px ${F.display}`, align: 'center', color: C.ink, alpha: a * sp });
  });
  if (v.foot) text(ctx, v.foot, b.x + b.w / 2, b.y + b.h - 10, { font: `500 30px ${F.mono}`, align: 'center', color: C.muted, maxW: b.w, lh: 38, alpha: a * easeOut(prog(t, t0 + dur * .5, .5)) });
}

export const HOLIDAY_VIS = { santa, draws, plate, dance, queues, road, bulbs, strings, votes };
