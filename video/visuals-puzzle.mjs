// Signature pictures for the puzzle shorts told as beats (beats.mjs, format 'puzzle'): each draws the page's own
// object, never its answer. Same signature as visuals.mjs: (ctx, v, t0, t, a, dur, C, top), area top…~1450 px.
import { W, F, clamp, prog, easeOut, easeInOut, back, rng, text, rrect } from './lib.mjs';

const pulse = t => .5 + .5 * Math.sin(t * 5);

// ---- rope: a rope round the Earth (and, for the hint, round a coin), lifted evenly by a gap marked «?»
function globe(ctx, x, y, r, C, a) {
  ctx.save(); ctx.globalAlpha = a;
  const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r);
  g.addColorStop(0, '#6FB8E8'); g.addColorStop(1, '#1F5F9E');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip();
  ctx.fillStyle = '#5DA96A';
  [[-.35, -.3, .32, .22], [.25, -.1, .26, .36], [-.1, .4, .3, .18], [.45, .45, .16, .14]].forEach(([dx, dy, rx, ry]) => {
    ctx.beginPath(); ctx.ellipse(x + dx * r, y + dy * r, rx * r, ry * r, .5, 0, 7); ctx.fill();
  });
  ctx.restore(); ctx.restore();
}
function coin(ctx, x, y, r, C, a) {
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = '#E3A21A'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.strokeStyle = '#B67A0A'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, r * .78, 0, 7); ctx.stroke();
  ctx.restore();
}
function ropeRing(ctx, x, y, r, gap, C, a, label) {
  ctx.save(); ctx.globalAlpha = a;
  ctx.strokeStyle = C.accent; ctx.lineWidth = 9; ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(x, y, r + gap, 0, 7); ctx.stroke();
  if (gap > 6) {
    // the gap at the top: a bracket with «?»
    ctx.strokeStyle = C.ink; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x + 30, y - r); ctx.lineTo(x + 30, y - r - gap); ctx.stroke();
    [y - r, y - r - gap].forEach(yy => { ctx.beginPath(); ctx.moveTo(x + 18, yy); ctx.lineTo(x + 42, yy); ctx.stroke(); });
    text(ctx, label || '?', x + 56, y - r - gap / 2 + 18, { font: `800 48px ${F.display}`, color: C.ink });
  }
  ctx.restore();
}
function rope(ctx, v, t0, t, a, dur, C, top) {
  const appear = easeOut(prog(t, t0 + .1, .6));
  const lift = v.lift ? easeInOut(prog(t, t0 + .6, 1.4)) : 0;
  if (v.mode === 'both') {
    // a coin and the Earth, each given one more metre: the same exaggerated gap on both
    const y = top + 400, gap = 70 * easeInOut(prog(t, t0 + 1, 1.4));
    coin(ctx, 220, y, 70, C, a * appear); ropeRing(ctx, 220, y, 70, gap, C, a * appear);
    const pE = easeOut(prog(t, t0 + .5, .6));
    globe(ctx, 730, y, 220, C, a * pE); ropeRing(ctx, 730, y, 220, gap, C, a * pE);
    text(ctx, v.coin, 220, y + 330, { font: `700 40px ${F.body}`, align: 'center', color: C.ink, alpha: a * appear });
    text(ctx, v.earth, 730, y + 330, { font: `700 40px ${F.body}`, align: 'center', color: C.ink, alpha: a * pE });
    text(ctx, v.plus, W / 2, y + 420, { font: `700 40px ${F.mono}`, align: 'center', color: C.accent, alpha: a * clamp(prog(t, t0 + 1.2, .5)) });
    return;
  }
  const r = 330, x = W / 2, y = top + 420;
  globe(ctx, x, y, r, C, a * appear);
  ropeRing(ctx, x, y, r, 60 * lift, C, a * appear);
  if (v.label) text(ctx, v.label, x, y + r + 110, { font: `700 44px ${F.mono}`, align: 'center', color: C.accent, alpha: a * appear });
}

