// Pictures for the long road video (long-road-paradoxes.mjs): the article's own models, drawn on the 1920×1080 frame.
// Same signature as the pictures in long.mjs: (ctx, C, v, box {x, y, w, h}, t0, t, alpha, length of the beat).
// The colours follow the page: slow stretches #F2C9C4, fast #CFE8D6, your car blue, cars coloured by speed.
import { F, clamp, prog, easeOut, easeInOut, text, rrect } from './lib.mjs';
import { lanes, laneJam, LANES, column, ring, drive, green, WAVE, stopDist, goDist, speedCol } from './road-models.mjs';

const SLOW = '#F2C9C4', FAST = '#CFE8D6', YOU = '#2A6FD1', ROAD = '#3A3F4B', RED = '#D64545', GREEN = '#2E9E6B';
const kmh = v => Math.round(v * 3.6);

function car(ctx, x, y, len, wid, fill, you) {
  ctx.fillStyle = fill; rrect(ctx, x - len / 2, y - wid / 2, len, wid, wid * .3); ctx.fill();
  if (you) { ctx.strokeStyle = YOU; ctx.lineWidth = 5; rrect(ctx, x - len / 2 - 6, y - wid / 2 - 6, len + 12, wid + 12, wid * .4); ctx.stroke(); }
}

// ---------- 1. two lanes from above, the camera riding with your car
// model time of a beat: from + rate × elapsed, or, with `to`, reaching `to` at 90% of the spoken line and holding there,
// so the picture lands on the number the narration says whatever the voice's pace
const fitT = (v, from0, rate0, el, dur) => { const f = v.from ?? from0, e = Math.max(0, el);
  return v.to != null ? f + Math.min(1, e / Math.max(1, dur * .9)) * (v.to - f) : f + e * (v.rate ?? rate0); };
