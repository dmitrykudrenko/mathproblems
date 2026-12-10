// Long horizontal videos (1920×1080) that tell a blog article from start to end: chapters, film footage,
// our own animated pictures, and one continuous narration. A video file is a spec:
//   export default makeLong({ url, tint, beats: [{ say, show, chapter? }, …] })
// Every text (say, chapter, titles, captions, labels, even a whole array or a formatter) can be a pair
// { en, uk }: the beats are resolved once per language, so both videos share one plan and one set of shots.
// `say` is one spoken line. The narration is read as one take (voice.mjs), and the lines follow each other
// with no added silence, except a breath before a new chapter, the guess pause after a question and a beat's `hold`.
// `chapter: 'The reaping'` on a beat starts a new part: its name stays in the top-right corner.
// `show` is what the screen holds while the line is said (any combination that makes sense):
//   clip: { src, at, len, x } or a list of them   footage over the whole frame, played back to back
//          (slowed to 0.55× at most to cover the line; never held on a frozen frame, so give enough shots)
//   part: { n, name }                       a big chapter card (over the clip, if any)
//   title, sub                              the left column when a visual is on the right; centred otherwise
//   caption                                 a lower third over the footage
//   visual: { kind, … }                     a picture on the right (or across the frame with `wide`)
//   question: { q, options }                the question, answer cards and a silent 4 s guess
//   end: { title, sub }                     the closing card with the article link (spec.url)
import { F, clamp, prog, easeOut, easeInOut, back, life, text, rrect, wrap, rng } from './lib.mjs';
import { frames, load } from './footage.mjs';

export const W = 1920, H = 1080;
const FPS = 30;
const M = 120;                          // side margin
const BRAND_Y = 92;
const LEAD = 0.25;                      // the picture changes a little before its line is heard
const GAP = 0.12, CHAPTER_GAP = 0.9, GUESS = 4;

const BASE = { paper: '#F6F1E8', surface: '#FFFFFF', ink: '#141A30', muted: '#5D5A66', line: '#DCD3C2' };
const ON_CLIP = { ink: '#FBF6EC', muted: '#D9CBB2', line: 'rgba(255,255,255,.35)', surface: 'rgba(28,18,10,.78)', paper: '#141A30' };

// { en, uk } → the language's value, anywhere in a spec
const isPair = x => x && typeof x === 'object' && !Array.isArray(x) && Object.keys(x).length === 2 && 'en' in x && 'uk' in x;
function loc(x, lang) {
  if (isPair(x)) return loc(x[lang], lang);
  if (Array.isArray(x)) return x.map(y => loc(y, lang));
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, loc(v, lang)]));
  return x;
}
const UI = {
  en: { part: 'PART', pause: 'Pause and make your guess', below: 'The link is in the description' },
  uk: { part: 'ЧАСТИНА', pause: 'Зупиніть відео і вгадайте', below: 'Посилання в описі' },
};