// ---- families: two children as two figures, boy / girl / unknown; one pair, or the four families in a row
function kid(ctx, x, y, s, kind, C, a, letter, mark = true) {
  const col = kind === 'b' ? '#2F7DD3' : kind === 'g' ? '#D6457E' : C.line;
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col;
  ctx.beginPath(); ctx.arc(x, y - 70 * s, 34 * s, 0, 7); ctx.fill();
  if (kind === 'g') { ctx.beginPath(); ctx.moveTo(x - 50 * s, y + 60 * s); ctx.lineTo(x, y - 34 * s); ctx.lineTo(x + 50 * s, y + 60 * s); ctx.closePath(); ctx.fill(); }
  else { rrect(ctx, x - 36 * s, y - 34 * s, 72 * s, 94 * s, 22 * s); ctx.fill(); }
  ctx.fillRect(x - 24 * s, y + 56 * s, 16 * s, 54 * s); ctx.fillRect(x + 8 * s, y + 56 * s, 16 * s, 54 * s);
  ctx.restore();
  if (mark) text(ctx, kind === 'u' ? '?' : letter, x, y + 14 * s, { font: `800 ${52 * s}px ${F.display}`, align: 'center', color: kind === 'u' ? C.muted : '#fff', alpha: a });
}
function families(ctx, v, t0, t, a, dur, C, top) {
  const L = v.letters;     // { b, g }: the letters for boy and girl in this language
  if (v.pair) {
    const y = top + 330;
    v.pair.forEach((k, i) => {
      const p = easeOut(prog(t, t0 + .2 + i * .5, .5));
      const kind = k === 'u' && v.reveal ? (pulse(t) > .5 ? 'b' : 'g') : k;
      ctx.save(); ctx.translate(0, 40 * (1 - p));
      kid(ctx, W / 2 + (i ? 170 : -170), y, 1.7, kind, C, a * p, L[kind], kind === 'u');
      ctx.restore();
    });
    if (v.caption) text(ctx, v.caption, W / 2, y + 330, { font: `700 44px ${F.body}`, align: 'center', color: C.ink, maxW: 900, lh: 58, alpha: a * easeOut(prog(t, t0 + 1, .5)) });
    return;
  }
  // the four equally likely families, older child first
  const fam = ['bb', 'bg', 'gb', 'gg'], cw = 225, y = top + 300;
  fam.forEach((f, i) => {
    const p = easeOut(prog(t, t0 + .3 + i * .45, .5));
    if (p <= 0) return;
    const cx = 80 + cw * (i + .5);
    ctx.save(); ctx.globalAlpha = a * p; ctx.fillStyle = C.surface;
    rrect(ctx, cx - cw / 2 + 10, y - 200, cw - 20, 380, 28); ctx.fill(); ctx.restore();
    kid(ctx, cx - 50, y, .85, f[0], C, a * p, L[f[0]], false);
    kid(ctx, cx + 50, y, .85, f[1], C, a * p, L[f[1]], false);
    text(ctx, L[f[0]] + L[f[1]], cx, y + 140, { font: `800 44px ${F.mono}`, align: 'center', color: C.ink, alpha: a * p });
  });
  if (v.caption) text(ctx, v.caption, W / 2, y + 300, { font: `600 40px ${F.body}`, align: 'center', color: C.muted, maxW: 900, lh: 54, alpha: a * easeOut(prog(t, t0 + 2.2, .5)) });
}

// ---- potato: the sack as 100 squares, 99 of water and 1 of dry matter; vapour rises; the hint lights the dry one
function potato(ctx, v, t0, t, a, dur, C, top) {
  const n = 10, cell = 66, gap = 8, size = n * cell + (n - 1) * gap, x0 = (W - size) / 2, y0 = top + 20;
  const fill = easeOut(prog(t, t0 + .1, 1.2));
  for (let i = 0; i < 100; i++) {
    const row = Math.floor(i / n), col = i % n;
    if ((row * n + col) / 100 > fill) continue;
    const dry = i === 99, x = x0 + col * (cell + gap), y = y0 + row * (cell + gap);
    ctx.save(); ctx.globalAlpha = a * (dry || !v.dry ? 1 : .35);
    ctx.fillStyle = dry ? '#8A5A2B' : '#6FB0E0';
    rrect(ctx, x, y, cell, cell, 12); ctx.fill();
    if (dry && v.dry) {
      const g = pulse(t);
      ctx.strokeStyle = C.accent; ctx.lineWidth = 6 + 4 * g; ctx.globalAlpha = a;
      rrect(ctx, x - 10, y - 10, cell + 20, cell + 20, 18); ctx.stroke();
    }
    ctx.restore();
  }
  if (v.steam) {
    // droplets drifting up off the top of the sack, on their own loop
    const rnd = rng(5);
    for (let k = 0; k < 14; k++) {
      const x = x0 + rnd() * size, ph = rnd(), sp = .6 + rnd() * .5;
      const f = ((t - t0) * sp * .35 + ph) % 1;
      ctx.save(); ctx.globalAlpha = a * (1 - f) * .8 * clamp(prog(t, t0 + .4, .4)); ctx.fillStyle = '#6FB0E0';
      const y = y0 - 20 - f * 200;
      ctx.beginPath(); ctx.moveTo(x, y - 18); ctx.quadraticCurveTo(x + 12, y, x, y + 8); ctx.quadraticCurveTo(x - 12, y, x, y - 18); ctx.fill();
      ctx.restore();
    }
  }
  const yL = y0 + size + 70;
  text(ctx, v.label || '', W / 2, yL, { font: `700 42px ${F.mono}`, align: 'center', color: v.dry ? C.accent : C.ink, maxW: 920, lh: 56, alpha: a * easeOut(prog(t, t0 + .8, .5)) });
}

