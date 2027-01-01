// Animated pictures for beats shorts (beats.mjs): `show.visual = { kind, … }` draws one of these in the
// middle of the frame, from `top` (below the title) down to about 1450 px. Each takes the beat's start t0,
// its length dur, the frame time t, an alpha a and the format's colours C, and animates on its own clock.
import { W, F, clamp, prog, easeOut, easeInOut, back, rng, text, rrect } from './lib.mjs';
import { PUZZLE_VISUALS } from './visuals-puzzle.mjs';
import { ROAD_VIS } from './visuals-road.mjs';
import { JOKE_VISUALS } from './visuals-jokes.mjs';
import { LOOP_VISUALS } from './visuals-loop.mjs';
import { BRIDGE_VISUALS } from './visuals-bridge.mjs';
import { JAM_VISUALS } from './visuals-jam.mjs';

const fmtNum = n => n.toLocaleString('en-US');

// ---- dots: n people as dots; groups light up one after another
function dots(ctx, v, t0, t, a, dur, C, top) {
  const n = v.n, cols = v.cols, rows = Math.ceil(n / cols);
  const areaW = 920, areaH = Math.min(760, 1450 - top);
  const gap = Math.min(areaW / cols, areaH / rows), r = Math.max(1.6, gap * .36);
  const x0 = (W - gap * (cols - 1)) / 2, y0 = top + 20;
  const rnd = rng(v.seed || 7), marked = new Map();
  (v.marks || []).forEach((m, g) => { for (let k = 0; k < m.count; k++) { let i; do i = Math.floor(rnd() * n); while (marked.has(i)); marked.set(i, g); } });
  const fill = easeOut(prog(t, t0 + .1, Math.min(1.2, dur * .3)));
  ctx.save();
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / cols), col = i % cols;
    if (row / rows > fill) break;
    ctx.globalAlpha = a * .55; ctx.fillStyle = C.line;
    ctx.beginPath(); ctx.arc(x0 + col * gap, y0 + row * gap, r, 0, 7); ctx.fill();
  }
  marked.forEach((g, i) => {
    const m = v.marks[g], p = prog(t, t0 + m.at * dur, .5);
    if (p <= 0) return;
    const x = x0 + (i % cols) * gap, y = y0 + Math.floor(i / cols) * gap;
    const ring = easeOut(prog(t, t0 + m.at * dur, 1.4));
    ctx.globalAlpha = a * (1 - ring) * .6; ctx.strokeStyle = C.accent; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(x, y, r + 20 + 120 * ring, 0, 7); ctx.stroke();
    ctx.globalAlpha = a; ctx.fillStyle = m.color === 'ink' ? C.ink : C.accent;
    ctx.beginPath(); ctx.arc(x, y, Math.max(r * 2.2, 15) * back(clamp(p)), 0, 7); ctx.fill();
  });
  ctx.restore();
  (v.marks || []).forEach((m, g) => {
    if (!m.label) return;
    text(ctx, m.label, W / 2, Math.min(1500, y0 + rows * gap + 60) + g * 56, { font: `700 44px ${F.body}`, align: 'center', color: m.color === 'ink' ? C.ink : C.accent, alpha: a * easeOut(prog(t, t0 + m.at * dur + .3, .5)) });
  });
  if (v.label) text(ctx, v.label, W / 2, top - 10, { font: `600 34px ${F.mono}`, align: 'center', color: C.muted, alpha: a });
}

// ---- scatter: hits falling on a map split into squares; random clumps appear by themselves
function scatter(ctx, v, t0, t, a, dur, C, top) {
  const size = Math.min(860, 1450 - top), x0 = (W - size) / 2, y0 = top + 10, k = v.cells, cell = size / k;
  const rnd = rng(v.seed || 1944);
  const pts = Array.from({ length: v.hits }, () => [rnd(), rnd()]);
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = C.surface; rrect(ctx, x0, y0, size, size, 24); ctx.fill();
  ctx.strokeStyle = C.line; ctx.lineWidth = 1.5;
  for (let i = 1; i < k; i++) {
    ctx.beginPath(); ctx.moveTo(x0 + i * cell, y0); ctx.lineTo(x0 + i * cell, y0 + size); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x0, y0 + i * cell); ctx.lineTo(x0 + size, y0 + i * cell); ctx.stroke();
  }
  const shown = Math.floor(v.hits * easeInOut(prog(t, t0 + .2, Math.max(1, dur * .7))));
  // squares with 3+ hits glow once all hits are in: the «aimed» clusters
  if (v.glow && shown === v.hits) {
    const cnt = new Map();
    pts.forEach(([x, y]) => { const key = Math.floor(x * k) + ',' + Math.floor(y * k); cnt.set(key, (cnt.get(key) || 0) + 1); });
    ctx.fillStyle = C.accent;
    cnt.forEach((c, key) => {
      if (c < 3) return;
      const [cx, cy] = key.split(',').map(Number);
      ctx.globalAlpha = a * .22; ctx.fillRect(x0 + cx * cell, y0 + cy * cell, cell, cell);
    });
  }
  ctx.globalAlpha = a; ctx.fillStyle = C.ink;
  for (let i = 0; i < shown; i++) { ctx.beginPath(); ctx.arc(x0 + pts[i][0] * size, y0 + pts[i][1] * size, 5, 0, 7); ctx.fill(); }
  ctx.restore();
  text(ctx, `${fmtNum(shown)} hits`, x0 + size, y0 - 18, { font: `600 32px ${F.mono}`, align: 'right', color: C.accent, alpha: a });
}