export function makeLong(spec) {
  const LIGHT = { ...BASE, tint: spec.tint || '#F3E4C4', accent: spec.accent || '#C2410C' };
  const DARK = { ...LIGHT, ...ON_CLIP, accent: spec.accentOnClip || '#FF8A4C' };
  // a video's own pictures join the shared ones (visuals-road.mjs for the road video)
  const VISX = { ...VIS, ...(spec.vis || {}) };
  // the background's slow motion: rising embers (the Hunger Games' fire), drifting lane dashes (roads) or falling snow (holidays)
  const MOTIF = spec.motif || 'embers', GLOW = spec.glow || '255,138,76';
  const BY = { en: loc(spec.beats, 'en'), uk: loc(spec.beats, 'uk') }, URL = { en: loc(spec.url, 'en'), uk: loc(spec.url, 'uk') };
  let beats = BY.en, lang = 'en', url = URL.en;
  const use = l => { if (l !== lang) { lang = l; beats = BY[l]; url = URL[l]; } };
  // the chapter each beat belongs to (per language: names differ, positions don't)
  const chapterOf = l => { let ch = ''; return BY[l].map(b => (ch = b.chapter || ch)); };
  const CH = { en: chapterOf('en'), uk: chapterOf('uk') };
  let S = { start: [], voice: [], end: [], count: [] }, DURATION = 60;

  function setTimeline(d) {
    S = { start: [], voice: [], end: [], count: [] };
    let v = 1.2;                                   // first words after the opening shot has settled
    beats.forEach((b, i) => {
      if (i && b.chapter) v += CHAPTER_GAP;
      S.voice[i] = v;
      S.start[i] = Math.max(0, v - LEAD);
      v += d[i];
      if (b.show.question) { S.count[i] = v + .3; v = S.count[i] + GUESS + .5; }
      v += b.hold || 0;                            // silent seconds to read what's on screen (a list of rules)
      v += GAP;
    });
    beats.forEach((_, i) => { S.end[i] = i < beats.length - 1 ? S.start[i + 1] : v + 6; });
    DURATION = Math.ceil(S.end[beats.length - 1]);
    return S;
  }
  setTimeline(beats.map(b => Math.max(1.5, b.say.split(' ').length / 2.6)));

  // ---------- pieces
  // the paper never stands still: the tint drifts slowly and embers rise, so a slide that has finished
  // building still moves while its line is read (the series' fire motif)
  const EMBERS = Array.from({ length: 46 }, (_, i) => { const r = rng(1000 + i); return { x: r(), y: r(), s: 2 + 5 * r(), v: 18 + 30 * r(), w: r() * 7, a: .12 + .2 * r() }; });
  function background(ctx, t) {
    ctx.fillStyle = LIGHT.paper; ctx.fillRect(0, 0, W, H);
    const ang = .35 * Math.sin(t / 23), cx = W / 2, cy = H / 2, R = W * .62;
    const g = ctx.createLinearGradient(cx - Math.cos(ang) * R, cy - Math.sin(ang) * R - 300, cx + Math.cos(ang) * R, cy + Math.sin(ang) * R + 300);
    g.addColorStop(0, LIGHT.tint); g.addColorStop(.55 + .08 * Math.sin(t / 17), LIGHT.paper); g.addColorStop(1, LIGHT.paper);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const glow = ctx.createRadialGradient(W * (.75 + .1 * Math.sin(t / 13)), H * (1.05 + .05 * Math.cos(t / 11)), 0, W * .75, H, W * .55);
    glow.addColorStop(0, `rgba(${GLOW},.16)`); glow.addColorStop(1, `rgba(${GLOW},0)`);
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
    ctx.save();
    if (MOTIF === 'snow') {
      // slow snow: soft flakes drifting down, a few catching the warm light
      for (const e of EMBERS) {
        const y = ((e.y * (H + 80) + t * e.v * .8) % (H + 80) + H + 80) % (H + 80) - 40;
        const x = e.x * W + 40 * Math.sin(t / 4 + e.w);
        ctx.globalAlpha = e.a * .9;
        ctx.fillStyle = e.w > 5.5 ? `rgb(${GLOW})` : LIGHT.accent; ctx.beginPath(); ctx.arc(x, y, e.s * .8, 0, 7); ctx.fill();
      }
      ctx.restore(); return;
    }
    if (MOTIF === 'road') {
      // faint lane markings drifting past, as if seen from a slow car
      ctx.strokeStyle = LIGHT.accent; ctx.lineWidth = 6; ctx.setLineDash([80, 70]);
      [.2, .5, .8].forEach((y, k) => { ctx.globalAlpha = .07; ctx.lineDashOffset = t * (40 + 25 * k); ctx.beginPath(); ctx.moveTo(0, H * y); ctx.lineTo(W, H * y + 40); ctx.stroke(); });
      ctx.restore(); return;
    }
    for (const e of EMBERS) {
      const y = ((e.y * (H + 80) - t * e.v) % (H + 80) + H + 80) % (H + 80) - 40;
      const x = e.x * W + 26 * Math.sin(t / 3 + e.w);
      ctx.globalAlpha = e.a * (.6 + .4 * Math.sin(t * 1.3 + e.w)) * clamp(y / (H * .5));
      ctx.fillStyle = LIGHT.accent; ctx.beginPath(); ctx.arc(x, y, e.s, 0, 7); ctx.fill();
    }
    ctx.restore();
  }

  function header(ctx, C, i, a) {
    text(ctx, 'MATHPARADOXES.COM', M, BRAND_Y, { font: `600 24px ${F.mono}`, color: C.muted, alpha: a });
    const name = CH[lang][i], chapters = [...new Set(CH[lang].filter(Boolean))];
    if (name) text(ctx, name.toUpperCase(), W - M, BRAND_Y, { font: `600 24px ${F.mono}`, color: C.accent, align: 'right', alpha: a });
    // the parts as a thin progress line along the bottom
    if (!chapters.length) return;
    const k = chapters.indexOf(name), seg = (W - 2 * M) / chapters.length;
    ctx.save(); ctx.globalAlpha = a * .9;
    chapters.forEach((_, j) => {
      ctx.fillStyle = j <= k ? C.accent : C.line;
      rrect(ctx, M + j * seg + 3, H - 52, seg - 6, 6, 3); ctx.fill();
    });
    ctx.restore();
  }

  // footage: pieces back to back, slowed down (to 0.55× at most) to cover the line; never a frozen frame:
  // if the pieces still run out, they start again (a spec should give enough of them: see the README)
  function footage(ctx, show, t0, t, dur, a, dimTo) {
    const list = [].concat(show.clip);
    const total = list.reduce((s, c) => s + c.len, 0);
    const rate = clamp(total / (dur + .45), .55, 1);          // + the cross-fade into the next scene
    let local = ((t - t0) * rate) % total, k = 0;
    while (k < list.length - 1 && local >= list[k].len) { local -= list[k].len; k++; }
    const c = list[k], fr = frames(c, W, H);
    ctx.save(); ctx.globalAlpha = a;
    if (fr && fr.length) {
      // the film's own frames (≈24 a second): between two of them, the next one fades in over the last
      const pos = clamp(local * fr.length / c.len, 0, fr.length - 1), n = Math.floor(pos), f = pos - n;
      const zoom = 1 + .05 * clamp((t - t0) / Math.max(dur, 1));
      ctx.translate(W / 2, H / 2); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -H / 2);
      ctx.drawImage(load(fr[n]), 0, 0, W, H);
      if (f > .02 && n + 1 < fr.length) { ctx.globalAlpha = a * f; ctx.drawImage(load(fr[n + 1]), 0, 0, W, H); ctx.globalAlpha = a; }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    } else {
      ctx.fillStyle = '#1A120B'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 3; ctx.setLineDash([16, 12]);
      ctx.strokeRect(M, 180, W - 2 * M, H - 360); ctx.setLineDash([]);
      text(ctx, `FOOTAGE · ${c.src} ${c.at ?? ''}s · ${c.label || ''}`, W / 2, H / 2, { font: `600 30px ${F.mono}`, color: 'rgba(255,255,255,.55)', align: 'center' });
    }
    // darker under our own pictures; a little at top and bottom always, for the header and captions
    const dim = dimTo * easeOut(prog(t, t0 + Math.min(.8, dur * .2), .6));
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(10,6,3,.72)'); g.addColorStop(.22, `rgba(10,6,3,${.12 + dim})`);
    g.addColorStop(.7, `rgba(10,6,3,${.12 + dim})`); g.addColorStop(1, 'rgba(10,6,3,.8)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  function part(ctx, C, p, t0, t, a) {
    const q = easeOut(prog(t, t0 + .1, .6));
    text(ctx, p.n ? `${UI[lang].part} ${p.n}` : '', M, 470, { font: `700 34px ${F.mono}`, color: C.accent, alpha: a * q });
    text(ctx, p.name, M, 590, { font: `800 104px ${F.display}`, color: C.ink, maxW: 1500, lh: 120, alpha: a * q, dy: 30 * (1 - q) });
  }

  // left column (with a visual) or centred title; returns the y below it
  function title(ctx, C, s, t0, t, a, column) {
    const q = easeOut(prog(t, t0, .6));
    const size = s.size || (column ? 58 : 76), lh = size * 1.2, maxW = column ? 640 : 1500;
    const y0 = column ? 290 : 380;
    const n = text(ctx, s.title, M, y0, { font: `800 ${size}px ${F.display}`, color: C.ink, maxW, lh, alpha: a, dy: 20 * (1 - q) });
    let y = y0 + (n - 1) * lh;
    if (s.sub) y += 36 + 52 * text(ctx, s.sub, M, y + 72, { font: `500 40px ${F.body}`, color: C.muted, maxW, lh: 52, alpha: a * easeOut(prog(t, t0 + .4, .5)) });
    return y + 60;
  }

  function caption(ctx, C, s, t0, t, a) {
    const q = easeOut(prog(t, t0 + .3, .5));
    text(ctx, s, M, H - 120, { font: `700 46px ${F.body}`, color: '#FBF6EC', maxW: 1400, lh: 58, alpha: a * q, dy: 14 * (1 - q) });
  }

  function question(ctx, C, s, i, t0, t, a) {
    const q = easeOut(prog(t, t0, .6));
    const n = text(ctx, s.q, M, 270, { font: `700 54px ${F.display}`, color: C.ink, maxW: 1650, lh: 70, alpha: a, dy: 20 * (1 - q) });
    const opts = s.options || [], gap = 30, w = Math.min(500, (W - 2 * M - gap * (opts.length - 1)) / opts.length), h = 190;
    const x0 = (W - opts.length * w - (opts.length - 1) * gap) / 2, y = 270 + n * 70 + 50;
    opts.forEach((o, k) => {
      const p = prog(t, S.voice[i] + .8 + k * .35, .5);
      if (p <= 0) return;
      ctx.save(); ctx.globalAlpha = a * clamp(p * 3);
      const cx = x0 + k * (w + gap) + w / 2, cy = y + h / 2, sc = .5 + .5 * back(p);
      ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.translate(-w / 2, -h / 2);
      ctx.fillStyle = C.surface; rrect(ctx, 0, 0, w, h, 26); ctx.fill();
      ctx.strokeStyle = C.muted; ctx.lineWidth = 2.5; rrect(ctx, 26, 26, 48, 48, 8); ctx.stroke();
      text(ctx, 'ABCDE'[k], 50, 61, { font: `600 28px ${F.mono}`, color: C.muted, align: 'center' });
      ctx.font = `700 40px ${F.display}`;
      const lines = wrap(ctx, o, w - 60);
      lines.forEach((l, j) => text(ctx, l, w / 2, 130 + (j - (lines.length - 1) / 2) * 48, { font: `700 ${lines.length > 1 ? 34 : 40}px ${F.display}`, color: C.ink, align: 'center' }));
      ctx.restore();
    });
    // the guess pause
    const c0 = S.count[i], ca = a * easeOut(prog(t, c0 - .3, .3));
    if (ca <= 0) return;
    const cy = y + h + 150, cx = W / 2, r = 54, p = prog(t, c0, GUESS);
    text(ctx, s.pause || UI[lang].pause, cx - 90, cy + 16, { font: `700 44px ${F.body}`, color: C.ink, align: 'right', alpha: ca });
    ctx.save(); ctx.globalAlpha = ca;
    ctx.strokeStyle = C.line; ctx.lineWidth = 11; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
    ctx.strokeStyle = C.accent; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * (1 - p)); ctx.stroke();
    ctx.restore();
    text(ctx, p < 1 ? String(Math.max(1, 4 - Math.floor(p * 4))) : '?', cx, cy + 24, { font: `800 66px ${F.display}`, color: p < 1 ? C.ink : C.accent, align: 'center', alpha: ca });
  }

  function end(ctx, C, s, t0, t, a) {
    const q = easeOut(prog(t, t0, .6));
    const n = text(ctx, s.title, W / 2, 360, { font: `800 80px ${F.display}`, color: C.ink, align: 'center', maxW: 1500, lh: 96, alpha: a * q });
    if (s.sub) text(ctx, s.sub, W / 2, 360 + n * 96 + 30, { font: `500 42px ${F.body}`, color: C.muted, align: 'center', maxW: 1400, lh: 54, alpha: a * easeOut(prog(t, t0 + .5, .5)) });
    const pu = easeOut(prog(t, t0 + 1, .5));
    if (pu <= 0) return;
    ctx.save(); ctx.globalAlpha = a * pu;
    ctx.font = `600 44px ${F.mono}`;
    const tw = ctx.measureText(url).width + 80;
    ctx.fillStyle = C.ink; rrect(ctx, (W - tw) / 2, 700, tw, 104, 52); ctx.fill();
    ctx.restore();
    text(ctx, url, W / 2, 767, { font: `600 44px ${F.mono}`, color: C.paper, align: 'center', alpha: a * pu });
    text(ctx, s.below || UI[lang].below, W / 2, 880, { font: `500 34px ${F.body}`, color: C.muted, align: 'center', alpha: a * pu });
  }

  // ---------- one frame
  function draw(ctx, t, l = 'en') {
    use(l);
    background(ctx, t);
    beats.forEach((b, i) => {
      const t0 = S.start[i], t1 = S.end[i];
      if (t < t0 - .1 || t > t1 + .45) return;
      const last = i === beats.length - 1;
      const a = last ? easeOut(prog(t, t0, .4)) : life(t, t0, t1 + .35, .35);
      if (a <= 0) return;
      const s = b.show, dur = t1 - t0;
      const content = s.title || s.visual || s.question || s.part || s.end;
      const C = s.clip ? DARK : LIGHT;
      if (s.clip) footage(ctx, s, t0, t, dur, a, s.dim ?? (content ? .55 : 0));
      header(ctx, C, i, a);
      // over footage, our picture waits until the shot has been seen for a moment
      const tc = s.clip && content && !s.now ? t0 + Math.min(2.2, dur * .3) : t0;
      if (s.part) part(ctx, C, s.part, tc, t, a);
      const wide = s.visual?.wide || !s.title;
      const below = s.title ? title(ctx, C, s, tc, t, a, !!s.visual && !s.visual.wide) : 260;
      if (s.visual) {
        const box = wide ? { x: M, y: Math.max(below, 240), w: W - 2 * M, h: H - 110 - Math.max(below, 240) } : { x: 860, y: 190, w: W - 860 - M, h: H - 330 };
        VISX[s.visual.kind](ctx, C, s.visual, box, tc, t, a, t1 - tc);
      }
      if (s.question) question(ctx, C, s.question, i, tc, t, a);
      if (s.end) end(ctx, C, s.end, tc, t, a);
      if (s.caption) caption(ctx, C, s.caption, t0, t, a);
    });
  }

  function cues(l = 'en') {
    use(l);
    const c = [];
    beats.forEach((b, i) => {
      const s = b.show, t0 = S.start[i], dur = S.end[i] - t0;
      const content = s.title || s.visual || s.question || s.part || s.end;
      const tc = s.clip && content && !s.now ? t0 + Math.min(2.2, dur * .3) : t0;
      if (b.chapter || s.part) c.push([t0, 'chime']);
      else c.push([t0, 'whoosh']);
      if (s.clip && content && !s.now) c.push([tc, 'whoosh']);
      if (s.question) {
        (s.question.options || []).forEach((_, k) => c.push([S.voice[i] + .8 + k * .35, 'pop', k]));
        [0, 1, 2, 3].forEach(k => c.push([S.count[i] + k, 'beep', 0])); c.push([S.count[i] + GUESS, 'beep', 1]);
      }
      const v = s.visual;
      if (v?.kind === 'cards') v.items.forEach((_, k) => c.push([tc + (v.at?.[k] ?? .1 + k * .25) * (S.end[i] - tc), 'pop', k]));
      if (v?.kind === 'stat') c.push([tc + .3, 'chime']);
      if (v?.kind === 'list') v.items.forEach((_, k) => c.push([tc + (v.at?.[k] ?? k / v.items.length * .8) * (S.end[i] - tc) + .2, 'tick', k]));
      if (v?.kind === 'slips') v.rows.forEach((r, k) => c.push([tc + (r.at ?? k * .25) * (S.end[i] - tc) + .2, 'pluck', k]));
      if (v?.kind === 'matrix') (v.steps || []).forEach((st, k) => c.push([tc + st.at * (S.end[i] - tc), 'pop', k + 2]));
    });
    return c;
  }

  return {
    W, H,
    VOICE: { en: BY.en.map(b => b.say), uk: BY.uk.map(b => b.say) },
    // chapters start new ElevenLabs requests: an edit re-reads one chapter, not the whole film
    VOICES: spec.voices || {},
    CHUNKS: BY.en.map((b, i) => (i && b.chapter ? i : -1)).filter(i => i > 0),
    get DURATION() { return DURATION; },
    get TIMELINE() { return S; },
    get BEATS() { return beats; },
    // alimiter levels its output up to full scale; the long videos keep ~1 dB below it
    HEADROOM: .89,
    setTimeline, draw, cues,
  };
}

