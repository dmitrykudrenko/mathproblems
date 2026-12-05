// node thumb.mjs long-<slug> [en|uk|all]  →  out/long-<slug>-<lang>-thumb.png (1280×720, the YouTube cover)
// The look of the first long video's cover: a frame of footage, dark on the left, a mono kicker, the title in big
// Unbounded, a question in the accent colour, the site's address. It asks, never answers.
// A long video opts in with `export const THUMB = { clip: 'pexels/<id>.mp4', at, zoom? (crops from the right), flip?, accent, en: { kicker, title,
// q }, uk: { … } }`; `title` and `q` are arrays of lines.
import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas';
import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const dir = path.dirname(fileURLToPath(import.meta.url));
GlobalFonts.registerFromPath(`${dir}/fonts/Unbounded.ttf`, 'Unbounded');
GlobalFonts.registerFromPath(`${dir}/fonts/JetBrainsMono.ttf`, 'JetBrains Mono');

const [name, which = 'all'] = process.argv.slice(2);
const T = (await import(`./${name}.mjs`)).THUMB;
if (!T) throw new Error(`${name}.mjs has no THUMB`);
const W = 1280, H = 720, still = `${dir}/out/${name}-thumb-frame.png`;
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-ss', String(T.at), '-i', `${dir}/footage/${T.clip}`, '-frames:v', '1',
  '-vf', `scale=${Math.round(W * (T.zoom || 1))}:${Math.round(H * (T.zoom || 1))}:force_original_aspect_ratio=increase,crop=${W}:${H}:iw-${W}:(ih-${H})/2${T.flip ? ',hflip' : ''}`, still]);
const img = await loadImage(still);

for (const lang of which === 'all' ? ['en', 'uk'] : [which]) {
  const L = T[lang], c = createCanvas(W, H), ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0, W, H);
  const g = ctx.createLinearGradient(0, 0, W * .8, 0);
  g.addColorStop(0, 'rgba(10,12,20,.92)'); g.addColorStop(.55, 'rgba(10,12,20,.62)'); g.addColorStop(1, 'rgba(10,12,20,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(10,12,20,.25)'; ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = 'alphabetic';
  // fit the title to the width the left side allows
  let size = T.titleSize || 104;
  ctx.font = `800 ${size}px Unbounded`;
  while (Math.max(...L.title.map(l => ctx.measureText(l).width)) > 820 && size > 60) ctx.font = `800 ${--size}px Unbounded`;
  ctx.font = `700 30px "JetBrains Mono"`; ctx.fillStyle = T.accent; ctx.fillText(L.kicker, 70, 118);
  ctx.font = `800 ${size}px Unbounded`; ctx.fillStyle = '#F6F1E6';
  L.title.forEach((l, i) => ctx.fillText(l, 66, 120 + (i + 1) * size * 1.08));
  const qy = 120 + L.title.length * size * 1.08 + 110;
  ctx.font = `800 50px Unbounded`; ctx.fillStyle = T.accent;
  L.q.forEach((l, i) => ctx.fillText(l, 70, qy + i * 62));
  ctx.font = `700 26px "JetBrains Mono"`; ctx.fillStyle = 'rgba(246,241,230,.85)'; ctx.fillText('MATHPARADOXES.COM', 70, 668);
  fs.writeFileSync(`${dir}/out/${name}-${lang}-thumb.png`, c.toBuffer('image/png'));
  console.log(`out/${name}-${lang}-thumb.png`);
}
