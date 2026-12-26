// Pictures for the shorts told like «Own bomb» in the other series (loop-*.mjs): archer, nail, move, bus.
// Same kit and signature as visuals-jokes.mjs. Never the page's answer.
import { F, clamp, prog, easeOut, easeInOut, rng, text } from './lib.mjs';
import { P as CT, hero, marker, arcs, drawSvg } from './style/cartoon.mjs';
import { blindfold } from './hooks.mjs';
import { panel, floor, bubble, head, box, ink, unit } from './visuals-jokes.mjs';

const lerp = (p, q, k) => p + (q - p) * k, PW = 240, FL = 190, MUTED = '#586079';
const T = (ctx, s, x, y, size, o = {}) => text(ctx, s, x, y, { font: unit(ctx, size, o.w || 800, o.body ? F.body : F.display), align: o.align || 'center', color: o.color || CT.ink, alpha: o.alpha ?? 1, ...(o.maxW && { maxW: o.maxW, lh: o.lh || size * 1.25 }) });
const say = (ctx, s, x, y, tx, ty, p, size = 11) => {   // a balloon that fits its words, its tail at the speaker
  if (p <= 0) return;
  ctx.save(); ctx.globalAlpha *= p; ctx.font = unit(ctx, size, 800, F.display);
  const w = ctx.measureText(s).width + 20; x = clamp(x, 6, PW - w - 6);
  bubble(ctx, x, y, w, 28, tx, ty); T(ctx, s, x + w / 2, y + 18, size); ctx.restore();
};
export const at = (ctx, x, y, s, f, rot = 0) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); f(); ctx.restore(); };
const pen = (ctx, pts, w = 2.6) => { ctx.strokeStyle = CT.brk; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
export const disc = (ctx, x, y, r, c, lw = 0) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); if (lw) { ink(ctx, lw); ctx.stroke(); } };