// ---------- pictures. Each gets the colours, its spec, a box {x, y, w, h}, its start, the time, alpha, length.
const pct = (x, d = 1) => `${(x * 100).toFixed(d)}%`;

// slips in the reaping bowl: a row of paper slips per person
function slips(ctx, C, v, b, t0, t, a, dur) {
  const rowH = Math.min(200, b.h / v.rows.length), sw = 26, sh = 38, gap = 8, sx = b.x + 230, perLine = Math.floor((b.w - 230 - 100) / (sw + gap));
  v.rows.forEach((r, k) => {
    const at = t0 + (r.at ?? k * .25) * dur, y = b.y + 50 + k * rowH, p = easeOut(prog(t, at, .4));
    if (p <= 0) return;
    text(ctx, r.label, b.x, y + 26, { font: `800 36px ${F.display}`, color: r.hi ? C.accent : C.ink, maxW: 220, lh: 40, alpha: a * p });
    if (r.note) text(ctx, r.note, b.x, y + 64, { font: `500 24px ${F.body}`, color: C.muted, maxW: 220, lh: 30, alpha: a * p });
    const shown = Math.round(r.n * easeOut(prog(t, at + .2, Math.min(1.5, .3 + r.n * .03))));
    ctx.save(); ctx.globalAlpha = a;
    for (let j = 0; j < shown; j++) {
      const x = sx + (j % perLine) * (sw + gap), yy = y - 6 + Math.floor(j / perLine) * (sh + gap);
      ctx.fillStyle = j >= (r.own ?? r.n) ? C.accent : C.ink;
      rrect(ctx, x, yy, sw, sh, 5); ctx.fill();
    }
    ctx.restore();
    text(ctx, String(shown), b.x + b.w, y + 28, { font: `800 48px ${F.display}`, color: r.hi ? C.accent : C.ink, align: 'right', alpha: a * p });
  });
  if (v.foot) text(ctx, v.foot, b.x, b.y + b.h - 10, { font: `500 28px ${F.mono}`, color: C.muted, maxW: b.w, lh: 36, alpha: a * easeOut(prog(t, t0 + dur * .6, .5)) });
}