// v: { from (s of model time at the start), rate (model s per video s) or to (model s at the end), labels: [you, next], meter: [nextFaster, youFaster] }
function lanesVis(ctx, C, v, b, t0, t, a, dur) {
  const P = lanes(), q = easeOut(prog(t, t0, .6));
  const T = fitT(v, 400, 6, t - t0, dur);
  const k = P.at(T), xc = P.X[k], span = v.span || 300, ppm = b.w / span, x0 = b.x;   // span, laneH, dy: a closer view for shorts
  const laneH = v.laneH || 130, yTop = b.y + 60 + (v.dy || 0), lanesY = [yTop + laneH * 1.5, yTop + laneH * .5];   // 0 yours (lower), 1 next (upper)
  const sx = x => x0 + (x - xc + span * .42) * ppm;
  ctx.save(); ctx.globalAlpha = a * q;
  ctx.beginPath(); ctx.rect(b.x, yTop - 10, b.w, laneH * 2 + 20); ctx.clip();
  // the stretches of jam and freer flow, per lane
  for (let lane = 0; lane < 2; lane++) {
    const yy = lanesY[lane] - laneH / 2;
    for (let px = 0; px < b.w; px += 6) {
      const x = xc - span * .42 + px / ppm;
      ctx.fillStyle = laneJam(x, T, lane) ? SLOW : FAST; ctx.fillRect(b.x + px, yy, 6.5, laneH);
    }
  }
  // lane markings
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.setLineDash([36, 30]); ctx.lineDashOffset = (xc * ppm) % 66;
  ctx.beginPath(); ctx.moveTo(b.x, yTop + laneH); ctx.lineTo(b.x + b.w, yTop + laneH); ctx.stroke(); ctx.setLineDash([]);
  // cars: everyone follows the same path, a fixed time apart (dense in a jam, sparse in the freer flow)
  const GAPT = 2.3, len = 5.2 * ppm, wid = v.carW || laneH * .3;
  for (let lane = 0; lane < 2; lane++) {
    for (let j = -60; j <= 60; j++) {
      if (lane === 0 && j === 0) continue;
      const Tk = T + j * GAPT + (lane ? 1.1 : 0); if (Tk < 0) continue;
      const kk = P.at(Tk), x = P.X[kk] - (lane ? LANES.L : 0), X = sx(x);
      if (X < b.x - 60 || X > b.x + b.w + 60) continue;
      car(ctx, X, lanesY[lane], len, wid, laneJam(x, T, lane) ? '#8E3B36' : '#2F6B4C');
    }
  }
  car(ctx, sx(xc), lanesY[0], len, wid, YOU, true);
  ctx.restore();
  // labels on the left of each lane
  const lab = v.labels || ['Your lane', 'Next lane'];
  text(ctx, lab[1], b.x, yTop - 24, { font: `600 26px ${F.mono}`, color: C.muted, alpha: a * q });
  text(ctx, `${lab[0]} · ${kmh(P.jam[k] ? LANES.VJ : LANES.VF)} ${v.unit || 'km/h'}`, b.x, yTop + laneH * 2 + 48, { font: `700 30px ${F.mono}`, color: YOU, alpha: a * q });
  if (v.legend) text(ctx, v.legend, b.x, yTop + laneH * 2 + 120, { font: `500 30px ${F.mono}`, color: C.muted, alpha: a * q, maxW: b.w, lh: 42 });
  // the meter: how much of the time the next lane has been faster so far
  if (!v.meter) return;
  // the share since this beat began (the model has run for a while before it, so the waves are settled)
  const k0 = P.at(v.from ?? 400), s = k > k0 ? (P.share[k] * (k + 1) - P.share[k0] * (k0 + 1)) / (k - k0) : P.jam[k0];
  const my = yTop + laneH * 2 + 120, mw = b.w;
  ctx.save(); ctx.globalAlpha = a * q;
  ctx.fillStyle = C.line; rrect(ctx, b.x, my, mw, 44, 22); ctx.fill();
  ctx.fillStyle = C.accent; rrect(ctx, b.x, my, Math.max(44, mw * s), 44, 22); ctx.fill();
  // the long-run share (72.2%), which the running share settles towards
  const lr = (LANES.L / (LANES.VJ + LANES.BACK)) / (LANES.L / (LANES.VJ + LANES.BACK) + LANES.L / (LANES.VF + LANES.BACK));
  ctx.fillStyle = C.ink; ctx.fillRect(b.x + mw * lr - 2, my - 14, 4, 72);
  ctx.restore();
  if (v.longRun) text(ctx, `${v.longRun} ${Math.round(lr * 100)}%`, b.x + mw * lr, my - 26, { font: `600 26px ${F.mono}`, color: C.ink, align: 'center', alpha: a * q });
  text(ctx, `${v.meter[0]} ${Math.round(s * 100)}%`, b.x, my + 100, { font: `800 44px ${F.display}`, color: C.accent, alpha: a * q });
  text(ctx, `${v.meter[1]} ${100 - Math.round(s * 100)}%`, b.x + b.w, my + 100, { font: `700 36px ${F.body}`, color: C.muted, align: 'right', alpha: a * q });
}