// ---- tower: a sheet folded k times, on a scale of doublings, with landmarks passing by
function tower(ctx, v, t0, t, a, dur, C, top) {
  const yB = 1380, yT = top + 30, kMax = v.max || 42;
  const k = Math.floor(kMax * easeInOut(prog(t, t0 + .3, Math.max(1, dur - 1))));
  const yOf = n => yB - (yB - yT) * n / kMax;
  ctx.save(); ctx.globalAlpha = a;
  // the stack
  const g = ctx.createLinearGradient(0, yOf(k), 0, yB);
  g.addColorStop(0, C.accent); g.addColorStop(1, C.ink);
  ctx.fillStyle = g; rrect(ctx, 140, yOf(k), 110, yB - yOf(k) + 4, 12); ctx.fill();
  ctx.strokeStyle = C.line; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(120, yB + 4); ctx.lineTo(980, yB + 4); ctx.stroke();
  ctx.restore();
  (v.marks || []).forEach(m => {
    const on = k >= m.k, y = yOf(m.k);
    ctx.save(); ctx.globalAlpha = a * (on ? 1 : .35); ctx.strokeStyle = on ? C.accent : C.muted; ctx.lineWidth = 2; ctx.setLineDash([8, 8]);
    ctx.beginPath(); ctx.moveTo(270, y); ctx.lineTo(980, y); ctx.stroke(); ctx.restore();
    text(ctx, `${m.k} · ${m.label}`, 300, y - 14, { font: `${on ? 700 : 500} 34px ${F.body}`, color: on ? C.ink : C.muted, alpha: a });
  });
  const mm = 0.1 * 2 ** k;
  const h = mm < 1000 ? `${mm < 10 ? mm.toFixed(1) : Math.round(mm)} mm` : mm < 1e6 ? `${fmtNum(Math.round(mm / 1000))} m` : `${fmtNum(Math.round(mm / 1e6))} km`;
  text(ctx, `${k} folds · ${h}`, W / 2, yB + 80, { font: `800 52px ${F.display}`, align: 'center', color: C.accent, alpha: a });
}