// ---- the archer: shoots at a bare fence, then paints a target around every arrow
export function target(ctx, x, y, r) { disc(ctx, x, y, r, CT.white, 1.8); disc(ctx, x, y, r * .7, CT.brk); disc(ctx, x, y, r * .42, CT.white); disc(ctx, x, y, r * .18, CT.brk); }
export function arrow(ctx, x, y, s = 1) {   // its tip in the board at (x, y), the shaft towards us
  at(ctx, x, y, s, () => {
    ink(ctx, 1.8); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-20, 7); ctx.stroke();
    ctx.fillStyle = CT.focus; ink(ctx, 1);
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-14, 5); ctx.lineTo(-17, 6 + d * 4.4); ctx.lineTo(-24, 8.4 + d * 4.4); ctx.lineTo(-20, 7); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  });
}
const HITS = [[116, 64], [158, 56], [206, 64], [134, 108], [174, 100]];
function fence(ctx) {
  for (const x of [104, 218]) box(ctx, x, 44, 8, FL - 44, 1, CT.shade, 1.6);
  for (let i = 0; i < 4; i++) box(ctx, 92, 36 + i * 25, 142, 24, 2, CT.back, 1.6);
}
function archer(ctx, v, t0, t, a, dur, C, top) {
  const k = t - t0, ph = v.phase;
  panel(ctx, C, top, a, () => {
    floor(ctx, FL); fence(ctx);
    const n = HITS.length, x = 44;
    if (ph === 'shoot') {
      const T1 = Math.max(.3, (dur - .7) / n), hand = [x + 36, FL - 71];
      HITS.forEach(([hx, hy], i) => {
        const p = clamp((k - .2 - i * T1) / .16); if (p <= 0) return;
        const wob = p >= 1 ? Math.sin((k - .36 - i * T1) * 60) * Math.exp(-(k - .36 - i * T1) * 12) : 0;
        arrow(ctx, lerp(hand[0], hx, p), lerp(hand[1], hy, p) + wob);
      });
      drawSvg(ctx, hero({ x, y: FL, who: 'avg', prop: false, arms: 'point', face: 'smile' })); blindfold(ctx, x, FL, 1);
      ink(ctx, 2.4); ctx.beginPath(); ctx.arc(hand[0] - 9, hand[1], 26, -1.15, 1.15); ctx.stroke();
      const pull = (k - .2) / T1 % 1, q = pull > .4 && k < .2 + n * T1 ? (pull - .4) * 12 : 0;
      ink(ctx, 1); ctx.beginPath(); ctx.moveTo(hand[0] + 1.6, hand[1] - 23.7); ctx.lineTo(hand[0] + 1.6 - q, hand[1]); ctx.lineTo(hand[0] + 1.6, hand[1] + 23.7); ctx.stroke();
      return;
    }
    const T1 = Math.max(.5, (dur - .5) / n), paint = ph === 'paint';
    HITS.forEach(([hx, hy], i) => {
      const p = paint ? clamp((k - .2 - i * T1) / (T1 * .8)) : 1;
      if (p >= 1) target(ctx, hx, hy, 17);
      else if (p > 0) { ctx.strokeStyle = CT.brk; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(hx, hy, 15, -2.4, -2.4 + p * Math.PI * 2); ctx.stroke(); }
      arrow(ctx, hx, hy);
    });
    if (paint) {
      const i = clamp(Math.floor((k - .2) / T1), 0, n - 1), p = clamp((k - .2 - i * T1) / (T1 * .8)), [hx, hy] = HITS[i], an = -2.4 + p * Math.PI * 2;
      const bx = hx + Math.cos(an) * 15, by = hy + Math.sin(an) * 15;
      drawSvg(ctx, hero({ x: 40, y: FL, who: 'avg', prop: false, arms: 'point', face: 'calm' }));
      ink(ctx, 2.2); ctx.beginPath(); ctx.moveTo(76, FL - 71); ctx.lineTo(bx, by); ctx.stroke(); disc(ctx, bx, by, 3.4, CT.brk, 1.2);
      box(ctx, 66, FL - 17, 18, 17, 2); ctx.fillStyle = CT.brk; ctx.fillRect(67.5, FL - 15.5, 15, 4);
      return;
    }
    const again = ph === 'again';
    drawSvg(ctx, hero({ x: 46, y: FL, who: 'avg', prop: false, arms: again ? 'up' : 'down', face: 'smile' }));
    drawSvg(ctx, hero({ x: 212, y: FL + 6, s: .86, who: 'nb', dir: -1, face: again ? 'think' : 'shock' }));
    if (again) say(ctx, v.line, 8, 4, 50, 78, easeOut(prog(k, .15, .25)));
  });
}
// a dead salmon in a brain scanner looks at a photo of a person; a few spots light up
function salmon(ctx, v, t0, t, a, dur, C, top) {
  const k = t - t0, lit = k > dur * .55;
  panel(ctx, C, top, a, () => {
    floor(ctx, FL);
    disc(ctx, 92, 104, 62, CT.white, 2); ctx.fillStyle = CT.shade; ctx.beginPath(); ctx.arc(92, 104, 60, -.9, .9); ctx.arc(92, 104, 53, .9, -.9, true); ctx.fill();
    disc(ctx, 92, 104, 42, CT.back, 2); box(ctx, 62, 164, 60, FL - 164, 2);
    const fx = lerp(20, 88, easeInOut(clamp(k / 1.2)));
    box(ctx, -6, 122, 152, 8, 3);
    at(ctx, fx, 110, 1, () => {
      ctx.fillStyle = CT.white; ink(ctx, 1.8);
      ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(-50, -12); ctx.lineTo(-46, 0); ctx.lineTo(-50, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-6, -11); ctx.lineTo(4, -19); ctx.lineTo(12, -11); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-36, 0); ctx.quadraticCurveTo(0, -24, 42, -2); ctx.quadraticCurveTo(46, 1, 40, 3); ctx.quadraticCurveTo(0, 22, -36, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(14, 0, 10, -1.1, 1.1); ctx.stroke();
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(30, -4 - 2.4 * d); ctx.lineTo(35, -4 + 2.4 * d); ctx.stroke(); }
      if (lit) [[27, 3], [31, 4.6], [28.4, 6.6]].forEach(([x, y], i) => disc(ctx, x, y, 2.2 + Math.sin(k * 9 + i * 2) * .5, CT.brk));
    });
    const p = easeOut(prog(k, 1, .3));   // the photo
    if (p > 0) { ctx.save(); ctx.globalAlpha *= p; box(ctx, 172, 16, 50, 56, 2); ctx.fillStyle = CT.back; ctx.fillRect(177, 21, 40, 40); head(ctx, 197, 43, .85, { who: 'guest', hair: 'beard', face: 'smile', dir: -1 }); ctx.restore(); }
    drawSvg(ctx, hero({ x: 200, y: FL + 8, s: .96, who: 'guest', hair: 'curly', dir: -1, face: lit ? 'shock' : 'calm', arms: lit ? 'up' : 'down' }));
  });
}
// the rule: target first, then the arrow
function first(ctx, v, t0, t, a, dur, C, top) {
  const k = t - t0;
  panel(ctx, C, top, a, () => {
    ink(ctx, 1.4); ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(120, 16); ctx.lineTo(120, 194); ctx.stroke(); ctx.setLineDash([]);
    [[62, 0], [178, 1]].forEach(([x, good]) => {
      const s = .3 + good * dur * .4, tp = easeOut(prog(k, s + (good ? 0 : .5), .3)), ap = easeOut(prog(k, s + (good ? .5 : 0), .2)), m = easeOut(prog(k, s + 1, .3));
      if (tp > 0) target(ctx, x, 82, 36 * tp);
      if (ap > 0) { ctx.save(); ctx.globalAlpha *= ap; arrow(ctx, x - 30 * (1 - ap) + (good ? 4 : 0), 82, 1.7); ctx.restore(); }
      T(ctx, v.tags[good], x, 140, 11, { alpha: tp, maxW: 104 });
      if (m > 0) {
        if (good) { ink(ctx, 4); ctx.beginPath(); ctx.moveTo(x - 11, 176); ctx.lineTo(x - 3, 184); ctx.lineTo(x + 13, 166); ctx.stroke(); }
        else { pen(ctx, [[x - 9, 167], [x + 9, 185]], 4); pen(ctx, [[x + 9, 167], [x - 9, 185]], 4); }
      }
    });
  });
}

