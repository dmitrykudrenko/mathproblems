// Renders a podcast script (podcast/<slug>.<lang>.md, lines "NAME: text") into out/<slug>-<lang>.mp3
// with the ElevenLabs text-to-dialogue API (eleven_v3). Usage: node podcast/render.mjs monty-hall uk
// Key from ~/.config/mathparadoxes/video.env (never in git). Chunks are cached in out/cache/ by content.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { homedir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { jingleIn, jingleOut } from './jingle.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const [slug, lang = 'uk'] = process.argv.slice(2);
if (!slug) { console.error('usage: node podcast/render.mjs <slug> <uk|en>'); process.exit(1); }

const env = Object.fromEntries(readFileSync(join(homedir(), '.config/mathparadoxes/video.env'), 'utf8')
  .split('\n').filter(l => /^\w+=/.test(l)).map(l => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()]));
const KEY = process.env.ELEVENLABS_API_KEY || env.ELEVENLABS_API_KEY;

// Olia: a stock ElevenLabs voice for now (VOICE_A to try another). Dmytro: his own clone for the language.
const OLIA = process.env.VOICE_A || 'cgSgspJ2msm6clMCkdW9'; // Jessica
// Host: Maksym (library voice) in Ukrainian, Alex (library voice Lowell) in English; DMYTRO is his own clone. VOICE_B overrides either.
const DMYTRO = process.env.VOICE_B || env[`ELEVENLABS_VOICE_${lang.toUpperCase()}`];
const ALEX = process.env.VOICE_B || 'XxGp0QgHUscY6yYqUxAi'; // Lowell
const MAKSYM = process.env.VOICE_B || 'qvhL3dhtQNNhpYU0Ey9w'; // Maksym, library voice
const VOICES = { 'ОЛЯ': OLIA, 'OLIA': OLIA, 'ДМИТРО': DMYTRO, 'DMYTRO': DMYTRO, 'ALEX': ALEX, 'МАКСИМ': MAKSYM };
// Script tags are written in the script's language; v3 reads English audio tags.
const TAGS = { 'сміється': '[laughs]', 'зітхає': '[sighs]', 'захоплено': '[excited]', 'пауза': '…', 'pause': '…' };

const src = readFileSync(join(HERE, `${slug}.${lang}.md`), 'utf8').split('---').slice(1).join('---');
// LINES=12 renders only the opening; NAME=… writes out/<slug>-<lang>-<NAME>.mp3 (voice tests, nothing overwritten).
const lines = src.split('\n').map(l => l.match(/^([A-ZА-ЯІЇЄҐ]+):\s*(.+)$/)).filter(Boolean).map(([, who, text]) => {
  if (!VOICES[who]) throw new Error('no voice for ' + who);
  text = text.replace(/\[([^\]]+)\]/g, (m, t) => TAGS[t] ?? `[${t}]`).replace(/\s+/g, ' ').trim();
  // ACCENT='[American accent]' puts a v3 accent tag before each of Dmytro's lines (his clone, spoken English).
  if (process.env.ACCENT && /^(ДМИТРО|DMYTRO|ALEX|МАКСИМ)$/.test(who)) text = `${process.env.ACCENT} ${text}`;
  return { voice_id: VOICES[who], text };
}).slice(0, Number(process.env.LINES) || Infinity);

// Chunks of whole lines, small enough for one request.
const LIMIT = 1800, chunks = [[]];
let size = 0;
for (const l of lines) {
  if (size + l.text.length > LIMIT && chunks.at(-1).length) { chunks.push([]); size = 0; }
  chunks.at(-1).push(l); size += l.text.length;
}

const OUT = join(HERE, 'out'), CACHE = join(OUT, 'cache');
mkdirSync(CACHE, { recursive: true });
// DRY=1 only counts the characters still to voice (about the credits a render will cost) and stops.
if (process.env.DRY) {
  const todo = chunks.map(c => JSON.stringify({ model_id: 'eleven_v3', inputs: c }))
    .filter(body => !existsSync(join(CACHE, createHash('sha1').update(body).digest('hex').slice(0, 16) + '.mp3')));
  console.log(`${slug}-${lang}: ${todo.length}/${chunks.length} chunks, ${todo.reduce((s, b) => s + JSON.parse(b).inputs.reduce((t, l) => t + l.text.length, 0), 0)} chars to voice`);
  process.exit(0);
}
const files = [];
for (const [i, inputs] of chunks.entries()) {
  const body = JSON.stringify({ model_id: 'eleven_v3', inputs });
  const f = join(CACHE, createHash('sha1').update(body).digest('hex').slice(0, 16) + '.mp3');
  if (!existsSync(f)) {
    process.stdout.write(`chunk ${i + 1}/${chunks.length} (${inputs.reduce((s, l) => s + l.text.length, 0)} chars)… `);
    const r = await fetch('https://api.elevenlabs.io/v1/text-to-dialogue?output_format=mp3_44100_128', {
      method: 'POST', headers: { 'xi-api-key': KEY, 'content-type': 'application/json' }, body,
    });
    if (!r.ok) throw new Error(`${r.status} ${await r.text()}`);
    writeFileSync(f, Buffer.from(await r.arrayBuffer()));
    console.log('ok');
  }
  files.push(f);
}

const list = join(CACHE, `${slug}-${lang}${process.env.NAME ? '-' + process.env.NAME : ''}.txt`);
writeFileSync(list, files.map(f => `file '${f}'`).join('\n'));
const mp3 = join(OUT, `${slug}-${lang}${process.env.NAME ? '-' + process.env.NAME : ''}.mp3`);
// the dialogue between the show's jingles (jingle.mjs): the first line starts over the intro's tail, the outro
// comes in as the last line ends. JINGLE=0 leaves them out.
const voice = join(CACHE, `${slug}-${lang}-voice.wav`);
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-ar', '48000', '-ac', '2', voice]);
const NORM = 'loudnorm=I=-16:TP=-1.5:LRA=11';
if (process.env.JINGLE === '0') {
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', voice, '-af', NORM, '-ar', '44100', '-b:a', '128k', mp3]);
} else {
  const jin = join(CACHE, 'jingle-in.wav'), jout = join(CACHE, 'jingle-out.wav');
  writeFileSync(jin, jingleIn()); writeFileSync(jout, jingleOut());
  const secs = f => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());
  const vAt = secs(jin) - 0.9, oAt = vAt + secs(voice) - 0.2;
  const ms = x => Math.round(x * 1000);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', jin, '-i', voice, '-i', jout, '-filter_complex',
    `[1]adelay=${ms(vAt)}|${ms(vAt)}[v];[2]adelay=${ms(oAt)}|${ms(oAt)}[o];[0][v][o]amix=inputs=3:normalize=0:duration=longest,${NORM}`,
    '-ar', '44100', '-b:a', '128k', mp3]);
}
console.log(mp3);