// horizontal bars with a value each
function bars(ctx, C, v, b, t0, t, a, dur) {
  const max = v.max || Math.max(...v.rows.map(r => r.value)), rowH = Math.min(140, (b.h - 40) / v.rows.length), bw = b.w - 320 - 230;
  if (v.head) text(ctx, v.head, b.x, b.y + 10, { font: `600 28px ${F.mono}`, color: C.muted, alpha: a });
  v.rows.forEach((r, k) => {
    const at = t0 + (r.at ?? .1 + k * .2) * dur, p = easeOut(prog(t, at, .8)), y = b.y + 60 + k * rowH;
    if (p <= 0) return;
    text(ctx, r.label, b.x, y + 34, { font: `700 34px ${F.body}`, color: C.ink, maxW: 300, lh: 40, alpha: a * clamp(p * 3) });
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = C.line; rrect(ctx, b.x + 320, y + 8, bw, 40, 20); ctx.fill();
    ctx.fillStyle = r.hi ? C.accent : C.ink; rrect(ctx, b.x + 320, y + 8, Math.max(40, bw * r.value / max * p), 40, 20); ctx.fill();
    ctx.restore();
    text(ctx, r.text, b.x + 320 + Math.max(40, bw * r.value / max * p) + 18, y + 42, { font: `800 38px ${F.display}`, color: r.hi ? C.accent : C.ink, alpha: a * clamp(p * 2) });
  });
}

