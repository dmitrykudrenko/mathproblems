// The first seconds of a loop short, a different one for every video: a full-frame gag that is already moving on frame 0,
// each from its own camera (close-up and zoom out, low angle, side chase, foreground). `loop: { hook: '<name>', cover: s }`.
// hook(ctx, t, D): 270×480 units; t < 0 is the wind-up, played as the last half second of the short, so the end runs into the start.
import { clamp, prog, easeOut, easeInOut } from './lib.mjs';
import { P as CT, hero, drawSvg } from './style/cartoon.mjs';
import { paper, ink, box, head } from './visuals-jokes.mjs';
import { target, arrow, nail, coin, car, house, bus, cup, disc, at } from './visuals-loop.mjs';

const lerp = (p, q, k) => p + (q - p) * k;
const shake = (ctx, k, amp) => { if (k > 0 && k < .5) ctx.translate(Math.sin(k * 70) * amp * Math.exp(-k * 9), Math.cos(k * 83) * amp * Math.exp(-k * 9)); };
const blindfold = (ctx, x, y, s) => at(ctx, x, y, s, () => {   // over the glasses, knot at the back; (x, y) are his feet
  ctx.fillStyle = CT.ink; ctx.beginPath(); ctx.moveTo(-16.4, -89); ctx.quadraticCurveTo(2, -92, 18, -89.6); ctx.lineTo(18.2, -79.4); ctx.quadraticCurveTo(2, -78, -16.2, -80); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-15, -85); ctx.lineTo(-27, -92); ctx.lineTo(-24, -85); ctx.lineTo(-29, -79); ctx.closePath(); ctx.fill();
});