// ---- icons: a row (or grid) of small drawings popping in, each with a caption
const ICON = {
  tank(ctx, c, s) {
    ctx.fillStyle = c.body;
    rrect(ctx, -90 * s, -10 * s, 180 * s, 50 * s, 14 * s); ctx.fill();              // hull
    rrect(ctx, -45 * s, -50 * s, 90 * s, 44 * s, 12 * s); ctx.fill();               // turret
    ctx.fillRect(40 * s, -36 * s, 80 * s, 12 * s);                                  // barrel
    ctx.fillStyle = c.dark;
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc((-68 + i * 34) * s, 44 * s, 15 * s, 0, 7); ctx.fill(); }
  },
  envelope(ctx, c, s) {
    ctx.fillStyle = c.paper; ctx.strokeStyle = c.dark; ctx.lineWidth = 4 * s;
    rrect(ctx, -70 * s, -45 * s, 140 * s, 90 * s, 10 * s); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-70 * s, -45 * s); ctx.lineTo(0, 10 * s); ctx.lineTo(70 * s, -45 * s); ctx.stroke();
  },
  cup(ctx, c, s, item, t) {
    const lift = item.lift ? easeOut(prog(t, item.lift, .5)) * 90 * s : 0;
    if (item.coin && lift > 0) { ctx.fillStyle = '#E3A21A'; ctx.beginPath(); ctx.arc(0, 52 * s, 26 * s, 0, 7); ctx.fill(); }
    ctx.save(); ctx.translate(0, -lift);
    ctx.fillStyle = c.body;
    ctx.beginPath(); ctx.moveTo(-50 * s, -60 * s); ctx.lineTo(50 * s, -60 * s); ctx.lineTo(72 * s, 80 * s); ctx.lineTo(-72 * s, 80 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = c.dark; ctx.fillRect(-76 * s, 72 * s, 152 * s, 14 * s);
    ctx.restore();
  },
  card(ctx, c, s, item) {
    ctx.fillStyle = '#fff'; ctx.strokeStyle = c.line; ctx.lineWidth = 3 * s;
    rrect(ctx, -60 * s, -85 * s, 120 * s, 170 * s, 14 * s); ctx.fill(); ctx.stroke();
    const red = /[♥♦]/.test(item.face || '');
    const face = item.face || 'A♠', px = (face.length > 3 ? 30 : 56) * s;
    text(ctx, face, 0, px * .36, { font: `800 ${px}px ${F.display}`, align: 'center', color: red ? '#D2462F' : c.dark });
  },
  person(ctx, c, s, item) {
    ctx.fillStyle = item.hi ? c.accent : c.body; ctx.strokeStyle = item.hi ? c.accent : c.body; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, -70 * s, 24 * s, 0, 7); ctx.fill();
    rrect(ctx, -26 * s, -42 * s, 52 * s, 70 * s, 18 * s); ctx.fill();
    ctx.lineWidth = 14 * s;
    const legs = item.legs ?? 2;
    if (legs >= 1) { ctx.beginPath(); ctx.moveTo(-12 * s, 26 * s); ctx.lineTo(-14 * s, 84 * s); ctx.stroke(); }
    if (legs >= 2) { ctx.beginPath(); ctx.moveTo(12 * s, 26 * s); ctx.lineTo(14 * s, 84 * s); ctx.stroke(); }
  },
  bubble(ctx, c, s, item) {
    ctx.fillStyle = item.hi ? c.accent : '#fff';
    rrect(ctx, -170 * s, -40 * s, 340 * s, 80 * s, 30 * s); ctx.fill();
    text(ctx, item.text || '', 0, 12 * s, { font: `600 ${34 * s}px ${F.body}`, align: 'center', color: item.hi ? '#fff' : c.dark });
  },
  ball(ctx, c, s) {
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#D2462F'; ctx.lineWidth = 5 * s;
    ctx.beginPath(); ctx.arc(0, 0, 50 * s, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-70 * s, 0, 50 * s, -.6, .6); ctx.stroke(); ctx.beginPath(); ctx.arc(70 * s, 0, 50 * s, Math.PI - .6, Math.PI + .6); ctx.stroke();
  },
  bat(ctx, c, s) {
    ctx.save(); ctx.rotate(-.5); ctx.fillStyle = '#B8743B';
    ctx.beginPath(); ctx.moveTo(-150 * s, -8 * s); ctx.lineTo(60 * s, -26 * s); ctx.quadraticCurveTo(140 * s, 0, 60 * s, 26 * s); ctx.lineTo(-150 * s, 8 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = c.dark; ctx.fillRect(-170 * s, -10 * s, 26 * s, 20 * s);
    ctx.restore();
  },
};
function icons(ctx, v, t0, t, a, dur, C, top) {
  // `icon` is the drawing for every item; `mixed` gives each item its own
  const items = v.items, cols = v.cols || items.length, rows = Math.ceil(items.length / cols);
  const cellW = 920 / cols, cellH = Math.min(v.cellH || 260, (1430 - top) / rows), s = v.scale || Math.min(1, cellW / 220);
  const col = { body: C.ink, dark: C.ink, paper: C.surface, line: C.line, accent: C.accent };
  items.forEach((it, i) => {
    const at = t0 + .2 + (it.at ?? i * Math.min(.45, (dur * .6) / items.length));
    const p = prog(t, at, .45);
    if (p <= 0) return;
    const cx = 80 + cellW * (i % cols + .5), cy = top + 40 + cellH * (Math.floor(i / cols) + .45);
    ctx.save(); ctx.globalAlpha = a * clamp(p * 2.5);
    ctx.translate(cx, cy + (v.drop ? -400 * (1 - easeOut(p)) : 0)); ctx.scale(.5 + .5 * back(p), .5 + .5 * back(p));
    const item = it.lift != null ? { ...it, lift: t0 + it.lift * dur } : it;   // lift: a share of the beat
    ICON[v.mixed ? v.mixed[i] : v.icon](ctx, it.hi ? { ...col, body: C.accent } : col, s, item, t);
    ctx.restore();
    if (it.label) text(ctx, it.label, cx, cy + cellH * .48, { font: `700 ${v.labelSize || 36}px ${F.mono}`, align: 'center', color: it.hi ? C.accent : C.ink, alpha: a * clamp(p * 2) });
  });
  if (v.counter) {
    const n = Math.round(v.counter.to * easeOut(prog(t, t0 + .3, dur * .7)));
    text(ctx, `${fmtNum(n)} ${v.counter.unit}`, W / 2, 1460, { font: `800 72px ${F.display}`, align: 'center', color: C.accent, alpha: a });
  }
}

// ---- stack: many small bars piling into one tall column, next to one honest column
function stack(ctx, v, t0, t, a, dur, C, top) {
  const yB = 1400, scale = (yB - top - 80) / v.total;
  const n = v.pieces.length, x1 = 300, x2 = 700, w = 180;
  let y = yB;
  v.pieces.forEach((h, i) => {
    const p = easeOut(prog(t, t0 + .2 + i * (dur * .5) / n, .35));
    if (p <= 0) return;
    const hh = h * scale;
    ctx.save(); ctx.globalAlpha = a * p; ctx.fillStyle = i % 2 ? C.accent : C.ink;
    rrect(ctx, x1 - w / 2, y - hh - (1 - p) * 80, w, Math.max(4, hh - 3), 6); ctx.fill(); ctx.restore();
    y -= hh;
  });
  const done = easeOut(prog(t, t0 + .3 + dur * .5, .5));
  text(ctx, v.leftLabel, x1, yB + 56, { font: `700 38px ${F.body}`, align: 'center', alpha: a });
  text(ctx, v.leftValue, x1, y - 30, { font: `800 64px ${F.display}`, align: 'center', color: C.ink, alpha: a * done });
  const pr = easeOut(prog(t, t0 + dur * .65, .6));
  const hr = v.right * scale * pr;
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = C.accent;
  if (pr > 0) { rrect(ctx, x2 - w / 2, yB - hr, w, hr, 8); ctx.fill(); }
  ctx.restore();
  text(ctx, v.rightLabel, x2, yB + 56, { font: `700 38px ${F.body}`, align: 'center', alpha: a * clamp(pr * 3) });
  text(ctx, v.rightValue, x2, yB - hr - 30, { font: `800 64px ${F.display}`, align: 'center', color: C.accent, alpha: a * pr });
}

