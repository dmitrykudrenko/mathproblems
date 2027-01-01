// The glass bridge (loop-bridge.mjs, blog/squid-game-game-theory): our own drawing, no film footage. The page's model: 18 pairs,
// one panel of each breaks, an unknown pair is a coin toss, a known one is never missed. Never the page's answer.
import { F, clamp, prog, easeOut, easeInOut, text } from './lib.mjs';
import { P as CT, hero, drawSvg } from './style/cartoon.mjs';
import { panel, box, ink, unit } from './visuals-jokes.mjs';

const lerp = (p, q, k) => p + (q - p) * k, MUTED = '#586079';
const T = (ctx, s, x, y, size, o = {}) => text(ctx, s, x, y, { font: unit(ctx, size, 800, F.display), align: o.align || 'center', color: o.color || CT.ink, alpha: o.alpha ?? 1 });
const disc = (ctx, x, y, r, c, lw = 0) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); if (lw) { ink(ctx, lw); ctx.stroke(); } };
export const WHO = [{ who: 'avg' }, { who: 'nb' }, { who: 'guest', hair: 'beard' }, { who: 'guest', hair: 'curly' }, { who: 'guest', hair: 'cap' }, { who: 'guest', hair: 'flat' }];
// a player: the hero with a number on the chest; (x, y) are the feet
export function player(ctx, x, y, s, n, o = {}) {
  drawSvg(ctx, hero({ x, y, s, prop: false, ...WHO[(n - 1) % WHO.length], ...o }));
  disc(ctx, x, y - 44 * s, 9.5 * s, CT.focus, 1.3 * s); T(ctx, String(n), x, y - 40 * s, 10.5 * s);
}
// cracks from the middle of a cell, k: 0…1
export function cracks(ctx, x, y, w, h, k, lw = 1.4) {
  ctx.save(); ctx.strokeStyle = CT.brk; ctx.lineWidth = lw; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const a = i * .9 + .3, q = .25 + .25 * ((i * 37) % 5) / 5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * w * q * k, y + Math.sin(a) * h * q * k); ctx.lineTo(x + Math.cos(a + .28) * w * .47 * k, y + Math.sin(a + .28) * h * .47 * k); ctx.stroke();
  }
  ctx.restore();
}
const glass = (ctx, x, y, w, h, c = CT.back) => {   // centre (x, y), two strokes of light
  box(ctx, x - w / 2, y - h / 2, w, h, 2, c, 1.6); ctx.strokeStyle = CT.white; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  for (const d of [-.16, .06]) { ctx.beginPath(); ctx.moveTo(x + w * d, y + h * .26); ctx.lineTo(x + w * (d + .2), y - h * .26); ctx.stroke(); }
};
const token = (ctx, x, y, n, r = 8) => { disc(ctx, x, y, r, CT.focus, 1.6); T(ctx, String(n), x, y + r * .4, r * 1.05); };

