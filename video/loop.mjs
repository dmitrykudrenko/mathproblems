// The opening of the «Funny, but true» shorts, and their ending: one picture without a word. The camera dives into it on
// the first second and comes back out of it on the last, so the last frame is the first one and the short loops.
// `rest` draws the picture (270×480 units), `win` is the window in it that turns into the scene.
import { createCanvas } from '@napi-rs/canvas';
import { W, H, clamp, easeInOut, prog } from './lib.mjs';
import { hero, drawSvg, P } from './style/cartoon.mjs';
import { drawHook, HOOKS } from './hooks.mjs';
import { PROPS, paper } from './visuals-jokes.mjs';

const IN = [.45, .6], OUT = [.6, .5];                 // seconds: still picture, dive; coming out, still picture
export const T_IN = IN[0] + IN[1], T_OUT = OUT[0] + OUT[1];

// Mr Average looks at us; the thing of the story is mirrored in his glasses
const S = 6.3, HX = 118, HY = 786, lens = u => ({ x: HX + u * S, y: HY - 84 * S, r: 4.7 * S });
const glass = {
  win: { ...lens(11.4), r: 4.7 * S - 1.6 },
  rest(ctx, o, t) {
    drawSvg(ctx, hero({ x: HX, y: HY, s: S, lw: 3.4, who: 'avg', face: 'smile', eyes: false }));
    for (const u of [1.8, 11.4]) {
      const L = lens(u);
      ctx.save(); ctx.beginPath(); ctx.arc(L.x, L.y, L.r - 1.6, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = P.back; ctx.fillRect(L.x - 40, L.y - 40, 80, 80);
      ctx.translate(L.x, L.y); ctx.scale(1.35, 1.35); PROPS[o.prop](ctx, t); ctx.restore();
    }
  },
};
// the three doors of the brand mark: something is behind the third
const DS = 2.1, DX = 15, DY = 170;
const door = (ctx, i, close = true) => {
  const x = k => DX + (40 * i + k) * DS, y = v => DY + v * DS;
  ctx.beginPath(); ctx.moveTo(x(3), y(84)); ctx.lineTo(x(3), y(31)); ctx.arc(x(17), y(31), 14 * DS, Math.PI, 0); ctx.lineTo(x(31), y(84)); if (close) ctx.closePath();
};
const doors = {
  win: { x: DX + 97 * DS, y: DY + 54 * DS, r: 26 },
  rest(ctx, o, t) {
    ctx.lineWidth = 3.4; ctx.strokeStyle = P.ink; ctx.lineJoin = 'round';
    for (const i of [0, 1]) { door(ctx, i); ctx.fillStyle = P.white; ctx.fill(); ctx.stroke(); }
    door(ctx, 2); ctx.fillStyle = P.answer; ctx.fill(); ctx.stroke();
    ctx.save(); ctx.translate(DX + 97 * DS, DY + 66 * DS); ctx.scale(1.4, 1.4); PROPS[o.prop](ctx, t); ctx.restore();
    ctx.beginPath(); ctx.moveTo(0, DY + 84 * DS); ctx.lineTo(270, DY + 84 * DS); ctx.stroke();
    drawSvg(ctx, hero({ x: 74, y: DY + 84 * DS + 50, s: 1.7, lw: 2.2, who: 'avg', face: 'calm', arms: 'chin' }));
  },
};
// the round hole of old cartoons
const iris = {
  win: { x: 135, y: 235, r: 92 },
  rest(ctx, o, t) {
    ctx.fillStyle = P.ink; ctx.fillRect(0, 0, 270, 480);
    ctx.save(); ctx.beginPath(); ctx.arc(135, 235, 92, 0, Math.PI * 2); ctx.clip(); ctx.fillStyle = o.tint; ctx.fillRect(0, 0, 270, 480);
    drawSvg(ctx, hero({ x: 105, y: 540, s: 3.4, lw: 2.8, who: 'avg', face: 'smile' }));
    ctx.save(); ctx.translate(182, 285); ctx.scale(2, 2); PROPS[o.prop](ctx, t); ctx.restore(); ctx.restore();
  },
};
export const LOOPS = { glass, doors, iris };

// o: { kind, prop, tint }. k: 0 the still picture … 1 the scene fills the frame
const inner = createCanvas(W, H), ictx = inner.getContext('2d');
export function dive(ctx, o, t, k, scene) {
  if (k >= 1) return scene(ctx);
  const L = LOOPS[o.kind], w = L.win, R = Math.hypot(W, H) / 8;          // units: the circle around the whole frame
  const Z = R / w.r, z = Z ** k, m = k ? (1 - 1 / z) / (1 - 1 / Z) : 0;
  const cx = 135 + (w.x - 135) * m, cy = 240 + (w.y - 240) * m;
  ctx.save(); ctx.scale(4, 4); ctx.translate(135, 240); ctx.scale(z, z); ctx.translate(-cx, -cy);
  paper(ctx, o.tint, 270, 480);
  L.rest(ctx, o, t);
  const a = clamp((k - .12) / .4);
  if (a > 0) {
    scene(ictx);
    ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(w.x, w.y, w.r + .5 / z, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = o.tint; ctx.fillRect(w.x - w.r - 2, w.y - w.r - 2, 2 * w.r + 4, 2 * w.r + 4);
    ctx.drawImage(inner, w.x - 135 / Z, w.y - 240 / Z, 270 / Z, 480 / Z);
  }
  ctx.restore();
}

// Wraps a scene the way withIntro (intro.mjs) does: the scene starts under the dive, the voice before it is over.
const VOICE_AT = .35;
export function withLoop(scene) {
  if (scene.LOOP.hook) return withHook(scene);
  const o = scene.LOOP, { W, H } = scene, SHIFT = IN[0];
  return {
    W, H, VOICE: scene.VOICE, VOICES: scene.VOICES || {},
    get DURATION() { return scene.DURATION + SHIFT + T_OUT; },
    setTimeline(d) { const S = scene.setTimeline(d); return { ...S, voice: S.voice.map((v, i) => (i ? v + SHIFT : VOICE_AT)) }; },
    draw(ctx, t, lang) {
      const D = scene.DURATION + SHIFT, k = Math.min(easeInOut(prog(t, IN[0], IN[1])), 1 - easeInOut(prog(t, D, OUT[0])));
      // the still picture runs on one clock over the seam: its last instant is its first
      const clock = t > D ? t - (D + T_OUT) : t;
      dive(ctx, o, clock, k, c => scene.draw(c, clamp(t - SHIFT, 0, scene.DURATION), lang));
    },
    cues: lang => [[IN[0], 'whoosh'], ...scene.cues(lang).map(([t, k, p]) => [t + SHIFT, k, p]), [scene.DURATION + SHIFT, 'whoosh']],
  };
}

// A hook of its own (hooks.mjs) instead of the glasses: the first beat is the hook over the whole frame, cut hard to the
// story; the last half second is the hook's wind-up (t < 0), so the last frame runs into the first.
const TAIL = .5, HEAD = .4;                          // the scene's own .5 s before its first word becomes .1 s
function withHook(scene) {
  const o = scene.LOOP, { W, H } = scene;
  let cut = 3;
  return {
    W, H, VOICE: scene.VOICE, VOICES: scene.VOICES || {},
    get DURATION() { return scene.DURATION - HEAD + TAIL; },
    setTimeline(d) { const S = scene.setTimeline(d); cut = S.start[1] - HEAD; return { ...S, start: S.start.map(v => v - HEAD), end: S.end.map(v => v - HEAD), voice: S.voice.map(v => v - HEAD) }; },
    draw(ctx, t, lang) {
      const D = scene.DURATION - HEAD;
      if (t < cut) drawHook(ctx, o, t, cut);
      else if (t >= D) drawHook(ctx, o, t - D - TAIL, cut);
      else scene.draw(ctx, t + HEAD, lang);
    },
    cues: lang => [...HOOKS[o.hook].cues(cut), ...scene.cues(lang).map(([t, k, p]) => [t - HEAD, k, p]).filter(([t]) => t > cut - .1), [scene.DURATION - HEAD, 'whoosh']],
  };
}