// ---- histogram: many repeated tests of one effect; the ones past the bar are «wins»
function histogram(ctx, v, t0, t, a, dur, C, top) {
  const x0 = 100, x1 = 980, yB = 1300, hMax = yB - top - 120;
  const lo = v.from, hi = v.to, bins = 36, bw = (x1 - x0) / bins;
  const pdf = x => Math.exp(-((x - v.mean) ** 2) / (2 * v.sd ** 2));
  const xOf = val => x0 + (val - lo) / (hi - lo) * (x1 - x0);
  for (let b = 0; b < bins; b++) {
    const val = lo + (b + .5) * (hi - lo) / bins, h = pdf(val) * hMax;
    const p = easeOut(prog(t, t0 + .2 + b * .025, .5));
    const win = val >= v.bar;
    ctx.save(); ctx.globalAlpha = a * p; ctx.fillStyle = win && t > t0 + dur * .45 ? C.accent : C.line;
    rrect(ctx, x0 + b * bw + 2, yB - h * p, bw - 4, h * p, 4); ctx.fill(); ctx.restore();
  }
  // the three lines get their labels on different rows so they never overlap
  const ax = (val, label, color, row, align) => {
    const x = xOf(val), y = top + 20 + row * 52;
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.moveTo(x, yB + 10); ctx.lineTo(x, y + 14); ctx.stroke(); ctx.restore();
    text(ctx, label, x + (align === 'left' ? 12 : align === 'right' ? -12 : 0), y, { font: `700 34px ${F.mono}`, align, color, alpha: a });
  };
  ax(v.mean, v.meanLabel, C.ink, 0, 'right');
  if (t > t0 + dur * .3) ax(v.bar, v.barLabel, C.muted, 1, 'left');
  if (t > t0 + dur * .55) ax(v.winMean, v.winLabel, C.accent, 2, 'left');
  text(ctx, v.axis, (x0 + x1) / 2, yB + 60, { font: `600 32px ${F.body}`, align: 'center', color: C.muted, alpha: a });
}

// ---- arena: hawk-dove at the Cornucopia. n tributes on a ring; as the loot-to-fight-cost ratio r = V/D moves
// from `from` to `to`, the stable share r of them runs to the horn (accent), the rest back off to the edge.
// With `payoff`, a bar shows each tribute's average payoff (V/2)(1 − V/D) as a share of its best, 4r(1 − r).
// labels: { run: 'of 48 run in', ratio: 'loot ÷ cost of a fight', payoff: 'each tribute gets' }
function arena(ctx, v, t0, t, a, dur, C, top) {
  const n = v.n || 24, R = v.r || 300, cx = W / 2, cy = top + 40 + R;
  const r = v.from + (v.to - v.from) * easeInOut(prog(t, t0 + .4, Math.max(1, dur * .7)));
  const order = Array.from({ length: n }, (_, i) => i), rnd = rng(v.seed || 24);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const appear = easeOut(prog(t, t0, .5));
  ctx.save(); ctx.globalAlpha = a * appear;
  // the ring of plates and the horn in the middle
  ctx.strokeStyle = C.line; ctx.lineWidth = 3; ctx.setLineDash([6, 12]);
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#E3A21A';
  ctx.beginPath(); ctx.moveTo(cx - 70, cy - 46); ctx.quadraticCurveTo(cx + 40, cy - 70, cx + 78, cy + 14);
  ctx.quadraticCurveTo(cx + 20, cy - 4, cx - 70, cy + 46); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(cx - 70, cy, 16, 46, 0, 0, 7); ctx.fill();
  const k = r * n;
  order.forEach((who, rank) => {
    const run = clamp(k - rank);                       // 0 backs off, 1 runs to the horn
    const ang = -Math.PI / 2 + who * 2 * Math.PI / n;
    const rad = R * (1 + .06 * (1 - run) * clamp(k) - .58 * easeInOut(run));
    ctx.fillStyle = run > .5 ? C.accent : C.ink;
    ctx.beginPath(); ctx.arc(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad, n > 30 ? 13 : 20, 0, 7); ctx.fill();
  });
  ctx.restore();
  const L = v.labels || {}, y = cy + R + 110;
  text(ctx, `${Math.round(k)} ${L.run || ''}`, W / 2, y, { font: `800 56px ${F.display}`, align: 'center', color: C.accent, alpha: a * appear });
  text(ctx, `${L.ratio || ''}: ${Math.round(r * 100)}%`, W / 2, y + 56, { font: `600 32px ${F.mono}`, align: 'center', color: C.muted, alpha: a * appear });
  if (!v.payoff) return;
  const pay = 4 * r * (1 - r), bw = 760, by = y + 100, bp = easeOut(prog(t, t0 + .3, .5));
  ctx.save(); ctx.globalAlpha = a * bp;
  ctx.fillStyle = C.line; rrect(ctx, (W - bw) / 2, by, bw, 40, 20); ctx.fill();
  if (pay > .01) { ctx.fillStyle = C.ink; rrect(ctx, (W - bw) / 2, by, Math.max(40, bw * pay), 40, 20); ctx.fill(); }
  ctx.restore();
  text(ctx, `${L.payoff || ''}: ${Math.round(pay * 100)}%`, W / 2, by + 92, { font: `700 36px ${F.body}`, align: 'center', color: C.ink, alpha: a * bp });
}