// sixteen players with numbers pop up in two rows
function vests(ctx, v, t0, t, a, dur, C, top) {
  const k = t - t0;
  panel(ctx, C, top, a, () => {
    for (let n = 1; n <= 16; n++) {
      const i = (n - 1) % 8, r = n > 8, p = easeOut(prog(k, .1 + n * .07, .22)); if (p <= 0) continue;
      player(ctx, 19 + i * 29, (r ? 200 : 100) + 30 * (1 - p), .78, n, { face: k > dur * .55 ? 'think' : 'calm', dir: i < 4 ? 1 : -1 });
    }
  });
}
// one pair large: which of the two breaks? All eighteen below, the queue at their start
function pairs(ctx, v, t0, t, a, dur, C, top) {
  const k = t - t0, br = dur * .68;
  panel(ctx, C, top, a, () => {
    [78, 162].forEach((x, i) => {
      const gone = i && k > br + .25;
      if (!gone) glass(ctx, x, 58, 70, 78, CT.back); else { ink(ctx, 1.4); ctx.setLineDash([4, 4]); ctx.strokeRect(x - 35, 19, 70, 78); ctx.setLineDash([]); }
      if (i && k > br && !gone) cracks(ctx, x, 58, 70, 78, clamp((k - br) / .2), 2.4);
      if (gone) for (let j = 0; j < 9; j++) {
        const q = (k - br - .25), sx = x + ((j * 29) % 60 - 30) * (1 + q * .5), sy = 58 + ((j * 17) % 50 - 25) + 260 * q * q; if (sy > 118) continue;
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(j + q * 5); ctx.fillStyle = CT.back; ink(ctx, 1.2); ctx.beginPath(); ctx.moveTo(-8, 5); ctx.lineTo(7, 6); ctx.lineTo(1, -8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      }
    });
    if (k < br) T(ctx, '?', 120, 68, 26);
    for (let i = 0; i < 18; i++) {
      const p = easeOut(prog(k, dur * .28 + i * .05, .2)); if (p <= 0) continue;
      for (const y of [150, 172]) { ctx.save(); ctx.globalAlpha *= p; box(ctx, 42 + i * 10.6, y - 9, 9, 18, 1, CT.back, 1.2); ctx.restore(); }
    }
    for (let n = 3; n >= 1; n--) token(ctx, 33 - (n - 1) * 11.5, 161, n, 5.6);
    T(ctx, v.count, 137, 199, 11, { alpha: easeOut(prog(k, dur * .28 + .9, .3)) });
  });
}
// from above: number 1 guesses until he is wrong; number 2 walks the known steps and has to guess only the next one
const X = i => 52 + i * 29, Y = [78, 124], SAFE = [0, 1, 1, 0, 1, 0, 0];   // the first seven pairs
function blind(ctx, v, t0, t, a, dur, C, top) {
  const k = t - t0, S = Math.min(.5, dur * .11), fall = .3 + S * 2.6, two = dur * .55, S2 = Math.min(.42, dur * .09);
  const step = (t1, s, i) => easeInOut(clamp((k - t1 - i * s) / (s * .6)));
  const walk = (path, t1, s) => path.reduce((p, [x, y], i) => { const q = step(t1, s, i); return [lerp(p[0], x, q), lerp(p[1], y, q) - Math.sin(q * Math.PI) * 9]; }, [20, 101]);
  panel(ctx, C, top, a, () => {
    for (let i = 0; i < 7; i++) for (const r of [0, 1]) {
      const safe = SAFE[i] === r, known = i < 2 ? k > .3 + S * (i + .6) : i === 2 && k > fall + .2, trap = i === 2 && !safe;
      ctx.save(); if (i > 4) ctx.globalAlpha *= i === 5 ? .6 : .3;
      if (trap && k > fall + .2) { ink(ctx, 1.4); ctx.setLineDash([3, 3]); ctx.strokeRect(X(i) - 12, Y[r] - 19, 24, 38); ctx.setLineDash([]); cracks(ctx, X(i), Y[r], 24, 38, 1, 2); }
      else { glass(ctx, X(i), Y[r], 24, 38, known && safe ? CT.focus : CT.back); if (trap && k > fall) cracks(ctx, X(i), Y[r], 24, 38, clamp((k - fall) / .15), 2); }
      ctx.restore();
    }
    for (let n = 5; n >= 3; n--) token(ctx, 20, 101 + (n - 2) * 20, n);
    const one = walk([[X(0), Y[SAFE[0]]], [X(1), Y[SAFE[1]]], [X(2), Y[1 - SAFE[2]]]], .3, S), q = clamp((k - fall - .15) / .5);
    if (q < 1) { ctx.save(); ctx.translate(one[0], one[1]); ctx.rotate(q * 4); ctx.scale(1 - q, 1 - q); token(ctx, 0, 0, 1, 10); ctx.restore(); }
    const w = walk([0, 1, 2].map(i => [X(i), Y[SAFE[i]]]), two, S2), on = k > two + S2 * 2.7;
    token(ctx, w[0], k < two ? 121 - 20 * easeOut(clamp((k - fall) / .4)) : w[1], 2, 10);
    if (on) { const b = 1 + Math.sin(k * 6) * .08; disc(ctx, X(3), 101, 13 * b, CT.white, 1.8); T(ctx, '?', X(3), 101 + 6.4 * b, 18 * b, { color: CT.brk }); }
    T(ctx, v.known, 120, 26, 12, { alpha: easeOut(prog(k, two, .3)) });
  });
}
// the hint: a coin over every new pair; a wrong guess takes one player out of the line. The count stops halfway, unsaid
const TOSS = [1, 0, 1, 1, 0];
function toss(ctx, v, t0, t, a, dur, C, top) {
  const k = t - t0, S = (dur - .5) / 5;
  panel(ctx, C, top, a, () => {
    let lost = 0;
    for (let i = 0; i < 5; i++) {
      const x = 32 + i * 44, t1 = .25 + i * S, p = clamp((k - t1) / (S * .6)), done = p >= 1;
      for (const y of [98, 126]) glass(ctx, x, y, 32, 25, done && (TOSS[i] ? y === 98 : y === 126) ? CT.focus : CT.back);
      if (done && !TOSS[i]) cracks(ctx, x, 98, 32, 25, 1, 2);
      if (p > 0) {
        const sq = done ? 1 : Math.abs(Math.cos(p * Math.PI * 5)), y = 50 - Math.sin(p * Math.PI) * 26;
        ctx.save(); ctx.translate(x, y); ctx.scale(1, Math.max(.12, sq)); disc(ctx, 0, 0, 15, done && !TOSS[i] ? CT.white : CT.focus, 1.8);
        if (done) { ctx.strokeStyle = TOSS[i] ? CT.ink : CT.brk; ctx.lineWidth = 3; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); if (TOSS[i]) { ctx.moveTo(-6, 0); ctx.lineTo(-2, 5); ctx.lineTo(7, -5); } else { ctx.moveTo(-5, -5); ctx.lineTo(5, 5); ctx.moveTo(5, -5); ctx.lineTo(-5, 5); } ctx.stroke(); }
        ctx.restore();
      }
      if (done && !TOSS[i]) lost += easeOut(clamp((k - t1 - S * .6) / .4));
    }
    for (let n = 16; n >= 1; n--) {
      const out = clamp(lost - (n - 1)), x = 15 + (n - 1 - lost) * 14;
      if (out >= 1) continue;
      ctx.save(); ctx.globalAlpha *= 1 - out; token(ctx, Math.max(15, x), 176 + out * 34, n, 6.6); ctx.restore();
    }
  });
}
export const BRIDGE_VISUALS = { vests, pairs, blind, toss };
