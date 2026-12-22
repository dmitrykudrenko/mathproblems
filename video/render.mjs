// node render.mjs <scene> [uk|en|all] [--frames t1,t2,...]
// node render.mjs <long-scene> en --dub uk: a second-language audio track for YouTube, laid on the en picture's timeline
// Fits the scene to its narration clips, renders its frames (1080x1920 shorts, 1920x1080 long videos) with @napi-rs/canvas,
// synthesises the sound track from the scene's cues, and mixes voice + sound + video
// with ffmpeg into out/<scene>-<lang>.mp4.
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { spawn, spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { soundtrack } from './sound.mjs';
import { clips } from './voice.mjs';
import { withIntro } from './intro.mjs';
import { withLoop } from './loop.mjs';

const dir = path.dirname(fileURLToPath(import.meta.url));
GlobalFonts.registerFromPath(`${dir}/fonts/Unbounded.ttf`, 'Unbounded');
GlobalFonts.registerFromPath(`${dir}/fonts/Onest.ttf`, 'Onest');
GlobalFonts.registerFromPath(`${dir}/fonts/JetBrainsMono.ttf`, 'JetBrains Mono');

const [name = 'birthday', which = 'all'] = process.argv.slice(2);
const fi = process.argv.indexOf('--frames');
// a puzzle short exports its parts; a beats short (beats.mjs) exports them as one default object
const mod = (m => m.default || m)(await import(`./${name}.mjs`));
const scene = mod.LOOP ? withLoop(mod) : mod.INTRO ? withIntro(mod) : mod;
const { W, H } = scene;
const FPS = 30;
const langs = which === 'all' ? ['uk', 'en'] : [which];
fs.mkdirSync(`${dir}/out`, { recursive: true });

const canvas = createCanvas(W, H), ctx = canvas.getContext('2d');

// --dub <lang>: the other language's narration on this language's picture, as an audio-only file of the same length
// (YouTube's extra audio tracks must match the video). Each line starts with its own beat, or right after the
// previous line if that ran over; the take is sped up a little (TEMPO) so it keeps pace. The text must already fit.
const di = process.argv.indexOf('--dub');
if (di > 0) {
  const base = langs[0], dub = process.argv[di + 1], TEMPO = 1.05;
  const S = scene.setTimeline((await clips(dir, name, base, scene.VOICE[base], scene.CHUNKS, scene.VOICES)).map(v => v.dur));
  const DURATION = scene.DURATION, beat = [...S.voice];
  const wav = `${dir}/out/${name}-${base}.wav`;
  fs.writeFileSync(wav, soundtrack(scene.cues(base), DURATION));
  const voice = await clips(dir, name, dub, scene.VOICE[dub], scene.CHUNKS, scene.VOICES);
  // a line that would still overrun its beat is sped up a bit more, alone, up to MAX
  const MAX = 1.12, next = i => (i + 1 < beat.length ? beat[i + 1] : DURATION) - .1;
  let end = 0;
  const tempo = [], starts = voice.map((v, i) => {
    const s = Math.max(beat[i], end + .1);
    tempo[i] = Math.min(MAX, Math.max(TEMPO, v.dur / Math.max(.1, next(i) - s)));
    end = s + v.dur / tempo[i]; return s;
  });
  tempo.forEach((k, i) => k > TEMPO + .001 && console.log(`  line ${i + 1} at ${k.toFixed(2)}x`));
  const lags = starts.map((s, i) => s - beat[i]);
  console.log(`${dub} on ${base}: ${DURATION}s, last line ends ${end.toFixed(1)}s, max lag ${Math.max(...lags).toFixed(1)}s`);
  lags.forEach((l, i) => l > .6 && console.log(`  line ${i + 1} starts ${l.toFixed(1)}s late`));
  const out = `${dir}/out/${name}-${base}-dub-${dub}.m4a`;
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, ...voice.flatMap(v => ['-i', v.file]),
    '-filter_complex', mix(voice, starts, 1, tempo), '-map', '[a]', '-t', String(DURATION), '-c:a', 'aac', '-b:a', '192k', out], { stdio: 'inherit' });
  fs.unlinkSync(wav);
  if (r.status) throw new Error('ffmpeg');
  console.log(out);
  process.exit(0);
}

for (const lang of langs) {
  const voice = await clips(dir, name, lang, scene.VOICE[lang], scene.CHUNKS, scene.VOICES);
  const S = scene.setTimeline(voice.map(v => v.dur));
  const DURATION = scene.DURATION;
  console.log(`${lang}: ${DURATION}s, voice: ${[...new Set(voice.map(v => v.source))].join(' + ')}`);
  if (fi > 0) {                              // stills for review
    // `--frames beats`: one still per beat, late in it (pictures built up), for a long video's review
    const arg = process.argv[fi + 1];
    const times = arg === 'beats' ? S.start.map((s, i) => +(s + .8 * (S.end[i] - s)).toFixed(2)) : arg.split(',').map(Number);
    for (const t of times) {
      scene.draw(ctx, t, lang);
      fs.writeFileSync(`${dir}/out/${name}-${lang}-${t}.png`, canvas.toBuffer('image/png'));
    }
    continue;
  }
  const wav = `${dir}/out/${name}-${lang}.wav`;
  fs.writeFileSync(wav, soundtrack(scene.cues(lang), DURATION));
  const out = `${dir}/out/${name}-${lang}.mp4`;
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error',
    '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-',
    '-i', wav, ...voice.flatMap(v => ['-i', v.file]),
    '-filter_complex', mix(voice, S.voice, 2), '-map', '0:v', '-map', '[a]',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium',
    '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const frames = Math.round(DURATION * FPS);
  for (let f = 0; f < frames; f++) {
    scene.draw(ctx, f / FPS, lang);
    const buf = Buffer.from(ctx.getImageData(0, 0, W, H).data.buffer);
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise((res, rej) => ff.on('close', c => (c ? rej(new Error(`ffmpeg ${c}`)) : res())));
  fs.unlinkSync(wav);
  console.log(out);
}

// sound track ducked under the voice; each clip placed at its start time
// first: the input number of the first voice clip (the sound track is the one before it)
function mix(voice, starts, first = 2, tempo = 1) {
  const k = i => (Array.isArray(tempo) ? tempo[i] : tempo);
  const parts = [`[${first - 1}:a]volume=0.5[m]`];
  voice.forEach((_, i) => {
    const ms = Math.round(starts[i] * 1000);
    parts.push(`[${i + first}:a]aresample=48000,aformat=channel_layouts=stereo,${k(i) !== 1 ? `atempo=${k(i).toFixed(3)},` : ''}adelay=${ms}|${ms},volume=1.0[v${i}]`);
  });
  parts.push(`[m]${voice.map((_, i) => `[v${i}]`).join('')}amix=inputs=${voice.length + 1}:normalize=0:duration=first,alimiter=limit=0.8${scene.HEADROOM ? `,volume=${scene.HEADROOM}` : ''}[a]`);
  return parts.join(';');
}