// a line chart of y = fn(x), drawn from left to right; marks light up on the way
function curve(ctx, C, v, b, t0, t, a, dur) {
  const L = b.x + 110, R = b.x + b.w - 30, T = b.y + 40, B = b.y + b.h - 90;
  const X = x => L + (x - v.x0) / (v.x1 - v.x0) * (R - L), Y = y => B - (y - v.y0) / (v.y1 - v.y0) * (B - T);
  ctx.save(); ctx.globalAlpha = a;
  ctx.strokeStyle = C.line; ctx.lineWidth = 2;
  v.yticks.forEach(y => { ctx.beginPath(); ctx.moveTo(L, Y(y)); ctx.lineTo(R, Y(y)); ctx.stroke(); });
  ctx.restore();
  v.yticks.forEach(y => text(ctx, v.yfmt ? v.yfmt(y) : String(y), L - 18, Y(y) + 10, { font: `500 26px ${F.mono}`, color: C.muted, align: 'right', alpha: a }));
  v.xticks.forEach(x => text(ctx, v.xfmt ? v.xfmt(x) : String(x), X(x), B + 40, { font: `500 26px ${F.mono}`, color: C.muted, align: 'center', alpha: a }));
  if (v.xlabel) text(ctx, v.xlabel, (L + R) / 2, B + 82, { font: `600 28px ${F.body}`, color: C.muted, align: 'center', alpha: a });
  if (v.ylabel) text(ctx, v.ylabel, L - 100, T - 22, { font: `600 28px ${F.body}`, color: C.muted, alpha: a });
  const p = easeInOut(prog(t, t0 + .3, Math.max(1, dur * (v.drawShare || .6))));
  const pts = v.points || Array.from({ length: 121 }, (_, k) => { const x = v.x0 + (v.x1 - v.x0) * k / 120; return [x, v.fn(x)]; });
  const upto = v.x0 + (v.x1 - v.x0) * p;
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = C.accent; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath();
  let first = true;
  for (let k = 0; k < pts.length; k++) {
    const [x, y] = pts[k];
    if (x > upto) {
      if (k && v.steps) { ctx.lineTo(X(upto), Y(pts[k - 1][1])); }
      break;
    }
    if (first) { ctx.moveTo(X(x), Y(y)); first = false; }
    else if (v.steps) { ctx.lineTo(X(x), Y(pts[k - 1][1])); ctx.lineTo(X(x), Y(y)); }
    else ctx.lineTo(X(x), Y(y));
  }
  ctx.stroke(); ctx.restore();
  (v.marks || []).forEach(m => {
    const q = easeOut(prog(t, t0 + m.at * dur, .5));
    if (q <= 0) return;
    const y = m.y ?? v.fn(m.x);
    ctx.save(); ctx.globalAlpha = a * q; ctx.fillStyle = m.ink ? C.ink : C.accent;
    ctx.beginPath(); ctx.arc(X(m.x), Y(y), 13 * back(q), 0, 7); ctx.fill(); ctx.restore();
    text(ctx, m.label, X(m.x) + (m.left ? -26 : 26), Y(y) - 26, { font: `800 40px ${F.display}`, color: m.ink ? C.ink : C.accent, align: m.left ? 'right' : 'left', alpha: a * q });
  });
}