// ---------- 2. the column of 40, one row per way of braking: the road on top, below it each car's lowest speed so far
// v: { rows: [{ mode, label }], rate, foot }
function columnVis(ctx, C, v, b, t0, t, a, dur) {
  const q = easeOut(prog(t, t0, .6)), rows = v.rows, rh = b.h / rows.length;
  const T = Math.max(0, t - t0 - .6) * (v.rate === 'fit' ? 60 / Math.max(1, dur * .7) : v.rate ?? 2.2);
  rows.forEach((r, ri) => {
    const m = column(r.mode), f = m.at(T), N = m.N, y0 = b.y + ri * rh;
    const span = 440, ppm = (b.w - 40) / span, lead = f.x[0];
    const sx = x => b.x + b.w - 20 - (lead - x + 6) * ppm;
    text(ctx, r.label, b.x, y0 + 30, { font: `700 32px ${F.body}`, color: C.ink, alpha: a * q });
    ctx.save(); ctx.globalAlpha = a * q;
    ctx.fillStyle = ROAD; rrect(ctx, b.x, y0 + 52, b.w, 40, 10); ctx.fill();
    for (let i = 0; i < N; i++) { const X = sx(f.x[i]); if (X < b.x - 10) continue; car(ctx, X, y0 + 72, m.CAR * ppm * 1.1, 22, speedCol(f.v[i]), i === m.YOU); }
    // bars: lowest speed each car has braked to (only falls), in the column's order, tail on the left
    const by0 = y0 + 120, bh = rh - 175, bw = (b.w - 20) / N;
    for (let i = 0; i < N; i++) {
      const X = b.x + b.w - (i + .5) * bw - 10, h = bh * f.minv[i] / m.V0;
      ctx.fillStyle = i === m.YOU ? YOU : speedCol(f.minv[i]);
      rrect(ctx, X - bw * .34, by0 + bh - Math.max(3, h), bw * .68, Math.max(3, h), 3); ctx.fill();
    }
    ctx.restore();
    const stopped = f.minv.filter(z => z < 1 / 3.6).length;
    text(ctx, r.count ? r.count(stopped) : `${stopped} stopped`, b.x + b.w, y0 + 30, { font: `800 34px ${F.display}`, color: stopped ? RED : GREEN, align: 'right', alpha: a * q });
  });
  if (v.foot) text(ctx, v.foot, b.x, b.y + b.h + 6, { font: `500 26px ${F.mono}`, color: C.muted, alpha: a * q });
}

// ---------- 3. the ring of 22 (the jam forming by itself)
// v: { from, rate or to (see fitT), label(mean km/h, standing) }
function ringVis(ctx, C, v, b, t0, t, a, dur) {
  const m = ring(), q = easeOut(prog(t, t0, .6)), T = fitT(v, 0, 8, t - t0, dur);
  const f = m.at(T), R = Math.min(b.w, b.h) * .34, cx = b.x + b.w / 2, cy = b.y + b.h * .40;
  ctx.save(); ctx.globalAlpha = a * q;
  ctx.strokeStyle = ROAD; ctx.lineWidth = 64; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 3; ctx.setLineDash([18, 16]); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  for (let i = 0; i < m.N; i++) {
    const ang = f.x[i] / m.R * Math.PI * 2 - Math.PI / 2;
    ctx.save(); ctx.translate(cx + Math.cos(ang) * R, cy + Math.sin(ang) * R); ctx.rotate(ang + Math.PI / 2);
    ctx.fillStyle = speedCol(f.v[i]); rrect(ctx, -32, -15, 64, 30, 8); ctx.fill(); ctx.restore();
  }
  ctx.restore();
  const mean = f.v.reduce((p, z) => p + z, 0) / m.N, standing = f.v.filter(z => z < .5).length;
  text(ctx, v.label ? v.label(kmh(mean), standing) : `${kmh(mean)} km/h · ${standing} standing`, cx, cy + 14, { font: `800 52px ${F.display}`, color: standing ? RED : C.ink, align: 'center', alpha: a * q, dy: R + 120 });
  if (v.note) text(ctx, v.note, cx, cy + R + 190, { font: `500 28px ${F.mono}`, color: C.muted, align: 'center', alpha: a * q });
}