// ---- the nail works: a bonus per nail, then a bonus for weight
export function nail(ctx, x, y, len, w, rot = 0) {   // centre (x, y), head up
  at(ctx, x, y, 1, () => {
    const h = len / 2; ctx.fillStyle = CT.white; ink(ctx, Math.max(1, Math.min(2, w / 4)));
    ctx.beginPath(); ctx.moveTo(-w / 2, -h); ctx.lineTo(w / 2, -h); ctx.lineTo(w / 2, h - w * 1.3); ctx.lineTo(0, h); ctx.lineTo(-w / 2, h - w * 1.3); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = CT.shade; ctx.fillRect(w * .16, -h + 1, w * .24, len - w * 1.6);
    box(ctx, -w * 1.15, -h - w * .35, w * 2.3, w * .7, w * .2, CT.white, ctx.lineWidth);
  }, rot);
}
export const coin = (ctx, x, y, r) => { disc(ctx, x, y, r, CT.focus, 1.8); ink(ctx, 1); ctx.beginPath(); ctx.arc(x, y, r * .68, 0, Math.PI * 2); ctx.stroke(); T(ctx, '$', x, y + r * .36, r); };
const weight = (ctx, x, y, s, kg) => at(ctx, x, y, s, () => { ink(ctx, 2); ctx.beginPath(); ctx.arc(0, -13, 5, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = CT.white; ctx.beginPath(); ctx.moveTo(-9, -9); ctx.lineTo(9, -9); ctx.lineTo(14, 13); ctx.lineTo(-14, 13); ctx.closePath(); ctx.fill(); ctx.stroke(); T(ctx, kg, 0, 7, 9); });
function nails(ctx, v, t0, t, a, dur, C, top) {
  const k = t - t0, ph = v.phase;
  panel(ctx, C, top, a, () => {
    floor(ctx, FL);
    if (ph === 'giant') {
      const p = easeOut(clamp(k / 1.1)), dx = 250 * (1 - p), done = easeOut(prog(k, Math.max(1.4, dur * .6), .25));
      drawSvg(ctx, hero({ x: 206, y: 150, s: .8, who: 'guest', hair: 'beard', dir: -1, face: p > .5 ? 'shock' : 'calm', arms: p > .7 ? 'up' : 'down' }));
      drawSvg(ctx, hero({ x: 44, y: 150, s: .8, who: 'avg', prop: false, face: 'smile', arms: done > 0 ? 'point' : 'down' }));
      nail(ctx, 114 + dx, 146, 190, 34, Math.PI / 2);
      box(ctx, 18 + dx, 164, 196, 8, 2);
      for (const x of [44, 122, 192]) { disc(ctx, x + dx, 179, 10, CT.white, 2); disc(ctx, x + dx, 179, 2.4, CT.ink); at(ctx, x + dx, 179, 1, () => { ink(ctx, 1.2); ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.moveTo(0, -8); ctx.lineTo(0, 8); ctx.stroke(); }, -dx / 10); }
      say(ctx, v.line, 14, 14, 50, 62, done, 13);
      return;
    }
    const tiny = ph === 'tiny';
    drawSvg(ctx, hero({ x: 46, y: FL, who: 'avg', prop: false, face: 'smile', arms: tiny ? 'point' : 'down' }));
    drawSvg(ctx, hero({ x: 194, y: FL, who: 'guest', hair: 'beard', dir: -1, face: tiny && k > dur * .5 ? 'shock' : 'calm', arms: tiny ? 'down' : 'point' }));
    if (tiny) {
      const R = rng(41), n = Math.floor(clamp(k / (dur * .5)) * 420);
      for (let i = 0; i < n; i++) {
        const u = (R() + R() + R()) / 3 * 2 - 1, h = (1 - Math.abs(u)) * 46, x = 120 + u * 44, y = FL - 2 - R() * h, r = R() * 3.1;
        ink(ctx, .9); ctx.beginPath(); ctx.moveTo(x - Math.cos(r) * 2.6, y - Math.sin(r) * 2.6); ctx.lineTo(x + Math.cos(r) * 2.6, y + Math.sin(r) * 2.6); ctx.stroke();
      }
      const p = easeOut(prog(k, dur * .5, .3));
      if (p > 0) { ctx.save(); ctx.globalAlpha *= p; ink(ctx, 5); ctx.beginPath(); ctx.moveTo(136, 78); ctx.lineTo(150, 98); ctx.stroke(); disc(ctx, 120, 54, 28, CT.white, 2.4); for (const [x, r] of [[110, .3], [121, -.2], [131, .5]]) nail(ctx, x, 55, 20, 3, r); ctx.restore(); }
      return;
    }
    const p = easeOut(prog(k, .5, .25)); if (p <= 0) return;
    ctx.save(); ctx.globalAlpha *= p; bubble(ctx, 76, 10, 124, 56, 186, 80);
    if (ph === 'count') nail(ctx, 106, 38, 34, 6); else weight(ctx, 106, 40, 1.1, v.kg);
    T(ctx, '=', 136, 45, 18); coin(ctx, 170, 38, 15); ctx.restore();
  });
}
// Hanoi, 1902: tails handed in on two days, the piles in proportion (page: 7,442 on 19 May, 20,114 on 12 June)
function tails(ctx, v, t0, t, a, dur, C, top) {
  const k = t - t0, R = rng(1902), N = [7442, 20114], per = 180;
  panel(ctx, C, top, a, () => {
    floor(ctx, 158);
    [[62, 0], [172, 1]].forEach(([cx, i]) => {
      const n = Math.round(N[i] / per), p = clamp((k - .3 - i * dur * .35) / (dur * .35)), cols = 13;
      for (let j = 0; j < n; j++) {
        const x = cx + ((j % cols) - (cols - 1) / 2) * 6.6 + (R() - .5) * 3, y = 154 - Math.floor(j / cols) * 12 + (R() - .5) * 3, d = R() > .5 ? 1 : -1;
        if (j >= n * p) continue;
        ctx.strokeStyle = CT.ink; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 6 * d, y); ctx.bezierCurveTo(x - 2 * d, y - 9, x + 2 * d, y + 5, x + 7 * d, y - 4); ctx.stroke();
        ctx.strokeStyle = CT.white; ctx.lineWidth = 1.5; ctx.stroke();
      }
      const m = clamp(p * 4);
      if (i && m > 0) { ctx.save(); ctx.globalAlpha *= m; drawSvg(ctx, marker(cx - 40, 164, 80, 17)); ctx.restore(); }
      T(ctx, v.n[i], cx, 178, 14, { alpha: m }); T(ctx, v.days[i], cx, 194, 9, { alpha: m, body: 1, w: 600, color: MUTED });
    });
    at(ctx, 62, 74, 1.5, () => rat(ctx));
  });
}
function rat(ctx) {   // side view, the tail is the point
  ctx.fillStyle = CT.white; ink(ctx, 1.4);
  ctx.beginPath(); ctx.moveTo(-15, -3); ctx.bezierCurveTo(-26, -4, -22, -18, -31, -15); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(22, -3); ctx.quadraticCurveTo(12, -13, 4, -13); ctx.quadraticCurveTo(-14, -15, -16, -1); ctx.quadraticCurveTo(0, 2, 22, -3); ctx.closePath(); ctx.fill(); ctx.stroke();
  disc(ctx, 8, -12, 3.6, CT.back, 1.2); disc(ctx, 14.6, -6.6, .9, CT.ink); disc(ctx, 22, -3.4, 1.1, CT.ink);
  for (const x of [-9, 6]) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 3, 2); ctx.stroke(); }
}
// the page's toy model: the bonus g pushes the report to 10 + 2g and the real result down to 10 − g
function gauge(ctx, v, t0, t, a, dur, C, top) {
  const k = t - t0, X0 = 30, X1 = 176, Y = u => 176 - u * 7.4, p = easeInOut(clamp((k - .3) / (dur * .5))), g = 5 * p, X = lerp(X0, X1, p);
  panel(ctx, C, top, a, () => {
    ink(ctx, 2); ctx.beginPath(); ctx.moveTo(X0, 18); ctx.lineTo(X0, 176); ctx.lineTo(X1 + 8, 176); ctx.stroke();
    T(ctx, v.axis, (X0 + X1) / 2 - 4, 193, 8.5, { body: 1, w: 600, color: MUTED });
    ctx.lineCap = 'round'; ctx.lineWidth = 7; ctx.strokeStyle = CT.focus; ctx.beginPath(); ctx.moveTo(X0, Y(10)); ctx.lineTo(X, Y(10 + 2 * g)); ctx.stroke();
    ink(ctx, 2.6); ctx.beginPath(); ctx.moveTo(X0, Y(10)); ctx.lineTo(X, Y(10 + 2 * g)); ctx.stroke();
    pen(ctx, [[X0, Y(10)], [X, Y(10 - g)]], 3);
    const q = clamp(p * 2 - .6);
    T(ctx, v.up, 48, 34, 12, { align: 'left', alpha: q }); T(ctx, v.down, 40, 166, 10, { align: 'left', color: CT.brk, alpha: q });
    drawSvg(ctx, hero({ x: 208, y: 200, s: .9, who: 'avg', dir: -1, face: k > dur * .55 ? 'think' : 'smile', arms: k > dur * .55 ? 'chin' : 'down', prop: false }));
  });
}