// ---- stats: a character sheet, one row per quality with ten pips; `to` (optional) moves points while it plays
// rows: [{ label, v, to? }], total: caption under the sheet (e.g. 'age 15 · 25 points')
function stats(ctx, v, t0, t, a, dur, C, top) {
  const rows = v.rows, rowH = Math.min(150, (1400 - top) / (rows.length + .6)), x0 = 80, px0 = 470, pip = 46, gap = 10;
  rows.forEach((r, k) => {
    const y = top + 40 + k * rowH, p = easeOut(prog(t, t0 + .2 + k * .18, .5));
    const val = r.to == null ? r.v : Math.round(r.v + (r.to - r.v) * easeInOut(prog(t, t0 + dur * .45, dur * .3)));
    text(ctx, r.label, x0, y + pip * .72, { font: `700 44px ${F.body}`, color: C.ink, alpha: a * p });
    ctx.save(); ctx.globalAlpha = a * p;
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = i < val ? C.accent : C.line;
      rrect(ctx, px0 + i * (pip + gap), y, pip, pip, 10); ctx.fill();
    }
    ctx.restore();
  });
  if (v.total) text(ctx, v.total, W / 2, top + 40 + rows.length * rowH + 50, { font: `600 34px ${F.mono}`, align: 'center', color: C.muted, alpha: a * easeOut(prog(t, t0 + 1, .5)) });
}


// ---- holiday paradoxes (blog/holiday-paradoxes) ----

// ---- ring: Secret Santa. Each handover chain is drawn as its own circle of people, arrows from giver to
// recipient, appearing one by one in handing-over order: one draw that makes one circle, or one that splits.
// perm[i] = whom i gives to; names: one per person; label: a line under the picture
function ring(ctx, v, t0, t, a, dur, C, top) {
  const n = v.perm.length, nodeR = 52;
  const seen = new Set(), cycles = [];
  for (let s = 0; s < n; s++) {
    if (seen.has(s)) continue;
    const cyc = []; let k = s;
    do { seen.add(k); cyc.push(k); k = v.perm[k]; } while (k !== s);
    cycles.push(cyc);
  }
  // layout: one big circle, or the big chain on the left and the smaller ones stacked on the right
  const H0 = 760, cy0 = top + 40 + H0 / 2, circles = cycles.length === 1
    ? [{ cx: W / 2, cy: cy0, R: 320 }]
    : cycles.map((c, i) => i === 0 ? { cx: 400, cy: cy0, R: 250 } : { cx: 860, cy: cy0 - 120 + (i - 1) * 330, R: 120 });
  const step = Math.min(.5, dur * .6 / n);
  let k = 0;
  const appear = easeOut(prog(t, t0, .5));
  ctx.save(); ctx.globalAlpha = a * appear;
  cycles.forEach((cyc, ci) => {
    const { cx, cy, R } = circles[ci], m = cyc.length, col = ci === 0 ? C.ink : C.accent;
    const ang = j => -Math.PI / 2 + j * 2 * Math.PI / m;
    cyc.forEach((g, j) => {
      const p = easeOut(prog(t, t0 + .5 + (k++) * step, step * 1.4));
      if (p <= 0) return;
      // an arc along the circle from this person to the next one in the chain
      const gap = Math.asin(Math.min(1, (nodeR + 12) / R)) * (m === 2 ? 1.3 : 1);
      const a0 = ang(j) + gap, a1 = ang(j + 1) - gap, ae = a0 + (a1 - a0) * p;
      ctx.strokeStyle = col; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(cx, cy, R, a0, ae - .04); ctx.stroke();
      if (p > .3) {
        const hx = cx + R * Math.cos(ae), hy = cy + R * Math.sin(ae), tx = -Math.sin(ae), ty = Math.cos(ae);
        ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(hx + tx * 8, hy + ty * 8);
        ctx.lineTo(hx - tx * 26 - ty * 15, hy - ty * 26 + tx * 15); ctx.lineTo(hx - tx * 26 + ty * 15, hy - ty * 26 - tx * 15);
        ctx.closePath(); ctx.fill();
      }
    });
    cyc.forEach((g, j) => {
      const x = cx + R * Math.cos(ang(j)), y = cy + R * Math.sin(ang(j)), hot = ci > 0;
      ctx.fillStyle = hot ? C.accent : C.surface; ctx.strokeStyle = hot ? C.accent : C.ink; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(x, y, nodeR, 0, 7); ctx.fill(); ctx.stroke();
      text(ctx, v.names[g], x, y + 10, { font: `700 28px ${F.body}`, align: 'center', color: hot ? '#fff' : C.ink });
    });
  });
  ctx.restore();
  if (v.label) text(ctx, v.label, W / 2, cy0 + H0 / 2 + 90, { font: `700 44px ${F.body}`, align: 'center', color: C.accent, maxW: 900, lh: 56,
    alpha: a * easeOut(prog(t, t0 + .5 + n * step, .5)) });
}