// ---------- 4. the green wave as a time-space diagram: lights as rows of green and red, cars as lines
// v: { cars: [{ kmh, hi, label }], tmax, xlabel, ylabel }
function waveVis(ctx, C, v, b, t0, t, a, dur) {
  const q = easeOut(prog(t, t0, .6)), TM = v.tmax || 300, END = WAVE.X[WAVE.X.length - 1];
  const L = b.x + 90, R = b.x + b.w - (v.rpad ?? 330), Tp = b.y + (v.top ?? 30), B = b.y + b.h - 80;   // rpad, top: room for a short
  const X = s => L + s / TM * (R - L), Y = d => B - d / END * (B - Tp);
  ctx.save(); ctx.globalAlpha = a * q;
  WAVE.X.forEach((d, i) => {
    if (!i) return;
    for (let s = 0; s < TM; s += 1) { ctx.fillStyle = green(i, s) ? GREEN : RED; ctx.globalAlpha = a * q * (green(i, s) ? .55 : .8); ctx.fillRect(X(s), Y(d) - 5, X(s + 1) - X(s) + .5, 10); }
  });
  ctx.restore();
  text(ctx, v.xlabel || 'time →', R, B + 54, { font: `500 26px ${F.mono}`, color: C.muted, align: 'right', alpha: a * q });
  text(ctx, v.ylabel || 'distance ↑', L - 20, Tp - (v.top ? 40 : 2), { font: `500 26px ${F.mono}`, color: C.muted, alpha: a * q });
  const p = easeInOut(prog(t, t0 + .6, Math.max(2, dur * (v.drawShare || .7))));
  v.cars.forEach((c, ci) => {
    const d = drive(c.kmh), upto = d.t * p;
    ctx.save(); ctx.globalAlpha = a * q; ctx.strokeStyle = c.hi ? C.accent : C.ink; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath(); let last = d.path[0];
    d.path.forEach(([s, x], k) => { if (s > upto) return; last = [s, x]; k ? ctx.lineTo(X(s), Y(x)) : ctx.moveTo(X(s), Y(x)); });
    ctx.stroke();
    ctx.fillStyle = c.hi ? C.accent : C.ink; ctx.beginPath(); ctx.arc(X(last[0]), Y(last[1]), 12, 0, 7); ctx.fill();
    ctx.restore();
    const lq = easeOut(prog(p, .97, .03));
    if (c.label) text(ctx, c.label, R + 24, Y(END) + 14 + ci * 56, { font: `800 30px ${F.display}`, color: c.hi ? C.accent : C.ink, alpha: a * lq });
  });
}

// ---------- 5. amber: the zone where you can stop, the zone where you get through, and the gap between
// v: { from, to (km/h), labels: [stop, go, dilemma], unit }
function amberVis(ctx, C, v, b, t0, t, a, dur) {
  const q = easeOut(prog(t, t0, .6)), sp = (v.from ?? 50) + ((v.to ?? v.from ?? 50) - (v.from ?? 50)) * easeInOut(prog(t, t0 + dur * .3, dur * .4));
  const MAXD = 100, L = b.x + 40, R = b.x + b.w - 120, y = b.y + b.h * .42, hgt = 110;
  const X = d => R - d / MAXD * (R - L);
  const sd = stopDist(sp), gd = goDist(sp);
  ctx.save(); ctx.globalAlpha = a * q;
  ctx.fillStyle = ROAD; rrect(ctx, L, y, R - L, hgt, 14); ctx.fill();
  ctx.fillStyle = GREEN; ctx.globalAlpha = a * q * .85; ctx.fillRect(X(Math.min(gd, MAXD)), y + 12, R - X(Math.min(gd, MAXD)), hgt - 24);
  ctx.fillStyle = YOU; ctx.fillRect(L, y + 12, X(Math.min(sd, MAXD)) - L, hgt - 24);
  if (sd > gd + .3) { ctx.fillStyle = RED; ctx.globalAlpha = a * q; ctx.fillRect(X(sd), y + 12, X(gd) - X(sd), hgt - 24); }
  ctx.globalAlpha = a * q; ctx.fillStyle = '#fff'; ctx.fillRect(R, y - 20, 10, hgt + 40);     // stop line
  ctx.restore();
  // the light
  ctx.save(); ctx.globalAlpha = a * q; ctx.fillStyle = C.ink; rrect(ctx, R + 40, y - 30, 56, 160, 16); ctx.fill();
  ['#5A1E1E', '#F0B400', '#1E4A33'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(R + 68, y + 2 + i * 48, 18, 0, 7); ctx.fill(); });
  ctx.restore();
  const lab = v.labels || ['can stop', 'can get through', 'neither'];
  text(ctx, lab[0], L + 10, y + hgt + 54, { font: `700 30px ${F.body}`, color: YOU, alpha: a * q });
  text(ctx, lab[1], R - 10, y + hgt + 54, { font: `700 30px ${F.body}`, color: GREEN, align: 'right', alpha: a * q });
  if (sd > gd + 2) text(ctx, lab[2], (X(sd) + X(gd)) / 2, y - 30, { font: `800 34px ${F.display}`, color: RED, align: 'center', alpha: a * q * clamp((sd - gd) / 6) });
  text(ctx, `${Math.round(sp)} ${v.unit || 'km/h'}`, L, b.y + 20, { font: `800 64px ${F.display}`, color: sp > 50.5 ? RED : C.ink, alpha: a * q });
  text(ctx, v.foot || 'Amber: 3.3 s, set for 50 km/h', L, b.y + b.h - 20, { font: `500 28px ${F.mono}`, color: C.muted, alpha: a * q });
}

