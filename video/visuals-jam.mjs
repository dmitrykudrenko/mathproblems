// The phantom traffic jam (loop-jam.mjs, /phantom-traffic-jam/): the page's ring of 22 ordinary drivers (road-models.mjs, seed 7)
// drawn from above in the cartoon kit. The calm driver is only marked: what he does to the ring is the page's question.
import { F, clamp, prog, easeOut, text } from './lib.mjs';
import { P as CT, arcs, drawSvg } from './style/cartoon.mjs';
import { panel, box, ink, unit } from './visuals-jokes.mjs';
import { ring, human } from './road-models.mjs';

const CALM = '#2F6BFF', MUTED = '#586079';
const T = (ctx, s, x, y, size, o = {}) => text(ctx, s, x, y, { font: unit(ctx, size, o.w || 800, o.body ? F.body : F.display), align: o.align || 'center', color: o.color || CT.ink, alpha: o.alpha ?? 1 });
// the same ring (seed 7), but at 352 s car 13 becomes the page's calm driver: FollowerStopper, cruising at its own last-minute
// average + 1 km/h (phantom-traffic-jam/page.html, calmAcc). `node visuals-jam.mjs` prints the numbers the narration uses.
export const SWITCH = 352, CALM_CAR = 13;
let run = null;
export function calmRing() {
  if (run) return run;
  let s = 7, spare = null; const DT = .1, N = 22, RL = 230, CAR = 4, LAG = 2;
  const u = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  const g = () => { if (spare !== null) { const r = spare; spare = null; return r; } let a, b, r; do { a = 2 * u() - 1; b = 2 * u() - 1; r = a * a + b * b; } while (!r || r >= 1); const f = Math.sqrt(-2 * Math.log(r) / r); spare = b * f; return a * f; };
  const calm = (v, va, gap, cruise) => {
    const c = Math.min(va - v, 0), x1 = 4.5 + c * c / 3, x2 = 5.25 + c * c / 2, x3 = 6 + c * c, w = Math.min(Math.max(va, 0), cruise);
    const aim = gap <= x1 ? 0 : gap <= x2 ? w * (gap - x1) / (x2 - x1) : gap <= x3 ? w + (cruise - w) * (gap - x2) / (x3 - x2) : cruise;
    return Math.max(-3, Math.min(1.2, .6 * (aim - v)));
  };
  const v0 = ring().v0, x = new Float64Array(N), v = new Float64Array(N).fill(v0), a = new Float64Array(N), hx = [], hv = [], frames = [], own = [];
  for (let i = 0; i < N; i++) x[i] = i * RL / N + u() * .6 - .3;
  for (let k = 0; k < LAG; k++) { hx.push(x.slice()); hv.push(v.slice()); }
  for (let n = 0; n < 12000; n++) {
    frames.push({ x: x.slice(), v: v.slice() }); hx.push(x.slice()); hv.push(v.slice()); own.push(v[CALM_CAR]); if (own.length > 600) own.shift();
    const xo = hx.shift(), vo = hv.shift();
    for (let i = 0; i < N; i++) { const j = (i + 1) % N; a[i] = n * DT >= SWITCH && i === CALM_CAR ? calm(v[i], v[j], ((x[j] - x[i]) % RL + RL) % RL - CAR, own.reduce((p, q) => p + q, 0) / own.length + .3) : human(vo[i], vo[j], ((xo[j] - xo[i]) % RL + RL) % RL - CAR) + .2 * g(); }
    for (let i = 0; i < N; i++) { const nv = Math.max(0, v[i] + Math.max(a[i], -9) * DT); x[i] = (x[i] + (v[i] + nv) / 2 * DT) % RL; v[i] = nv; }
  }
  const mean = T => { let q = 0, c = 0; for (let k = Math.round(T / DT) - 150; k < Math.round(T / DT) + 150; k++) if (frames[k]) { q += frames[k].v.reduce((p, z) => p + z, 0) / N; c++; } return q / c * 3.6; };   // km/h over 30 s
  return run = { frames, mean, at: T => frames[clamp(Math.round(T / DT), 0, frames.length - 1)] };
}
const top = (ctx, c, len) => {   // a car from above, nose to the right
  box(ctx, -len / 2, -3.2, len, 6.4, 2.2, c, 1.1); ctx.fillStyle = CT.back; ctx.fillRect(len * .06, -2.2, len * .18, 4.4);
};
// phase: free (the start, smooth) | jam (the wave forms: model seconds from…to) | calm (one car marked, time almost still)
function jamring(ctx, v, t0, t, a, dur, C, tp) {
  const k = t - t0, m = ring(), cx = 120, cy = 105, R = 84;
  const s = v.phase === 'free' ? k * 5 : v.phase === 'jam' ? 225 + clamp(k / (dur * .9)) * 125 : 352 + k * .5, f = m.at(s);
  panel(ctx, C, tp, a, () => {
    ctx.strokeStyle = CT.ink; ctx.lineWidth = 23; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
    ctx.strokeStyle = CT.shade; ctx.lineWidth = 19; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
    const p = easeOut(prog(k, v.phase === 'calm' ? .5 : 0, .4));
    // the model steps at 0.1 s; between steps the cars glide with their own speed
    const lag = s - Math.round(s / m.DT) * m.DT;
    for (let i = 0; i < m.N; i++) {
      const ang = (f.x[i] + f.v[i] * lag - m.CAR / 2) / m.R * Math.PI * 2 - Math.PI / 2, calm = v.phase === 'calm' && i === v.car, kmh = f.v[i] * 3.6;
      ctx.save(); ctx.translate(cx + Math.cos(ang) * R, cy + Math.sin(ang) * R); ctx.rotate(ang + Math.PI / 2);
      if (calm && p > 0) { const q = 1 + .12 * Math.sin(k * 5); ctx.strokeStyle = CALM; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(0, 0, 11.5 * q * p, 0, 7); ctx.stroke(); }
      top(ctx, calm && p > .5 ? CALM : kmh < 5 ? CT.brk : kmh < 18 ? CT.focus : CT.white, 9.6); ctx.restore();
    }
    const still = f.v.filter(z => z * 3.6 < 5).length;
    if (v.phase === 'free') { T(ctx, '22', cx, cy + 6, 34); T(ctx, v.label, cx, cy + 24, 10, { body: 1, w: 600, color: MUTED }); }
    if (v.phase === 'jam') { T(ctx, String(still), cx, cy + 6, 34, { color: still ? CT.brk : CT.ink }); T(ctx, v.label, cx, cy + 24, 10, { body: 1, w: 600, color: MUTED }); }
    if (v.phase === 'calm') { ctx.save(); ctx.globalAlpha *= p; ctx.translate(cx, cy - 4); ctx.scale(2.6, 2.6); top(ctx, CALM, 13); ctx.restore(); T(ctx, v.label, cx, cy + 26, 10, { alpha: p }); }
  });
}
// the page's column: the first driver eases off a little, the slowest speed of every 20th car behind
function brake(ctx, v, t0, t, a, dur, C, tp) {
  const k = t - t0, B = 168, H = 118;
  panel(ctx, C, tp, a, () => {
    ink(ctx, 2); ctx.beginPath(); ctx.moveTo(14, B); ctx.lineTo(226, B); ctx.stroke();
    v.cars.forEach(([n, kmh], i) => {
      const x = 36 + i * 42, p = easeOut(prog(k, .3 + i * dur * .13, .45)), h = H * kmh / 29 * p + H * (1 - p); if (k < .1 + i * .05) return;
      if (h > 1) box(ctx, x - 13, B - h, 26, h, 2, p > .95 ? (kmh < 12 ? CT.brk : kmh < 18 ? CT.focus : CT.white) : CT.white, 1.8);
      T(ctx, String(kmh), x, B - h - 7, 13, { alpha: p, color: kmh ? CT.ink : CT.brk });
      T(ctx, n, x, B + 15, 9.5, { body: 1, w: 700, color: MUTED });
    });
    T(ctx, v.axis, 120, 20, 10, { body: 1, w: 700 }); T(ctx, v.x, 120, B + 31, 9, { body: 1, w: 600, color: MUTED });
  });
}
// the answer: the same ring 0, 3, 6 and 10 minutes after one driver turns calm, each moment played four times faster than life
const JUMPS = [0, 3, 6, 10];
function solve(ctx, v, t0, t, a, dur, C, tp) {
  const k = t - t0, r = calmRing(), cx = 120, cy = 105, R = 84, one = dur * .8 / 4, i = clamp(Math.floor(k / one), 0, 3), T0 = SWITCH + JUMPS[i] * 60, s = T0 + (k - i * one) * 4, f = r.at(s), lag = s - Math.round(s / .1) * .1;
  panel(ctx, C, tp, a, () => {
    ctx.strokeStyle = CT.ink; ctx.lineWidth = 23; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
    ctx.strokeStyle = CT.shade; ctx.lineWidth = 19; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
    for (let j = 0; j < 22; j++) {
      const ang = (f.x[j] + f.v[j] * lag - 2) / 230 * Math.PI * 2 - Math.PI / 2, kmh = f.v[j] * 3.6, calm = j === CALM_CAR;
      ctx.save(); ctx.translate(cx + Math.cos(ang) * R, cy + Math.sin(ang) * R); ctx.rotate(ang + Math.PI / 2);
      if (calm) { ctx.strokeStyle = CALM; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.stroke(); }
      top(ctx, calm ? CALM : kmh < 5 ? CT.brk : kmh < 18 ? CT.focus : CT.white, 9.6); ctx.restore();
    }
    const b = 1 + .25 * Math.exp(-(k - i * one) * 7);
    T(ctx, `${JUMPS[i]} ${v.min}`, cx, cy - 26, 11, { body: 1, w: 700, color: MUTED }); T(ctx, String(Math.round(r.mean(T0))), cx, cy + 13, 36 * b); T(ctx, v.kmh, cx, cy + 32, 11, { body: 1, w: 700, color: MUTED });
  });
}
// why it works: ahead they jerk, the gap in front of the calm car swallows it, behind him everyone rolls evenly (a sketch, no numbers)
function gap(ctx, v, t0, t, a, dur, C, tp) {
  const k = t - t0, y = 104;
  panel(ctx, C, tp, a, () => {
    ctx.fillStyle = CT.shade; ctx.fillRect(-5, y - 24, 250, 48); ink(ctx, 2.4); for (const d of [-24, 24]) { ctx.beginPath(); ctx.moveTo(-5, y + d); ctx.lineTo(245, y + d); ctx.stroke(); }
    const car = (x, c) => { ctx.save(); ctx.translate(x, y); ctx.scale(2.5, 2.5); top(ctx, c, 10.4); ctx.restore(); };
    for (const x of [16, 52]) car(x, CT.white); car(88, CALM);
    const lead = i => 166 + i * 33 + [13, 9, 5][i] * Math.sin(k * 2.6 - i * .7), sp = i => Math.cos(k * 2.6 - i * .7);
    for (let i = 2; i >= 0; i--) car(lead(i), sp(i) < -.3 ? CT.brk : sp(i) < .3 ? CT.focus : CT.white);
    const x1 = 104, x2 = lead(0) - 16, m = (x1 + x2) / 2;
    ctx.strokeStyle = CALM; ctx.lineWidth = 3; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x1, y + 40); ctx.lineTo(x2, y + 40);
    for (const [x, d] of [[x1, 1], [x2, -1]]) { ctx.moveTo(x + 6 * d, y + 34); ctx.lineTo(x, y + 40); ctx.lineTo(x + 6 * d, y + 46); } ctx.stroke();
    T(ctx, v.gap, m, y + 62, 12); T(ctx, v.behind, 46, y - 36, 10.5, { body: 1, w: 700 }); T(ctx, v.ahead, 196, y - 36, 10.5, { body: 1, w: 700, color: CT.brk });
  });
}
export const JAM_VISUALS = { jamring, brake, solve, gap };
if (process.argv[1]?.endsWith('visuals-jam.mjs')) { const r = calmRing(); for (let m = -1; m <= 13; m++) { const T = SWITCH + m * 60; console.log(`${m} min after the switch: mean ${r.mean(T).toFixed(1)} km/h, barely moving ${r.at(T).v.filter(z => z * 3.6 < 5).length}`); } }