// ---- split: one price on a plate, then the plate breaks into n equal slices; yours is the accent one
// price: '$15', n: 6, share: '$2.50', whole: 'your dessert', yours: 'you pay', note: a line at the bottom
function split(ctx, v, t0, t, a, dur, C, top) {
  const n = v.n, R = 230, cx = W / 2, cy = top + 70 + R;
  const ps = easeOut(prog(t, t0 + .2, .5)), pk = easeInOut(prog(t, t0 + dur * .35, .8));
  ctx.save(); ctx.globalAlpha = a * ps;
  for (let i = 0; i < n; i++) {
    const a0 = -Math.PI / 2 + i * 2 * Math.PI / n, a1 = a0 + 2 * Math.PI / n, mid = (a0 + a1) / 2, off = 50 * pk;
    const x = cx + Math.cos(mid) * off, y = cy + Math.sin(mid) * off;
    ctx.fillStyle = i === 0 && pk > .5 ? C.accent : C.surface; ctx.strokeStyle = C.ink; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, R * (.85 + .15 * back(ps)), a0, a1); ctx.closePath(); ctx.fill();
    if (pk > .02) ctx.stroke();
  }
  if (pk < .02) { ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, R * (.85 + .15 * back(ps)), 0, 7); ctx.stroke(); }
  ctx.restore();
  // the whole price fades out as the slices part; each slice gets the share
  text(ctx, v.price, cx, cy + 40, { font: `800 120px ${F.display}`, align: 'center', color: C.ink, alpha: a * ps * (1 - pk) });
  for (let i = 0; i < n; i++) {
    const mid = -Math.PI / 2 + (i + .5) * 2 * Math.PI / n, rr = R * .62 + 50 * pk;
    text(ctx, v.share, cx + Math.cos(mid) * rr, cy + Math.sin(mid) * rr + 14, { font: `800 40px ${F.display}`, align: 'center',
      color: i === 0 ? '#fff' : C.ink, alpha: a * pk });
  }
  text(ctx, pk > .5 ? v.yours : v.whole, W / 2, cy + R + 120, { font: `700 46px ${F.body}`, align: 'center', color: pk > .5 ? C.accent : C.ink, maxW: 900, lh: 58, alpha: a * ps });
  if (v.note) text(ctx, v.note, W / 2, cy + R + 190, { font: `600 34px ${F.mono}`, align: 'center', color: C.muted, maxW: 900, lh: 44, alpha: a * easeOut(prog(t, t0 + dur * .6, .5)) });
}

// ---- dance: Granovetter's thresholds. 100 guests as numbered dots; the number is how many must already dance.
// tired: guest 1's threshold turns into 2 (at a third of the beat); run: the cascade plays (counter below);
// hi: dots to ring (e.g. the first few)
function dance(ctx, v, t0, t, a, dur, C, top) {
  const th = Array.from({ length: 100 }, (_, i) => i);
  const turn = v.tired ? easeOut(prog(t, t0 + dur * (v.tiredAt ?? .3), .5)) : 0;
  if (turn > .5) th[1] = 2;
  // the cascade: step by step, everyone whose threshold is at most the number dancing joins
  const steps = [0];
  for (let k = 0; k < 120; k++) { const m = th.filter(x => x <= steps[steps.length - 1]).length; if (m === steps[steps.length - 1]) break; steps.push(m); }
  const sp = v.run ? prog(t, t0 + dur * (v.runAt ?? .15), dur * .6) : 0;
  const dancing = v.run ? steps[Math.min(steps.length - 1, Math.floor(sp * steps.length))] : 0;
  const cols = 10, cell = 86, x0 = (W - cell * (cols - 1)) / 2, y0 = top + 60, r = 36;
  const appear = prog(t, t0, .8);
  for (let i = 0; i < 100; i++) {
    const col = i % cols, row = Math.floor(i / cols);
    if (row / 10 > appear * 1.2) continue;
    const x = x0 + col * cell, y = y0 + row * cell;
    const isOn = v.run && i < dancing;
    const bob = isOn ? Math.sin((t - t0) * 9 + i) * 5 : 0;
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = isOn ? C.accent : C.surface; ctx.strokeStyle = (v.hi || []).includes(i) || (v.tired && i === 1) ? C.accent : C.line; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, y + bob, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
    const lab = v.tired && i === 1 ? (turn > .5 ? '2' : '1') : String(th[i]);
    text(ctx, lab, x, y + bob + 10, { font: `700 ${lab.length > 1 ? 26 : 30}px ${F.mono}`, align: 'center', color: isOn ? '#fff' : (v.tired && i === 1 && turn > .5 ? C.accent : C.ink), alpha: a });
  }
  if (v.tired) {   // a ring pulse on the tired guest when the number changes
    const x = x0 + cell, y = y0, p = prog(t, t0 + dur * (v.tiredAt ?? .3), 1.2);
    if (p > 0 && p < 1) { ctx.save(); ctx.globalAlpha = a * (1 - p); ctx.strokeStyle = C.accent; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, r + 10 + 80 * p, 0, 7); ctx.stroke(); ctx.restore(); }
  }
  const yb = y0 + 9 * cell + 110;
  if (v.run) text(ctx, `${dancing} ${v.unit || 'dancing'}`, W / 2, yb, { font: `800 64px ${F.display}`, align: 'center', color: C.accent, alpha: a * easeOut(prog(t, t0 + dur * (v.runAt ?? .15), .4)) });
  else if (v.label) text(ctx, v.label, W / 2, yb, { font: `700 42px ${F.body}`, align: 'center', color: C.ink, maxW: 900, lh: 54, alpha: a * easeOut(prog(t, t0 + .8, .5)) });
}

