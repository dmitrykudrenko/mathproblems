// The show's intro and outro jingles, synthesised like the shorts' sounds (video/sound.mjs): no samples.
// The motif is the brand mark: three doors, three soft mallet notes, and the chime of the shorts' sting on the
// third (the prize door). Intro: whoosh, the motif rising over a warm pad, a short tail the voice starts over.
// Outro: the same motif, the last note held, the pad fading out. node podcast/jingle.mjs writes both to out/.
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const SR = 48000;

function render(duration, build) {
  const n = Math.round(duration * SR), L = new Float32Array(n), R = new Float32Array(n);
  const add = (t0, len, fn, pan = 0) => {
    const a = Math.round(t0 * SR), b = Math.min(n, a + Math.round(len * SR));
    for (let i = a; i < b; i++) { const v = fn((i - a) / SR); L[i] += v * (1 - pan) ; R[i] += v * (1 + pan); }
  };
  build(add, duration);
  const out = Buffer.alloc(44 + n * 4);
  out.write('RIFF', 0); out.writeUInt32LE(36 + n * 4, 4); out.write('WAVEfmt ', 8);
  out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(2, 22);
  out.writeUInt32LE(SR, 24); out.writeUInt32LE(SR * 4, 28); out.writeUInt16LE(4, 32); out.writeUInt16LE(16, 34);
  out.write('data', 36); out.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    out.writeInt16LE(Math.round(Math.tanh(L[i] * 1.1) * 30000), 44 + i * 4);
    out.writeInt16LE(Math.round(Math.tanh(R[i] * 1.1) * 30000), 46 + i * 4);
  }
  return out;
}

// a soft mallet: fundamental plus a quiet fourth partial, fast attack, ringing decay
const mallet = (f, d, v) => t => v * Math.min(1, t * 300) * Math.exp(-t / d) *
  (Math.sin(2 * Math.PI * f * t) + .25 * Math.exp(-t / (d / 4)) * Math.sin(2 * Math.PI * 4 * f * t));
// the shorts' chime: C6 E6 G6, slightly spread
const chime = (add, t, v = .1) => [1046.5, 1318.5, 1568].forEach((f, k) => add(t + k * .03, 2, mallet(f, .45, v), (k - 1) * .3));
// warm pad: C major with an added ninth, swell in, fade out
const pad = (add, t0, len, v, rise, fall) => add(t0, len, t => {
  const env = Math.min(1, t / rise) * Math.max(0, Math.min(1, (len - t) / fall));
  return v * env * [130.81, 196.0, 261.63, 329.63, 293.66].reduce((s, f, k) => s + Math.sin(2 * Math.PI * f * t + k) * (1 + .25 * Math.sin(2 * Math.PI * .3 * t + k)), 0);
});
let seed = 11;
const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const whoosh = (add, t, len, v) => { let lp = 0; add(t, len, t2 => { lp += .06 * (noise() - lp); return v * lp * Math.sin(Math.PI * t2 / len); }); };

const DOORS = [523.25, 659.25, 783.99];  // C5 E5 G5: three doors, the third one rings with the chime

export function jingleIn() {
  return render(4.2, add => {
    whoosh(add, 0, .7, .6);
    pad(add, .2, 4.0, .028, .6, 1.6);
    DOORS.forEach((f, k) => add(.55 + k * .32, 2.2, mallet(f, k === 2 ? .7 : .35, .28), (k - 1) * .35));
    chime(add, .55 + 2 * .32 + .02);
  });
}

export function jingleOut() {
  return render(5.5, add => {
    pad(add, 0, 5.5, .028, .4, 3.0);
    DOORS.forEach((f, k) => add(.3 + k * .38, 3.5, mallet(f, k === 2 ? 1.4 : .4, .26), (k - 1) * .35));
    chime(add, .3 + 2 * .38 + .02, .12);
    add(.3 + 2 * .38, 4, mallet(261.63, 1.6, .18));  // a low C under the last door: the end
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const OUT = join(dirname(fileURLToPath(import.meta.url)), 'out');
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, 'jingle-in.wav'), jingleIn());
  writeFileSync(join(OUT, 'jingle-out.wav'), jingleOut());
  console.log(join(OUT, 'jingle-in.wav'), join(OUT, 'jingle-out.wav'));
}