// a 2×2 (or n×m) payoff table: rows are your moves, columns the others'; steps light up cells
function matrix(ctx, C, v, b, t0, t, a, dur) {
  const rows = v.rows.length, cols = v.cols.length, headW = 300, headH = 110;
  const cw = Math.min(320, (b.w - headW) / cols), chh = Math.min(170, (b.h - headH - 70) / rows);
  const x0 = b.x + (b.w - headW - cols * cw) / 2, y0 = b.y + 60;
  if (v.colHead) text(ctx, v.colHead, x0 + headW + cols * cw / 2, y0 - 10, { font: `600 28px ${F.mono}`, color: C.muted, align: 'center', alpha: a });
  if (v.rowHead) text(ctx, v.rowHead, x0, y0 + headH - 30, { font: `600 28px ${F.mono}`, color: C.muted, alpha: a, maxW: headW - 20, lh: 34 });
  v.cols.forEach((c, j) => text(ctx, c, x0 + headW + (j + .5) * cw, y0 + 56, { font: `700 32px ${F.body}`, color: C.ink, align: 'center', maxW: cw - 20, lh: 38, alpha: a }));
  // the latest step reached lights its cells; the others fade back
  const lit = new Map(), reached = (v.steps || []).filter(st => t >= t0 + st.at * dur), cur = reached[reached.length - 1];
  if (cur) cur.cells.forEach(([r, c]) => lit.set(`${r},${c}`, easeOut(prog(t, t0 + cur.at * dur, .4))));
  const dimOthers = !!cur?.focus;
  v.rows.forEach((r, i) => {
    const y = y0 + headH + i * chh;
    text(ctx, r, x0, y + chh / 2 + 12, { font: `700 34px ${F.body}`, color: C.ink, maxW: headW - 30, lh: 40, alpha: a });
    v.cols.forEach((_, j) => {
      const q = lit.get(`${i},${j}`) || 0, x = x0 + headW + j * cw;
      const p = easeOut(prog(t, t0 + .2 + (i * cols + j) * .12, .4));
      ctx.save(); ctx.globalAlpha = a * p * (dimOthers && !q ? .45 : 1);
      ctx.fillStyle = C.surface; rrect(ctx, x + 8, y + 8, cw - 16, chh - 16, 20); ctx.fill();
      if (q > 0) { ctx.strokeStyle = C.accent; ctx.lineWidth = 6 * q; rrect(ctx, x + 8, y + 8, cw - 16, chh - 16, 20); ctx.stroke(); }
      ctx.restore();
      text(ctx, v.cells[i][j], x + cw / 2, y + chh / 2 + 22, { font: `800 ${v.cellSize || 60}px ${F.display}`, color: q > .5 ? C.accent : C.ink, align: 'center', alpha: a * p * (dimOthers && !q ? .45 : 1) });
    });
  });
  if (v.foot) text(ctx, v.foot, b.x, y0 + headH + rows * chh + 50, { font: `500 28px ${F.mono}`, color: C.muted, maxW: b.w, lh: 36, alpha: a * easeOut(prog(t, t0 + .8, .5)) });
}