// ---- plane: a bomber from above with the holes found after each sortie, part by part
// parts in a 0…1 box centred on the plane: fuselage, wings, tail, engines, cockpit
const HOLES = { fus: 42, wing: 40, tail: 10, eng: 4, cock: 4 };
function planeShape(ctx, x, y, s, C, a, col) {
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col;
  rrect(ctx, x - 34 * s, y - 250 * s, 68 * s, 480 * s, 34 * s); ctx.fill();                       // fuselage
  ctx.beginPath(); ctx.moveTo(x - 400 * s, y + 10 * s); ctx.lineTo(x + 400 * s, y + 10 * s);
  ctx.lineTo(x + 380 * s, y - 50 * s); ctx.lineTo(x - 380 * s, y - 50 * s); ctx.closePath(); ctx.fill();   // wings
  ctx.beginPath(); ctx.moveTo(x - 150 * s, y + 230 * s); ctx.lineTo(x + 150 * s, y + 230 * s);
  ctx.lineTo(x + 130 * s, y + 190 * s); ctx.lineTo(x - 130 * s, y + 190 * s); ctx.closePath(); ctx.fill(); // tail
  ctx.fillStyle = col === C.ink ? '#3A4466' : col;
  [-250, -130, 130, 250].forEach(dx => { rrect(ctx, x + dx * s - 22 * s, y - 100 * s, 44 * s, 90 * s, 16 * s); ctx.fill(); }); // engines
  ctx.fillStyle = col === C.ink ? '#9FB4D8' : col;
  ctx.beginPath(); ctx.ellipse(x, y - 225 * s, 24 * s, 34 * s, 0, 0, 7); ctx.fill();          // cockpit
  ctx.restore();
}
function holeSpots(x, y, s) {
  const rnd = rng(11), out = [];
  const put = (n, f) => { for (let i = 0; i < n; i++) out.push(f()); };
  put(HOLES.fus, () => [x + (rnd() - .5) * 50 * s, y + (-170 + rnd() * 380) * s]);
  put(HOLES.wing, () => { const side = rnd() < .5 ? -1 : 1, d = 60 + rnd() * 320; return [x + side * d * s, y + (-40 + rnd() * 40) * s]; });
  put(HOLES.tail, () => [x + (rnd() - .5) * 260 * s, y + (198 + rnd() * 26) * s]);
  put(HOLES.eng, () => [x + [-250, -130, 130, 250][Math.floor(rnd() * 4)] * s, y + (-90 + rnd() * 70) * s]);
  put(HOLES.cock, () => [x + (rnd() - .5) * 26 * s, y + (-245 + rnd() * 30) * s]);
  // shuffled, so they appear all over the plane at once
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
function plane(ctx, v, t0, t, a, dur, C, top) {
  if (v.sortie) {
    // ten planes fly out; some don't come back; the ones that do are the only ones inspected
    const n = 6, lost = new Set([1, 4]), y = top + 140, s = .15;
    const out = easeInOut(prog(t, t0 + .2, 1.2)), back_ = easeInOut(prog(t, t0 + 1.4, 1.1));
    for (let i = 0; i < n; i++) {
      const x = 80 + (920 / n) * (i + .5);
      const gone = lost.has(i);
      const yy = y + (gone ? 0 : 520 * back_) - 60 * out;
      const al = gone ? 1 - back_ : 1;
      planeShape(ctx, x, yy + 250 * s, s, C, a * al * clamp(out * 3), gone ? C.muted : C.ink);
      if (gone && back_ > .3) text(ctx, '✕', x, y + 60, { font: `800 56px ${F.display}`, align: 'center', color: C.accent, alpha: a * clamp((back_ - .3) * 3) });
    }
    text(ctx, v.lost || '', W / 2, y + 200, { font: `600 36px ${F.body}`, align: 'center', color: C.muted, alpha: a * back_ });
    text(ctx, v.back || '', W / 2, y + 780, { font: `700 42px ${F.body}`, align: 'center', color: C.ink, maxW: 900, lh: 54, alpha: a * clamp(prog(t, t0 + 2, .5)) });
    return;
  }
  const s = .95, x = W / 2, y = top + 380;
  planeShape(ctx, x, y, s, C, a * easeOut(prog(t, t0, .5)), C.ink);
  const spots = holeSpots(x, y, s), k = Math.round(spots.length * easeOut(prog(t, t0 + .4, Math.max(1, dur * .6))));
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#E5484D';
  spots.slice(0, k).forEach(([hx, hy]) => { ctx.beginPath(); ctx.arc(hx, hy, 8, 0, 7); ctx.fill(); });
  ctx.restore();
  if (v.counts) {
    // the counts next to their parts
    const p = easeOut(prog(t, t0 + 1, .6));
    v.counts.forEach(([label, n, lx, ly], i) => {
      const q = easeOut(prog(t, t0 + .6 + i * Math.min(.9, dur / 7), .5));
      text(ctx, `${label} ${n}`, lx, y + ly, { font: `800 38px ${F.mono}`, align: 'center', color: n <= 4 ? C.accent : C.ink, alpha: a * q * p });
    });
  }
}

// ---- candidates: interviews one by one as bars of hidden quality; the hint skips the first few and sets a bar
function candidates(ctx, v, t0, t, a, dur, C, top) {
  const n = v.n || 20, rnd = rng(v.seed || 3), h = Array.from({ length: n }, () => .15 + .85 * rnd());
  const bw = 920 / n, yB = top + 620, maxH = 520;
  const shown = Math.min(n, Math.floor((t - t0 - .2) / Math.max(.12, (dur * .75) / n)) + 1);
  const skip = v.skip || 0;
  const bar = skip ? Math.max(...h.slice(0, skip)) : 0;
  const pick = skip ? h.findIndex((x, i) => i >= skip && x > bar) : -1;
  for (let i = 0; i < Math.max(0, shown); i++) {
    const p = easeOut(prog(t, t0 + .2 + i * Math.max(.12, (dur * .75) / n), .35));
    const x = 80 + i * bw + 5, hh = maxH * h[i] * p;
    const past = skip && i < skip, chosen = i === pick;
    ctx.save(); ctx.globalAlpha = a * (past ? .4 : v.gone && i < shown - 1 ? .35 : 1);
    ctx.fillStyle = chosen ? C.accent : past ? C.muted : C.ink;
    rrect(ctx, x, yB - hh, bw - 10, hh, 8); ctx.fill();
    ctx.restore();
    if (chosen && p > .5) text(ctx, v.hire || '', x + bw / 2, yB - hh - 30, { font: `800 38px ${F.body}`, align: 'center', color: C.accent, alpha: a });
  }
  if (skip && shown > skip) {
    const yb = yB - maxH * bar, q = easeOut(prog(t, t0 + .2 + skip * Math.max(.12, (dur * .75) / n), .5));
    ctx.save(); ctx.globalAlpha = a * q; ctx.strokeStyle = C.accent; ctx.lineWidth = 5; ctx.setLineDash([18, 12]);
    ctx.beginPath(); ctx.moveTo(80, yb); ctx.lineTo(1000, yb); ctx.stroke(); ctx.restore();
    text(ctx, v.barLabel || '', 80, yb - 20, { font: `700 34px ${F.body}`, align: 'left', color: C.accent, alpha: a * q });
    ctx.save(); ctx.globalAlpha = a * q; ctx.strokeStyle = C.muted; ctx.lineWidth = 4;
    const xs = 80 + skip * bw;
    ctx.beginPath(); ctx.moveTo(xs, yB + 20); ctx.lineTo(xs, yB + 60); ctx.moveTo(80, yB + 40); ctx.lineTo(xs, yB + 40); ctx.stroke(); ctx.restore();
    text(ctx, v.skipLabel || '', 80 + skip * bw / 2, yB + 100, { font: `600 32px ${F.body}`, align: 'center', color: C.muted, alpha: a * q });
  }
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = C.line; ctx.fillRect(80, yB, 920, 4); ctx.restore();
  if (v.caption) text(ctx, v.caption, W / 2, yB + 190, { font: `600 40px ${F.body}`, align: 'center', color: C.ink, maxW: 900, lh: 54, alpha: a * easeOut(prog(t, t0 + 1, .5)) });
}

export const PUZZLE_VISUALS = { rope, families, potato, plane, candidates };
