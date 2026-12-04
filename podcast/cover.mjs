// node podcast/cover.mjs  →  podcast/cover-uk.png, podcast/cover-en.png (3000x3000, what Apple and Spotify ask for)
// The show's cover is the brand mark drawn large: three arched doors, the third one magenta (the prize door the
// jingle rings on). The floor line under them turns into the waveform of two voices talking, magenta under the
// prize door. Deep ink of the shorts' puzzle series, the site's dot grid, the title in Unbounded like the shorts.
// Reads at 55 px in a podcast app: one picture, two words. Uses video/'s canvas (cd video && npm ci).
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), VIDEO = join(HERE, '..', 'video');
const { createCanvas, GlobalFonts } = createRequire(join(VIDEO, 'package.json'))('@napi-rs/canvas');
GlobalFonts.registerFromPath(join(VIDEO, 'fonts', 'Unbounded.ttf'), 'Unbounded');

const S = 3000, DEEP = '#141A30', LIGHT = '#F2F3F7', SIGNAL = '#E86AB0', LILAC = '#A99BFF';
const TITLE = { uk: ['МАТЕМАТИЧНІ', 'ПАРАДОКСИ'], en: ['MATH', 'PARADOXES'] };
const LABEL = { uk: 'ПОДКАСТ', en: 'PODCAST' };

// a deterministic "speech" envelope: syllables and pauses, louder in the middle
function wave(n) {
  let seed = 7; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const out = [];
  for (let i = 0; i < n; i++) {
    const x = i / (n - 1), word = .55 + .45 * Math.sin(i * .9 + Math.sin(i * .23) * 2);
    const pause = (i % 17 === 0 || i % 23 === 0) ? .25 : 1;
    out.push(Math.max(.08, (.25 + .75 * Math.sin(Math.PI * x) ** .6) * word * pause * (.6 + .4 * r())));
  }
  return out;
}

function draw(lang) {
  const c = createCanvas(S, S), ctx = c.getContext('2d');
  ctx.fillStyle = DEEP; ctx.fillRect(0, 0, S, S);
  // the site's dot grid, faint
  ctx.fillStyle = 'rgba(242,243,247,.07)';
  for (let x = 60; x < S; x += 90) for (let y = 60; y < S; y += 90) { ctx.beginPath(); ctx.arc(x, y, 6, 0, 2 * Math.PI); ctx.fill(); }

  // the mark, scaled: viewBox 114x90, doors 28 wide with 12 between them, stroke 6
  const k = 13, mw = 114 * k, ox = (S - mw) / 2, oy = 400;
  const P = (x, y) => [ox + x * k, oy + y * k];
  // glow behind the prize door
  const [gx, gy] = P(97, 50), glow = ctx.createRadialGradient(gx, gy, 50, gx, gy, 1100);
  glow.addColorStop(0, 'rgba(232,106,176,.38)'); glow.addColorStop(1, 'rgba(232,106,176,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, S, S);
  const door = (x0, fill) => {
    ctx.beginPath();
    ctx.moveTo(...P(x0, 76)); ctx.lineTo(...P(x0, 31));
    ctx.arc(...P(x0 + 14, 31), 14 * k, Math.PI, 0);
    ctx.lineTo(...P(x0 + 28, 76));
    ctx.lineWidth = 6 * k; ctx.lineJoin = 'round';
    if (fill) { ctx.closePath(); ctx.fillStyle = SIGNAL; ctx.fill(); ctx.strokeStyle = SIGNAL; ctx.stroke(); }
    else { ctx.strokeStyle = LIGHT; ctx.stroke(); }
  };
  door(3, false); door(43, false); door(83, true);

  // the floor line becomes a waveform: two voices, the part under the prize door in magenta
  const n = 76, bw = mw / n, amp = wave(n), [, fy] = P(0, 92);
  amp.forEach((a, i) => {
    const x = ox + i * bw + bw * .18, w = bw * .64, h = Math.max(5 * k, a * 16 * k);
    ctx.fillStyle = (x + w / 2 > ox + 80 * k) ? SIGNAL : LIGHT;
    ctx.beginPath(); ctx.roundRect(x, fy - h / 2, w, h, w / 2); ctx.fill();
  });

  // label pill and title
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '800 96px Unbounded';
  const lw = ctx.measureText(LABEL[lang]).width + 150, ly = 2000;
  ctx.fillStyle = LILAC; ctx.beginPath(); ctx.roundRect((S - lw) / 2, ly - 85, lw, 170, 85); ctx.fill();
  ctx.fillStyle = DEEP; ctx.fillText(LABEL[lang], S / 2, ly + 6);
  const lines = TITLE[lang];
  let px = 330; ctx.font = `800 ${px}px Unbounded`;
  while (Math.max(...lines.map(l => ctx.measureText(l).width)) > S - 700) ctx.font = `800 ${--px}px Unbounded`;
  ctx.fillStyle = LIGHT;
  lines.forEach((l, i) => ctx.fillText(l, S / 2, 2330 + i * px * 1.15));
  return c.toBuffer('image/png');
}

for (const lang of ['uk', 'en']) {
  const f = join(HERE, `cover-${lang}.png`);
  writeFileSync(f, draw(lang));
  console.log(f);
}