// the Cornucopia: n tributes on a ring of plates; `go` of them run to the horn.
// strength: dot size by strength, the strongest go; otherwise `go` random ones (everyone equal)
function ring(ctx, C, v, b, t0, t, a, dur) {
  const n = v.n || 24, R = Math.min(b.w, b.h) * .4, cx = b.x + b.w / 2, cy = b.y + b.h * .46;
  const rnd = rng(v.seed || 24), str = Array.from({ length: n }, () => rnd());
  const order = Array.from({ length: n }, (_, i) => i);
  if (v.strength) order.sort((i, j) => str[j] - str[i]);
  else for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const appear = easeOut(prog(t, t0, .5)), run = easeInOut(prog(t, t0 + (v.runAt ?? .35) * dur, 1.2));
  ctx.save(); ctx.globalAlpha = a * appear;
  ctx.strokeStyle = C.line; ctx.lineWidth = 3; ctx.setLineDash([6, 12]);
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#E3A21A';                                // the horn
  ctx.beginPath(); ctx.moveTo(cx - 60, cy - 40); ctx.quadraticCurveTo(cx + 34, cy - 60, cx + 66, cy + 12);
  ctx.quadraticCurveTo(cx + 18, cy - 4, cx - 60, cy + 40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(cx - 60, cy, 13, 40, 0, 0, 7); ctx.fill();
  order.forEach((who, rank) => {
    const goes = rank < v.go, ang = -Math.PI / 2 + who * 2 * Math.PI / n;
    const rad = R * (1 - (goes ? .62 * run : -.08 * run));
    const size = v.strength ? 9 + 15 * str[who] : 15;
    ctx.fillStyle = goes && run > .3 ? C.accent : C.ink;
    ctx.beginPath(); ctx.arc(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad, size, 0, 7); ctx.fill();
    if (v.you === rank) { ctx.strokeStyle = C.accent; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad, size + 10, 0, 7); ctx.stroke(); }
  });
  ctx.restore();
  text(ctx, v.label || `${v.go} of ${n} go in`, cx, cy + R + 90, { font: `800 46px ${F.display}`, color: C.accent, align: 'center', alpha: a * run });
  if (v.note) text(ctx, v.note, cx, cy + R + 140, { font: `500 28px ${F.mono}`, color: C.muted, align: 'center', alpha: a * run });
}

// one huge number with its caption
function stat(ctx, C, v, b, t0, t, a) {
  const p = easeOut(prog(t, t0 + .2, .7)), cx = b.x + b.w / 2, cy = b.y + b.h * .45;
  ctx.save(); ctx.globalAlpha = a * p; ctx.translate(cx, cy); const sc = .85 + .15 * back(p); ctx.scale(sc, sc);
  ctx.font = `800 ${v.size || 220}px ${F.display}`; ctx.fillStyle = C.accent; ctx.textAlign = 'center';
  ctx.fillText(v.value, 0, (v.size || 220) * .36); ctx.restore();
  text(ctx, v.label, cx, cy + 170, { font: `600 40px ${F.body}`, color: C.ink, align: 'center', maxW: b.w, lh: 52, alpha: a * easeOut(prog(t, t0 + .7, .5)) });
}

// numbers side by side on cards
function cards(ctx, C, v, b, t0, t, a, dur) {
  const n = v.items.length, gap = 30, w = (b.w - gap * (n - 1)) / n, h = Math.min(380, b.h - 60), y = b.y + (b.h - h) / 2;
  v.items.forEach((it, k) => {
    const p = easeOut(prog(t, t0 + (v.at?.[k] ?? .1 + k * .25) * dur, .6));
    if (p <= 0) return;
    const x = b.x + k * (w + gap);
    ctx.save(); ctx.globalAlpha = a * p; ctx.fillStyle = C.surface; rrect(ctx, x, y + 20 * (1 - p), w, h, 28); ctx.fill(); ctx.restore();
    let px = it.size || (n > 2 ? 110 : 140);
    ctx.font = `800 ${px}px ${F.display}`; while (ctx.measureText(it.value).width > w - 40 && px > 40) { px -= 4; ctx.font = `800 ${px}px ${F.display}`; }
    text(ctx, it.value, x + w / 2, y + h * .5, { font: `800 ${px}px ${F.display}`, color: it.hi ? C.accent : C.ink, align: 'center', alpha: a * p });
    text(ctx, it.label, x + w / 2, y + h * .5 + 70, { font: `600 32px ${F.body}`, color: C.muted, align: 'center', maxW: w - 40, lh: 40, alpha: a * p });
  });
}

// a numbered list, items appearing in turn (`at`: shares of the beat)
function list(ctx, C, v, b, t0, t, a, dur) {
  let y = b.y + 50;
  const size = v.size || 42, lh = size * 1.28;
  v.items.forEach((it, k) => {
    const p = easeOut(prog(t, t0 + (v.at?.[k] ?? k / v.items.length * .8) * dur + .2, .5));
    const hi = v.hi === k;
    ctx.save(); ctx.globalAlpha = a * p * (v.hi != null && !hi ? .5 : 1);
    ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(b.x + 34, y - size * .32, 32, 0, 7); ctx.fill(); ctx.restore();
    text(ctx, v.marks ? v.marks[k] : String(k + 1), b.x + 34, y - size * .32 + 13, { font: `800 34px ${F.display}`, color: '#fff', align: 'center', alpha: a * p });
    const nl = text(ctx, it, b.x + 96, y, { font: `${hi ? 700 : 600} ${size}px ${F.body}`, color: C.ink, maxW: b.w - 100, lh, alpha: a * p * (v.hi != null && !hi ? .5 : 1), dy: 14 * (1 - p) });
    y += Math.max(size * 2.2, nl * lh + size * .9);
  });
}