// ---- the move: «most accidents happen near home»
export function car(ctx, x, y, s, load, k = 0) {   // nose to the right, wheels on y
  at(ctx, x, y, s, () => {
    if (load) { box(ctx, -26, -58, 24, 20, 2, CT.white, 1.8); box(ctx, -1, -53, 22, 15, 2, CT.back, 1.8); box(ctx, -20, -70, 17, 12, 2, CT.back, 1.8); ink(ctx, 1.2); ctx.beginPath(); ctx.moveTo(-14, -58); ctx.lineTo(-14, -38); ctx.moveTo(10, -53); ctx.lineTo(10, -38); ctx.stroke(); }
    ctx.fillStyle = CT.white; ink(ctx, 2);
    ctx.beginPath(); ctx.moveTo(-42, -10); ctx.lineTo(-42, -22); ctx.lineTo(-30, -24); ctx.lineTo(-24, -38); ctx.lineTo(16, -38); ctx.lineTo(25, -24); ctx.lineTo(40, -21); ctx.lineTo(43, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = CT.back; for (const q of [[[-25, -24], [-20, -34], [-5, -34], [-5, -24]], [[-1, -24], [-1, -34], [13, -34], [20, -24]]]) { ctx.beginPath(); q.forEach(([u, w], i) => (i ? ctx.lineTo(u, w) : ctx.moveTo(u, w))); ctx.closePath(); ctx.fill(); ctx.lineWidth = 1.4; ctx.stroke(); }
    disc(ctx, 39, -17, 2.4, CT.focus, 1.2);
    for (const u of [-24, 24]) { disc(ctx, u, -8, 8, CT.white, 2.2); at(ctx, u, -8, 1, () => { ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(5, 0); ctx.moveTo(0, -5); ctx.lineTo(0, 5); ctx.stroke(); }, k); }
  });
}
export function house(ctx, x, y, s = 1) {
  at(ctx, x, y, s, () => {
    box(ctx, 12, -80, 9, 22, 1); box(ctx, -30, -50, 60, 50, 1); ctx.fillStyle = CT.shade; ctx.fillRect(21, -48.5, 7.5, 47);
    ctx.fillStyle = CT.back; ink(ctx, 2); ctx.beginPath(); ctx.moveTo(-38, -48); ctx.lineTo(0, -82); ctx.lineTo(38, -48); ctx.closePath(); ctx.fill(); ctx.stroke();
    box(ctx, -20, -28, 15, 28, 1); disc(ctx, -8.6, -14, 1, CT.ink); box(ctx, 3, -34, 15, 15, 1, CT.back, 1.6); ctx.beginPath(); ctx.moveTo(10.5, -34); ctx.lineTo(10.5, -19); ctx.moveTo(3, -26.5); ctx.lineTo(18, -26.5); ctx.stroke();
  });
}
function paperSheet(ctx, x, y, rot = 0) {   // a newspaper in his hands
  at(ctx, x, y, 1, () => { box(ctx, -19, -14, 38, 27, 1, CT.white, 1.8); ctx.fillStyle = CT.ink; ctx.fillRect(-15, -10, 30, 4); ink(ctx, .9); for (const v of [-2, 2, 6, 10]) { ctx.beginPath(); ctx.moveTo(-15, v); ctx.lineTo(-2, v); ctx.moveTo(2, v); ctx.lineTo(15, v); ctx.stroke(); } }, rot);
}
function move(ctx, v, t0, t, a, dur, C, top) {
  const k = t - t0, ph = v.phase;
  panel(ctx, C, top, a, () => {
    floor(ctx, FL);
    if (ph === 'news') {
      house(ctx, 188, FL, 1.05);
      const seen = k > dur * .55;
      drawSvg(ctx, hero({ x: 62, y: FL, who: 'avg', prop: false, arms: 'read', face: seen ? 'shock' : 'calm' })); paperSheet(ctx, 73, FL - 47, -.08);
      const p = easeOut(prog(k, .5, .3)); if (p <= 0) return;
      ctx.save(); ctx.globalAlpha *= p; box(ctx, 96, 12, 136, 64, 2); ctx.fillStyle = CT.ink; ctx.fillRect(102, 18, 124, 3);
      ctx.save(); ctx.globalAlpha *= easeOut(prog(k, dur * .55, .2)); drawSvg(ctx, marker(108, 50, 112, 17)); ctx.restore();
      T(ctx, v.head[0], 164, 40, 9); T(ctx, v.head[1], 164, 62, 11); ctx.restore(); return;
    }
    if (ph === 'where' || ph === 'away') {
      const away = ph === 'away';
      house(ctx, 28, FL, .9);
      car(ctx, 128, FL - (away ? Math.abs(Math.sin(k * 14)) * .8 : 0), 1, true);
      drawSvg(ctx, hero({ x: 72, y: FL + 6, s: .96, who: 'avg', prop: false, face: 'smile', arms: away ? 'point' : 'up' }));
      drawSvg(ctx, hero({ x: 206, y: FL + 4, s: .94, who: 'nb', dir: -1, face: away ? 'shock' : 'calm' }));
      const p = easeOut(prog(k, away ? .1 : dur * .45, .25));
      if (away) say(ctx, v.line, 14, 12, 74, 90, p); else say(ctx, v.line, 150, 12, 200, 92, p);
      return;
    }
    // the new house: he arrives, unpacks, and reads the paper again
    const p = easeOut(clamp(k / 1.2)), cx = lerp(-60, 50, p), hit = k > dur * .55;
    house(ctx, 200, FL, 1.05); car(ctx, cx, FL, .95, true, cx / 8);
    if (p > .85) {
      drawSvg(ctx, hero({ x: 124, y: FL + 6, who: 'avg', prop: false, arms: hit ? 'up' : 'down', face: hit ? 'shock' : 'smile' }));
      if (hit) { drawSvg(ctx, arcs(200, 88)); say(ctx, v.line, 40, 12, 126, 90, easeOut(prog(k, dur * .55, .2)), 13); }
    }
  });
}
// California: the expert's product on the board, the couple in the dock, the reversal
function court(ctx, v, t0, t, a, dur, C, top) {
  const k = t - t0, p = easeOut(prog(k, .4, .4)), r = easeOut(prog(k, dur * .72, .35));
  panel(ctx, C, top, a, () => {
    floor(ctx, FL);
    box(ctx, 24, 14, 192, 58, 4); ctx.save(); ctx.globalAlpha *= p; if (r <= 0) drawSvg(ctx, marker(34, 26, 172, 24)); T(ctx, v.odds, 120, 45, 17, { color: r > 0 ? CT.gone : CT.ink }); T(ctx, v.note, 120, 63, 8.5, { body: 1, w: 600, color: MUTED }); ctx.restore();
    drawSvg(ctx, hero({ x: 40, y: FL, s: .92, who: 'guest', hair: 'flat', face: 'calm', arms: 'point' }));
    drawSvg(ctx, hero({ x: 150, y: FL, s: .8, who: 'guest', hair: 'curly', dir: -1, face: r > 0 ? 'smile' : 'shock' })); drawSvg(ctx, hero({ x: 194, y: FL, s: .84, who: 'guest', hair: 'beard', dir: -1, face: r > 0 ? 'smile' : 'shock' }));
    box(ctx, 122, 152, 104, FL - 152, 2); for (let x = 134; x < 222; x += 14) { ink(ctx, 1.4); ctx.beginPath(); ctx.moveTo(x, 156); ctx.lineTo(x, 188); ctx.stroke(); }
    if (r > 0) { pen(ctx, [[36, 47], [lerp(36, 204, r), 34]], 3.4); ctx.save(); ctx.globalAlpha *= r; at(ctx, 176, 172, 1, () => { box(ctx, -48, -11, 96, 21, 2, CT.white, 0.1); ctx.strokeStyle = CT.brk; ctx.lineWidth = 2.4; ctx.strokeRect(-48, -11, 96, 21); T(ctx, v.stamp, 0, 3.4, 7.2, { color: CT.brk }); }, -.06); ctx.restore(); }
  });
}
// «one in a million»: out of how many?
function outof(ctx, v, t0, t, a, dur, C, top) {
  const k = t - t0, hairs = ['curly', 'beard', 'flat', 'cap'];
  panel(ctx, C, top, a, () => {
    const p = easeOut(prog(k, .1, .3)); drawSvg(ctx, marker(24, 16, 192, 24)); T(ctx, v.a, 120, 33, 15, { alpha: p });
    const n = Math.floor(clamp((k - dur * .3) / (dur * .35)) * 24);
    for (let i = 0; i < 24; i++) { const x = 26 + (i % 8) * 27, y = 72 + Math.floor(i / 8) * 30, one = i === 11; if (!one && i >= n) continue; head(ctx, x, y, .62, { who: 'guest', hair: hairs[(i * 7 + (i >> 2)) % 4], face: one ? 'shock' : 'calm' }); }
    T(ctx, v.b, 120, 180, 17, { color: CT.brk, alpha: easeOut(prog(k, dur * .5, .3)) });
  });
}

// ---- the bus stop
export function bus(ctx, x, y, s, k = 0) {   // nose to the right, wheels on y, centre x
  at(ctx, x, y, s, () => {
    box(ctx, -52, -54, 104, 46, 6, CT.focus, 2); for (let i = 0; i < 4; i++) box(ctx, -46 + i * 20, -47, 16, 16, 2, CT.back, 1.4);
    box(ctx, 35, -47, 12, 36, 2, CT.back, 1.4); ink(ctx, 1.4); ctx.beginPath(); ctx.moveTo(-52, -22); ctx.lineTo(34, -22); ctx.stroke(); disc(ctx, 49, -15, 2, CT.white, 1);
    for (const u of [-30, 24]) { disc(ctx, u, -8, 8.4, CT.white, 2.2); at(ctx, u, -8, 1, () => { ink(ctx, 1.2); ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(5, 0); ctx.moveTo(0, -5); ctx.lineTo(0, 5); ctx.stroke(); }, k); }
  });
}
export const cup = (ctx, x, y, s = 1) => at(ctx, x, y, s, () => { ctx.fillStyle = CT.white; ink(ctx, 1.6); ctx.beginPath(); ctx.moveTo(-5.4, -8); ctx.lineTo(5.4, -8); ctx.lineTo(4, 8); ctx.lineTo(-4, 8); ctx.closePath(); ctx.fill(); ctx.stroke(); box(ctx, -6.4, -10.6, 12.8, 3.4, 1, CT.shade, 1.4); });
const stopSign = (ctx, x) => { box(ctx, x - 2, 84, 4, FL - 84, 1, CT.white, 1.6); box(ctx, x - 14, 60, 28, 26, 4, CT.white, 2); at(ctx, x, 82, .2, () => bus(ctx, 0, 0, 1)); };
function stop(ctx, v, t0, t, a, dur, C, top) {
  const k = t - t0, ph = v.phase;
  panel(ctx, C, top, a, () => {
    floor(ctx, FL);
    if (ph === 'leave') {
      const go = easeInOut(clamp((k - .1) / (dur * .4))), x = lerp(96, 200, go), inn = easeOut(clamp((k - dur * .34) / .6)), out = clamp((k - dur * .74) / .7) ** 2;
      const bx = lerp(lerp(-70, 92, inn), 320, out);
      stopSign(ctx, 30); if (inn > 0) bus(ctx, bx, FL - 1, 1.12, bx / 9);
      const here = inn > .5;
      drawSvg(ctx, hero({ x, y: FL + 10, who: 'avg', prop: false, dir: here ? -1 : 1, step: go > 0 && go < 1 ? Math.sin(k * 11) * .9 : 0, face: here ? 'shock' : 'calm', arms: here ? 'up' : 'down' }));
      if (here) cup(ctx, x + 32, FL - 92); else if (go > .3) cup(ctx, x + 23, FL - 24);
      return;
    }
    stopSign(ctx, 30);
    if (ph === 'late') {
      [['curly', 66], ['beard', 98], ['flat', 130]].forEach(([hair, x], i) => drawSvg(ctx, hero({ x, y: FL + (i % 2) * 6, s: .86, who: 'guest', hair, face: 'smile', arms: i === 2 ? 'point' : 'down' })));
      drawSvg(ctx, hero({ x: 206, y: FL + 4, who: 'avg', prop: false, dir: -1, face: k > dur * .5 ? 'shock' : 'calm' }));
      const p = easeOut(prog(k, dur * .3, .25)); if (p <= 0) return;
      ctx.save(); ctx.globalAlpha *= p; ctx.font = unit(ctx, 11.5, 800, F.display);
      const w = Math.max(...v.lines.map(s => ctx.measureText(s).width)) + 46; bubble(ctx, 48, 10, w, 46, 132, 92); cup(ctx, 65, 34, 1.3);
      v.lines.forEach((s, i) => T(ctx, s, 82, 29 + i * 16, 11.5, { align: 'left' })); ctx.restore(); return;
    }
    const wait = ph === 'wait';
    drawSvg(ctx, hero({ x: 92, y: FL, who: 'avg', prop: false, face: wait ? (k > dur * .5 ? 'think' : 'calm') : 'smile', arms: wait ? (k > dur * .5 ? 'chin' : 'down') : 'point' }));
    drawSvg(ctx, hero({ x: 204, y: FL, s: .95, who: 'nb', dir: -1, face: wait ? 'calm' : 'think' }));
    if (!wait) return;
    const min = 20 * clamp(k / (dur * .8)), an = min / 60 * Math.PI * 2 - Math.PI / 2;   // the minute hand, honestly 20 minutes
    disc(ctx, 148, 48, 31, CT.white, 2.2); ctx.fillStyle = CT.focus; ctx.beginPath(); ctx.moveTo(148, 48); ctx.arc(148, 48, 28, -Math.PI / 2, an); ctx.closePath(); ctx.fill();
    ink(ctx, 1.6); for (let i = 0; i < 12; i++) { const q = i * Math.PI / 6; ctx.beginPath(); ctx.moveTo(148 + Math.cos(q) * 25, 48 + Math.sin(q) * 25); ctx.lineTo(148 + Math.cos(q) * 28, 48 + Math.sin(q) * 28); ctx.stroke(); }
    ink(ctx, 2.6); ctx.beginPath(); ctx.moveTo(148, 48); ctx.lineTo(148 + Math.cos(an) * 22, 48 + Math.sin(an) * 22); ctx.stroke(); disc(ctx, 148, 48, 2.6, CT.ink);
  });
}
// the page's hint: three gaps, 2, 3 and 25 minutes, 10 on average
function gaps(ctx, v, t0, t, a, dur, C, top) {
  const k = t - t0, X = m => 22 + m * 6.5, Y = 118, B = [0, 2, 5, 30], g = [2, 3, 25];
  panel(ctx, C, top, a, () => {
    ink(ctx, 2.4); ctx.beginPath(); ctx.moveTo(12, Y); ctx.lineTo(230, Y); ctx.stroke();
    B.forEach((m, i) => { const p = easeOut(prog(k, .2 + i * dur * .13, .3)); if (p <= 0) return; ctx.save(); ctx.globalAlpha *= p; ink(ctx, 2.4); ctx.beginPath(); ctx.moveTo(X(m), Y - 7); ctx.lineTo(X(m), Y + 7); ctx.stroke(); at(ctx, X(m), [Y - 12, Y - 44, Y - 12, Y - 12][i], i === 1 ? .3 : .3, () => bus(ctx, 0, 0, 1)); if (i === 1) { ink(ctx, 1); ctx.beginPath(); ctx.moveTo(X(m), Y - 42); ctx.lineTo(X(m), Y - 8); ctx.stroke(); } ctx.restore(); });
    g.forEach((n, i) => { const p = easeOut(prog(k, .35 + (i + 1) * dur * .13, .3)); T(ctx, String(n), X((B[i] + B[i + 1]) / 2), Y + 24, 13, { alpha: p }); });
    const p = easeOut(prog(k, dur * .55, .3)); if (p > 0) { ctx.save(); ctx.globalAlpha *= p; drawSvg(ctx, marker(30, 160, 180, 22)); T(ctx, v.note, 120, 176, 12.5); ctx.restore(); }
  });
}
// five waits to time yourself
function log(ctx, v, t0, t, a, dur, C, top) {
  const k = t - t0;
  panel(ctx, C, top, a, () => {
    box(ctx, 34, 14, 116, 184, 4); ctx.fillStyle = CT.shade; ctx.fillRect(141, 16, 7, 180);
    for (let i = 0; i < 5; i++) { const y = 40 + i * 27, p = easeOut(prog(k, .3 + i * dur * .09, .25)); ink(ctx, 1); ctx.beginPath(); ctx.moveTo(44, y + 6); ctx.lineTo(134, y + 6); ctx.stroke(); at(ctx, 56, y + 2, .2, () => bus(ctx, 0, 0, 1)); T(ctx, `? ${v.min}`, 104, y, 13, { alpha: p }); }
    const p = easeOut(prog(k, dur * .55, .3)); if (p > 0) { ctx.save(); ctx.globalAlpha *= p; drawSvg(ctx, marker(42, 169, 94, 18)); T(ctx, v.avg, 89, 182, 11.5); ctx.restore(); }
    drawSvg(ctx, hero({ x: 194, y: 200, s: 1.05, who: 'avg', prop: false, dir: -1, face: 'smile', arms: 'point' }));
  });
}

export const LOOP_VISUALS = { archer, salmon, first, nails, tails, gauge, move, court, outof, stop, gaps, log };