// 1. close on one bullseye as the arrow hits; the camera flies back: twelve targets, twelve hits, and he is blindfolded
const T12 = [[50, 150], [135, 150], [220, 150], [50, 224], [135, 224], [220, 224], [50, 298], [135, 298], [220, 298], [152, 366], [222, 366], [196, 428]];
const ORDER = [5, 0, 7, 9, 2, 3, 11, 8, 1, 10, 6];
function archer(ctx, t) {
  const HIT = .12, z = lerp(5.6, 1, easeInOut(clamp((t - .5) / .6))), m = (1 - 1 / z) / (1 - 1 / 5.6), [ax, ay] = T12[4];
  ctx.translate(135, 240); shake(ctx, t - HIT, 7); ctx.scale(z, z); ctx.translate(-lerp(135, ax, m), -lerp(240, ay, m));
  for (let i = 0; i < 12; i++) box(ctx, -40, 118 + i * 30, 350, 30, 0, CT.back, 1.4);
  ctx.fillStyle = CT.tint; ctx.save(); ctx.translate(0, 456); ctx.fillStyle = CT.white; ctx.fillRect(-40, 0, 350, 60); ink(ctx, 2); ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(310, 0); ctx.stroke(); ctx.restore();
  T12.forEach(([x, y]) => target(ctx, x, y, 27));
  const p = clamp((t + .2) / (HIT + .2));
  if (t > -.2) arrow(ctx, ax - 34 * (1 - p), ay + 12 * (1 - p) + (t > HIT ? Math.sin((t - HIT) * 70) * 1.6 * Math.exp(-(t - HIT) * 10) : 0), 1.5);
  ORDER.forEach((j, i) => { const h = 1.05 + i * .15, q = clamp((t - h) / .07); if (q > 0) arrow(ctx, T12[j][0] - 26 * (1 - q), T12[j][1] + 9 * (1 - q), 1.5); });
  drawSvg(ctx, hero({ x: 62, y: 462, s: 1.2, who: 'avg', prop: false, arms: 'point', face: 'smile' })); blindfold(ctx, 62, 462, 1.2);
  const hx = 62 + 43, hy = 462 - 85; ink(ctx, 2.8); ctx.beginPath(); ctx.arc(hx - 11, hy, 31, -1.15, 1.15); ctx.stroke(); ink(ctx, 1); ctx.beginPath(); ctx.moveTo(hx + 1.7, hy - 28.3); ctx.lineTo(hx + 1.7, hy + 28.3); ctx.stroke();
}
// 2. low angle: a nail as tall as a house slams down next to him; then the bonus drops into the frame
const PAY = [[104, 19], [24, 17], [84, 16], [122, 15], [44, 18], [100, 15]];
function giantNail(ctx, t) {
  const LAND = .16, GY = 424, p = clamp((t + .5) / (LAND + .5)), y = lerp(-330, 0, p * p), k = t - LAND;
  shake(ctx, k, 9);
  nail(ctx, 178, GY + 26 - 150 + y, 300, 50);
  ctx.fillStyle = CT.shade; ctx.fillRect(-20, GY, 310, 80); ink(ctx, 2.6); ctx.beginPath(); ctx.moveTo(-20, GY); ctx.lineTo(290, GY); ctx.stroke();
  if (k > 0) {
    const c = easeOut(clamp(k / .15)); ctx.lineWidth = 2;
    for (const [dx, pts] of [[-24, [[-16, 8], [-24, 24], [-46, 34]]], [22, [[14, 10], [20, 28], [44, 38]]], [0, [[-6, 14], [4, 26], [-4, 46]]]]) { ctx.beginPath(); ctx.moveTo(178 + dx, GY); pts.forEach(([a, b]) => ctx.lineTo(178 + dx + a * c, GY + b * c)); ctx.stroke(); }
    if (k < .7) for (let i = 0; i < 8; i++) { const s = i < 4 ? -1 : 1, q = easeOut(k / .7), r = (5 + (i % 4) * 2) * (1 - q); if (r > .5) disc(ctx, 178 + s * (30 + q * (24 + (i % 4) * 16)), GY - 6 - q * (8 + (i % 4) * 12), r, CT.white, 1.4); }
  }
  const jump = k > 0 && k < .45 ? Math.sin(k / .45 * Math.PI) * 26 : 0, happy = t > 1.15;
  drawSvg(ctx, hero({ x: 62, y: GY + 10 - jump, s: 1.25, who: 'avg', prop: false, arms: happy ? 'point' : 'up', face: happy ? 'smile' : 'shock' }));
  PAY.forEach(([x, r], i) => {   // the bonus: coins rain down at his feet
    const t0 = .9 + i * .2, q = clamp((t - t0) / .3), b = t - t0 - .3; if (q <= 0) return;
    coin(ctx, x, lerp(-40, GY + 14 - r, q * q) - (b > 0 ? Math.abs(Math.sin(b * 10)) * 20 * Math.exp(-b * 5) : 0), r);
  });
}
// 3. side chase: his own house has grown legs and is gaining on the car
function chase(ctx, t) {
  const Y = 356, v = t * 260, near = easeInOut(clamp((t + .5) / 3));
  ink(ctx, 1.6);
  for (let i = 0; i < 5; i++) { const x = 300 - ((v * .35 + i * 84) % 420 + 420) % 420 + 20; ctx.fillStyle = CT.white; ctx.beginPath(); ctx.moveTo(x, 262); ctx.lineTo(x, 238); ctx.stroke(); ctx.beginPath(); ctx.arc(x, 224, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0, 262); ctx.lineTo(270, 262); ctx.stroke();
  ctx.fillStyle = CT.shade; ctx.fillRect(0, Y - 14, 270, 62); ink(ctx, 2.4); for (const y of [Y - 14, Y + 48]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(270, y); ctx.stroke(); }
  ctx.fillStyle = CT.white; for (let i = -1; i < 5; i++) ctx.fillRect(i * 78 - ((v % 78) + 78) % 78 + 78, Y + 29, 40, 5);
  const hx = lerp(34, 66, near), run = t * 15, hop = Math.abs(Math.sin(run)) * 12;
  for (const s of [-1, 1]) {   // the legs of the house
    const a = Math.sin(run) * s * .75, kx = hx + s * 12 + Math.sin(a) * 26, ky = Y - 46 - hop + Math.cos(a) * 26, fx = kx + Math.sin(a - .5) * 24, fy = Math.min(Y + 4, ky + 24);
    for (const [w, c] of [[11, CT.ink], [7, CT.white]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(hx + s * 12, Y - 50 - hop); ctx.lineTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke(); }
    ctx.fillStyle = CT.ink; ctx.beginPath(); ctx.ellipse(fx + 6, fy + 2, 11, 5, a * .3, 0, Math.PI * 2); ctx.fill();
  }
  at(ctx, hx, Y - 46 - hop, 1.5, () => house(ctx, 0, 0, 1), .07 + Math.sin(run * 2) * .05);
  const cx = 196 + Math.sin(t * 5) * 4, cy = Y + 6 - Math.abs(Math.sin(t * 19)) * 3;
  car(ctx, cx, cy, 1.42, false, v / 12);
  head(ctx, cx - 14, cy - 50, .92, { who: 'avg', dir: -1, face: 'shock', prop: false });
  ink(ctx, 2); for (let i = 0; i < 3; i++) { const x = cx - 74 - ((v * 1.3 + i * 40) % 60 + 60) % 60 * .5; ctx.globalAlpha = .6; ctx.beginPath(); ctx.moveTo(x, cy - 16 - i * 13); ctx.lineTo(x - 18, cy - 16 - i * 13); ctx.stroke(); } ctx.globalAlpha = 1;
}
// 4. up close: the cup goes up and a bus slams in; the cup goes down and the bus is gone; up again…
function remote(ctx, t, D) {
  const B = 252, ups = [[-.12, D * .47], [D * .93, 99]], on = ups.some(([a, b]) => t >= a && t < b);
  ctx.fillStyle = CT.shade; ctx.fillRect(0, B - 10, 270, 300); ink(ctx, 2.4); ctx.beginPath(); ctx.moveTo(0, B - 10); ctx.lineTo(270, B - 10); ctx.stroke();
  let bx = null, sq = 0;
  for (const [a, b] of ups) { if (t >= a && t < b) { const p = clamp((t - a - .02) / .24); bx = lerp(-150, 138, easeOut(p)); sq = p >= 1 ? Math.exp(-(t - a - .26) * 9) * Math.cos((t - a - .26) * 26) * .06 : 0; } else if (t >= b && t < b + .45) bx = lerp(138, 440, clamp((t - b - .05) / .3) ** 2); }
  if (bx !== null) at(ctx, bx, B + 6, 2.15, () => { ctx.transform(1 + sq, 0, sq * .8, 1 - sq, 0, 0); bus(ctx, 0, 0, 1, bx / 18); });
  const x = 88, y = 502, s = 2.35;
  drawSvg(ctx, hero({ x, y, s, who: 'avg', prop: false, arms: on ? 'up' : 'down', face: on ? 'smile' : 'calm' }));
  if (on) cup(ctx, x + 27 * s + 3, y - 93 * s, 2.5); else cup(ctx, x + 21 * s + 4, y - 26 * s, 2.5);
}

export const HOOKS = {
  archer: { draw: archer, cues: () => [[.1, 'thud'], ...ORDER.map((_, i) => [1.08 + i * .15, 'thud', 1])] },
  nail: { draw: giantNail, cues: () => [[.12, 'thud'], [.14, 'thud'], [1.2, 'chime'], ...PAY.slice(1).map((_, i) => [1.4 + i * .2, 'pop', 4 + i])] },
  chase: { draw: chase, cues: D => Array.from({ length: Math.floor(D / .21) }, (_, i) => [i * .21, 'thud', 2]) },
  remote: { draw: remote, cues: D => [[.02, 'whoosh'], [.14, 'beep', 1], [D * .47, 'whoosh'], [D * .93, 'beep', 1]] },
};
export function drawHook(ctx, o, t, D) {
  ctx.save(); ctx.scale(4, 4); paper(ctx, o.tint, 270, 480); HOOKS[o.hook].draw(ctx, t, D); ctx.restore();
}
export { blindfold };