// a character sheet: one row per quality with ten pips
function stats(ctx, C, v, b, t0, t, a, dur) {
  const rowH = Math.min(110, (b.h - 60) / (v.rows.length + .6)), pip = 40, gap = 9, px0 = b.x + 300;
  v.rows.forEach((r, k) => {
    const y = b.y + 40 + k * rowH, p = easeOut(prog(t, t0 + .2 + k * .15, .5));
    const val = r.to == null ? r.v : Math.round(r.v + (r.to - r.v) * easeInOut(prog(t, t0 + dur * .5, dur * .25)));
    text(ctx, r.label, b.x, y + pip * .75, { font: `700 34px ${F.body}`, color: C.ink, alpha: a * p });
    ctx.save(); ctx.globalAlpha = a * p;
    for (let i = 0; i < 10; i++) { ctx.fillStyle = i < val ? C.accent : C.line; rrect(ctx, px0 + i * (pip + gap), y, pip, pip, 9); ctx.fill(); }
    ctx.restore();
  });
  if (v.foot) text(ctx, v.foot, b.x, b.y + 40 + v.rows.length * rowH + 40, { font: `600 28px ${F.mono}`, color: C.muted, maxW: b.w, lh: 36, alpha: a * easeOut(prog(t, t0 + 1, .5)) });
}

// the truel: three shooters in a triangle with their accuracy, a question mark in the middle
function truel(ctx, C, v, b, t0, t, a) {
  const cx = b.x + b.w / 2, cy = b.y + b.h * .5, R = Math.min(b.w, b.h) * .36;
  v.who.forEach((w, k) => {
    const ang = -Math.PI / 2 + k * 2 * Math.PI / 3, x = cx + Math.cos(ang) * R, y = cy + Math.sin(ang) * R * .9;
    const p = easeOut(prog(t, t0 + .2 + k * .4, .5));
    if (p <= 0) return;
    ctx.save(); ctx.globalAlpha = a * p; ctx.fillStyle = C.ink;
    ctx.beginPath(); ctx.arc(x, y - 52, 26, 0, 7); ctx.fill();
    rrect(ctx, x - 28, y - 22, 56, 76, 20); ctx.fill();
    ctx.restore();
    text(ctx, w.name, x, y + 100, { font: `700 34px ${F.body}`, color: C.ink, align: 'center', alpha: a * p });
    text(ctx, w.hit, x, y + 148, { font: `800 40px ${F.display}`, color: C.accent, align: 'center', alpha: a * p });
  });
  const q = easeOut(prog(t, t0 + 1.6, .6));
  // dashed lines of fire between them
  ctx.save(); ctx.globalAlpha = a * q * .6; ctx.strokeStyle = C.muted; ctx.lineWidth = 3; ctx.setLineDash([10, 12]);
  ctx.beginPath();
  [0, 1, 2, 0].forEach((k, j) => { const ang = -Math.PI / 2 + k * 2 * Math.PI / 3, x = cx + Math.cos(ang) * R * .72, y = cy + Math.sin(ang) * R * .65; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
  ctx.stroke(); ctx.restore();
  text(ctx, '?', cx, cy + 40, { font: `800 120px ${F.display}`, color: C.accent, align: 'center', alpha: a * q });
}

// the berries: a hand of nightlock and two numbers of the Gamemakers' choice
function berries(ctx, C, v, b, t0, t, a, dur) {
  const cx = b.x + b.w * .5, cy = b.y + b.h * .38, p = easeOut(prog(t, t0 + .2, .7));
  const rnd = rng(9);
  ctx.save(); ctx.globalAlpha = a * p;
  ctx.fillStyle = '#3F7A3A';
  [[-80, -40, -.6], [70, -50, .5]].forEach(([dx, dy, r]) => { ctx.save(); ctx.translate(cx + dx, cy + dy); ctx.rotate(r); ctx.beginPath(); ctx.ellipse(0, 0, 70, 26, 0, 0, 7); ctx.fill(); ctx.restore(); });
  for (let k = 0; k < 11; k++) {
    const ang = rnd() * 7, rr = 70 * Math.sqrt(rnd()), x = cx + Math.cos(ang) * rr, y = cy + 30 + Math.sin(ang) * rr * .7;
    ctx.fillStyle = '#2B1B3D'; ctx.beginPath(); ctx.arc(x, y, 24, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(x - 8, y - 8, 6, 0, 7); ctx.fill();
  }
  ctx.restore();
  const items = v.items || [];
  items.forEach((it, k) => {
    const q = easeOut(prog(t, t0 + (it.at ?? .4 + k * .2) * dur, .5));
    const x = b.x + b.w * (k + .5) / items.length, y = b.y + b.h * .78;
    let px = 48; ctx.font = `800 ${px}px ${F.display}`;
    while (ctx.measureText(it.value).width > b.w / items.length - 30 && px > 26) { px -= 2; ctx.font = `800 ${px}px ${F.display}`; }
    text(ctx, it.value, x, y, { font: `800 ${px}px ${F.display}`, color: it.hi ? C.accent : C.ink, align: 'center', alpha: a * q });
    text(ctx, it.label, x, y + 50, { font: `600 30px ${F.body}`, color: C.muted, align: 'center', maxW: b.w / items.length - 30, lh: 38, alpha: a * q });
  });
}

const VIS = { slips, bars, curve, matrix, ring, stat, cards, list, stats, truel, berries };
export const pctf = pct;