// ---- busy: a cashier's hour as a bar; ink = serving, accent gaps = free minutes. rows: [{ load, label }]
function busy(ctx, v, t0, t, a, dur, C, top) {
  const x0 = 80, bw = 920, bh = 150;
  v.rows.forEach((row, k) => {
    const y = top + 80 + k * 300, at = t0 + .3 + k * dur * .4;
    const p = easeInOut(prog(t, at, Math.min(1.6, dur * .3)));
    if (p <= 0) return;
    text(ctx, row.label, x0, y - 26, { font: `700 44px ${F.body}`, color: C.ink, alpha: a * clamp(p * 3) });
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = C.ink; rrect(ctx, x0, y, bw * p, bh, 18); ctx.fill();
    // free minutes: 12 gaps spread over the hour, their total width = 1 − load
    const rnd = rng(11 + k), gaps = 6, free = (1 - row.load) * bw, ws = Array.from({ length: gaps }, () => .5 + rnd());
    const sum = ws.reduce((x, y) => x + y, 0);
    ctx.fillStyle = C.accent;
    ws.forEach((w, g) => {
      const gx = x0 + bw * (g + .5) / gaps, gw = free * w / sum;
      if (gx - x0 < bw * p) ctx.fillRect(gx - gw / 2, y + 6, gw, bh - 12);
    });
    ctx.restore();
    text(ctx, row.note, x0, y + bh + 56, { font: `600 36px ${F.mono}`, color: C.muted, alpha: a * easeOut(prog(t, at + .8, .5)) });
  });
}