// ---------- 6. zipper: the same cars queued in one lane, or in two up to the narrowing
// v: { rows: [{ label, both }], n }
function zipperVis(ctx, C, v, b, t0, t, a, dur) {
  const q = easeOut(prog(t, t0, .6)), n = v.n || 24, rh = b.h / v.rows.length;
  v.rows.forEach((r, ri) => {
    const y0 = b.y + ri * rh + 40, laneH = 56, R = b.x + b.w - 160, cw = Math.min(58, (R - b.x - 50) / n);
    const p = easeOut(prog(t, t0 + .4 + ri * dur * .35, 1.4));
    text(ctx, r.label, b.x, y0, { font: `700 32px ${F.body}`, color: C.ink, alpha: a * q });
    ctx.save(); ctx.globalAlpha = a * q;
    ctx.fillStyle = ROAD; rrect(ctx, b.x, y0 + 26, R - b.x, laneH * 2, 10); ctx.fill();
    ctx.beginPath(); ctx.moveTo(R, y0 + 26); ctx.lineTo(R + 120, y0 + 26 + laneH * .5); ctx.lineTo(R + 160, y0 + 26 + laneH * .5); ctx.lineTo(R + 160, y0 + 26 + laneH * 1.5); ctx.lineTo(R + 120, y0 + 26 + laneH * 1.5); ctx.lineTo(R, y0 + 26 + laneH * 2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.setLineDash([24, 20]); ctx.beginPath(); ctx.moveTo(b.x, y0 + 26 + laneH); ctx.lineTo(R, y0 + 26 + laneH); ctx.stroke(); ctx.setLineDash([]);
    // a two-lane queue is `ratio` as long as the one-lane queue (MnDOT: up to 40% shorter, so 0.6)
    const len = r.both ? Math.round(n * (r.ratio ?? .6)) : n, cars = r.both ? 2 * len : n, shown = Math.round(cars * p);
    for (let i = 0; i < shown; i++) {
      const lane = r.both ? i % 2 : 0, pos = r.both ? Math.floor(i / 2) : i;
      car(ctx, R - 30 - pos * cw, y0 + 26 + laneH * (lane ? 1.5 : .5), cw * .78, 28, '#8E3B36');
    }
    ctx.restore();
    text(ctx, r.note || '', b.x, y0 + 26 + laneH * 2 + 56, { font: `800 34px ${F.display}`, color: r.both ? GREEN : RED, alpha: a * q * p });
  });
}

export const ROAD_VIS = { lanes: lanesVis, column: columnVis, roadring: ringVis, wave: waveVis, amber: amberVis, zipper: zipperVis };