// ---- bulbs: a string of n bulbs wired in series, zig-zag across the frame; they light one after another.
// dead: the bulb that burns out at share `deadAt` of the beat; the whole string goes dark right after
function bulbs(ctx, v, t0, t, a, dur, C, top) {
  const n = v.n || 100, cols = 10, rows = Math.ceil(n / cols), cw = 92, rh = Math.min(84, (1400 - top) / rows);
  const x0 = (W - cw * (cols - 1)) / 2, y0 = top + 50;
  const pos = i => { const r = Math.floor(i / cols), c = r % 2 ? cols - 1 - (i % cols) : i % cols; return [x0 + c * cw, y0 + r * rh]; };
  const lit = Math.floor(n * easeInOut(prog(t, t0 + .2, Math.min(2.4, dur * .45))));
  const dead = v.dead != null && t > t0 + dur * v.deadAt, dark = dead && t > t0 + dur * v.deadAt + .45;
  const hues = ['#FFC94D', '#FF6B6B', '#6FD08C', '#6FB7FF'];
  ctx.save(); ctx.globalAlpha = a;
  // the wire
  ctx.strokeStyle = C.muted; ctx.lineWidth = 3; ctx.beginPath();
  for (let i = 0; i < n; i++) { const [x, y] = pos(i); i ? ctx.lineTo(x, y - 22) : ctx.moveTo(x, y - 22); }
  ctx.stroke();
  for (let i = 0; i < n; i++) {
    const [x, y] = pos(i), on = i < lit && !dark && !(dead && i === v.dead);
    const col = hues[i % 4], tw = on ? .75 + .25 * Math.sin((t - t0) * 6 + i * 1.7) : 0;
    if (on) {
      const g = ctx.createRadialGradient(x, y, 2, x, y, 40);
      g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = a * .55 * tw; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 40, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = a;
    ctx.fillStyle = on ? col : (dead && i === v.dead ? '#3A3A3A' : C.line);
    ctx.beginPath(); ctx.ellipse(x, y, 14, 19, 0, 0, 7); ctx.fill();
    ctx.fillStyle = C.muted; ctx.fillRect(x - 7, y - 26, 14, 9);
    if (dead && i === v.dead) {   // a cross on the dead bulb
      ctx.strokeStyle = C.accent; ctx.lineWidth = 6; ctx.beginPath();
      ctx.moveTo(x - 22, y - 22); ctx.lineTo(x + 22, y + 22); ctx.moveTo(x + 22, y - 22); ctx.lineTo(x - 22, y + 22); ctx.stroke();
    }
  }
  ctx.restore();
  if (v.label) text(ctx, dark && v.darkLabel ? v.darkLabel : v.label, W / 2, y0 + (rows - 1) * rh + 110, { font: `700 44px ${F.body}`, align: 'center',
    color: dark ? C.accent : C.ink, maxW: 900, lh: 56, alpha: a * easeOut(prog(t, t0 + .6, .5)) });
}

// ---- road: home → parents and back; the car drives each leg at its speed (time on screen ∝ real time).
// legs: [{ speed, label }], km, from, to; times: show each leg's hours as a bar under the road
function road(ctx, v, t0, t, a, dur, C, top) {
  const xa = 150, xb = 930, y = top + 250;
  const T = v.legs.map(l => v.km / l.speed), tot = T[0] + T[1];
  const span = dur * .7, p = prog(t, t0 + .4, span), tt = p * tot;
  const leg = tt < T[0] ? 0 : 1, f = leg === 0 ? tt / T[0] : Math.min(1, (tt - T[0]) / T[1]);
  const cx = leg === 0 ? xa + (xb - xa) * f : xb - (xb - xa) * f;
  ctx.save(); ctx.globalAlpha = a;
  ctx.strokeStyle = C.ink; ctx.lineWidth = 14; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(xa, y); ctx.lineTo(xb, y); ctx.stroke();
  ctx.strokeStyle = C.surface; ctx.lineWidth = 3; ctx.setLineDash([22, 18]);
  ctx.beginPath(); ctx.moveTo(xa, y); ctx.lineTo(xb, y); ctx.stroke(); ctx.setLineDash([]);
  // two houses
  [[xa, v.from], [xb, v.to]].forEach(([x]) => {
    ctx.fillStyle = C.ink; ctx.fillRect(x - 40, y - 110, 80, 60);
    ctx.beginPath(); ctx.moveTo(x - 52, y - 108); ctx.lineTo(x, y - 156); ctx.lineTo(x + 52, y - 108); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FFC94D'; ctx.fillRect(x - 12, y - 92, 24, 24);
  });
  // the car, facing where it drives
  ctx.translate(cx, y - 44); if (leg === 1) ctx.scale(-1, 1);
  ctx.fillStyle = C.accent; rrect(ctx, -60, -20, 120, 36, 12); ctx.fill(); rrect(ctx, -30, -46, 64, 30, 10); ctx.fill();
  ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(-34, 18, 14, 0, 7); ctx.arc(34, 18, 14, 0, 7); ctx.fill();
  ctx.restore();
  text(ctx, v.from, xa, y + 70, { font: `700 36px ${F.body}`, align: 'center', color: C.ink, alpha: a });
  text(ctx, v.to, xb, y + 70, { font: `700 36px ${F.body}`, align: 'center', color: C.ink, alpha: a });
  text(ctx, `${v.km} km`, W / 2, y - 190, { font: `800 56px ${F.display}`, align: 'center', color: C.ink, alpha: a });
  v.legs.forEach((l, k) => {
    const yy = y + 200 + k * 190, on = k === 0 || tt >= T[0];
    text(ctx, l.label, 80, yy, { font: `700 46px ${F.body}`, color: k === leg ? C.accent : C.ink, alpha: a * (on ? 1 : .35) });
    if (!v.times) return;
    const share = k === 0 ? Math.min(tt, T[0]) : Math.max(0, tt - T[0]);
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = C.line; rrect(ctx, 80, yy + 30, 920 * T[k] / T[0] * .8, 50, 25); ctx.fill();
    ctx.fillStyle = k ? C.accent : C.ink; if (share > 0) { rrect(ctx, 80, yy + 30, Math.max(50, 920 * share / T[0] * .8), 50, 25); ctx.fill(); }
    ctx.restore();
    if (share >= T[k] - 1e-9) text(ctx, l.time, 80 + 920 * T[k] / T[0] * .8 + 24, yy + 70, { font: `700 40px ${F.mono}`, color: C.ink, alpha: a });
  });
}

// the long road video's pictures (visuals-road.mjs) in a short: the same models, drawn in the box below the title
// (80 px margins, down to 1450 px); kinds lanes, column, wave, amber
const ROAD_SHORT = Object.fromEntries(['lanes', 'column', 'wave', 'amber'].map(k => [k,
  (ctx, v, t0, t, a, dur, C, top) => ROAD_VIS[k](ctx, C, v, { x: 80, y: top, w: 920, h: (v.h || 1450) - top }, t0, t, a, dur)]));

export const VISUALS = { dots, scatter, tower, icons, stack, histogram, arena, stats, ring, split, dance, busy, bulbs, road, ...PUZZLE_VISUALS, ...ROAD_SHORT, ...JOKE_VISUALS, ...LOOP_VISUALS, ...BRIDGE_VISUALS, ...JAM_VISUALS };
