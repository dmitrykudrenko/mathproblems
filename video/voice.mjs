// Narration clips, one per VOICE line, in this order of preference:
// 1. a recording in voice/<scene>-<lang>-<i>.(wav|m4a|mp3|aiff);
// 2. ElevenLabs, when the environment, video/.env or ~/.config/mathparadoxes/video.env (shared by
//    all worktrees) has ELEVENLABS_API_KEY and a voice id
//    for the language (ELEVENLABS_VOICE_UK / ELEVENLABS_VOICE_EN); clips are cached by text;
// 3. the macOS system voice, a placeholder for checking the timing only.
// VOICE=draft (environment) skips ElevenLabs: system voice only, for stills while the text still changes.
// ElevenLabs reads the whole script in one request (/with-timestamps), cut into lines in the pauses between
// them, so phrases flow like one reading instead of each ending as a separate utterance (falling at every
// full stop). VOICE=lines asks for each line separately, as before 2026-11-27.
// Punctuation steers the take: a dash or «…» keeps the voice up where the thought goes on.
import { execFileSync } from 'child_process';
import crypto from 'crypto';
import fs from 'fs';
import os from 'os';

const SYSTEM = { uk: 'Lesya', en: 'Samantha' }, RATE = { uk: 230 };   // Lesya sped up to the pace of the real voice, so a draft dub fits like the final one
const MODEL = process.env.VOICE_MODEL || 'eleven_v4';   // the default since 2026-12-26; shorts voiced before it: VOICE_MODEL=eleven_multilingual_v2 finds their cached takes
// calm and even (chosen by ear on 2026-11-27 over 0.45 / 0.25); VOICE_STABILITY / VOICE_STYLE override, to compare
const SETTINGS = { stability: +(process.env.VOICE_STABILITY ?? 0.6), similarity_boost: 0.8, style: +(process.env.VOICE_STYLE ?? 0), use_speaker_boost: true };
const V3 = /_v[34]/.test(MODEL), langOf = lang => (V3 ? { language_code: lang } : {});   // v2 takes no language code
if (V3) SETTINGS.stability = +(process.env.VOICE_STABILITY ?? (/_v4/.test(MODEL) ? .35 : .5));   // v3, v4: lower is livelier
if (/_v4/.test(MODEL)) for (const k of ['style', 'use_speaker_boost']) delete SETTINGS[k];   // v4 has stability and similarity only
const TAG = [SETTINGS.stability, SETTINGS.style ?? 'v4'];

const duration = f => Number(execFileSync('ffprobe',
  ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());

function env(dir) {
  const e = { ...process.env };
  for (const f of [`${dir}/.env`, `${os.homedir()}/.config/mathparadoxes/video.env`])
    if (fs.existsSync(f))
      for (const l of fs.readFileSync(f, 'utf8').split('\n')) {
        const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
        if (m && m[2] && !e[m[1]]) e[m[1]] = m[2].replace(/^["']|["']$/g, '');
      }
  return e;
}

async function eleven(key, voiceId, text, prev, next, file) {
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': key, 'content-type': 'application/json' },
    body: JSON.stringify({
      text, model_id: MODEL,
      previous_text: prev, next_text: next,   // keeps intonation continuous across lines
      voice_settings: SETTINGS,
    }),
  });
  if (!r.ok) throw new Error(`ElevenLabs ${r.status}: ${(await r.text()).slice(0, 300)}`);
  fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
}

// The whole script in one request; the character timings tell where each line starts and ends.
async function elevenWhole(key, voiceId, lang, lines, file, prev = '', next = '') {
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/with-timestamps?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': key, 'content-type': 'application/json' },
    body: JSON.stringify({
      text: lines.join(' '), model_id: MODEL, ...langOf(lang),
      ...(!V3 && prev && { previous_text: prev }), ...(!V3 && next && { next_text: next }),   // a chunk of a long script
      voice_settings: SETTINGS,
    }),
  });
  if (!r.ok) throw new Error(`ElevenLabs ${r.status}: ${(await r.text()).slice(0, 300)}`);
  const j = await r.json();
  fs.writeFileSync(file, Buffer.from(j.audio_base64, 'base64'));
  fs.writeFileSync(file.replace(/\.mp3$/, '.json'), JSON.stringify(j.alignment));
}

// A long script (long.mjs) is read in chunks, one per chapter (`breaks`: the first line of each new chunk), each
// request told what comes before and after it so the intonation carries on; a chunk is cached by its own text,
// so an edit re-reads only its chapter.
async function whole(dir, name, lang, lines, key, voiceId, breaks = []) {
  const at = [0, ...breaks.filter(i => i > 0 && i < lines.length), lines.length], out = [];
  for (let g = 0; g + 1 < at.length; g++)
    out.push(...await take(dir, name, lang, lines.slice(at[g], at[g + 1]), key, voiceId,
      lines.slice(Math.max(0, at[g] - 3), at[g]).join(' '), lines.slice(at[g + 1], at[g + 1] + 2).join(' ')));
  return out;
}

// Without marks the model guesses Ukrainian stress, often wrong. U+0301 after the vowel is obeyed (measured 2026-12-23 on
// за́мок/замо́к, му́ка/мука́, пла́чу/плачу́ and a wrong дорога́, in v2 and v3): list the spoken words that still lack it.
const unmarked = lines => [...new Set(lines.join(' ').match(/[а-яєіїґ’'\u0301]+/gi) || [])]
  .filter(w => (w.match(/[аеєиіїоуюя]/gi) || []).length > 1 && !w.includes('\u0301'));

async function take(dir, name, lang, lines, key, voiceId, prev, next) {
  const bare = lang === 'uk' ? unmarked(lines) : [];
  if (bare.length) console.warn(`  no stress mark: ${bare.join(', ')}`);
  const h = crypto.createHash('sha1').update([MODEL, voiceId, ...TAG, ...lines].join('|')).digest('hex').slice(0, 10);
  const base = `${dir}/out/tts/${name}-${lang}-whole-${h}`;
  if (!fs.existsSync(`${base}.json`)) await elevenWhole(key, voiceId, lang, lines, `${base}.mp3`, prev, next);
  const al = JSON.parse(fs.readFileSync(`${base}.json`, 'utf8'));
  const st = al.character_start_times_seconds, en = al.character_end_times_seconds;
  if (al.characters.join('') !== lines.join(' ')) throw new Error('ElevenLabs alignment does not match the script');
  // voices differ in level (the library voices come out ~15 dB below the clone): level each take to one loudness
  if (!fs.existsSync(`${base}.wav`)) execFileSync('ffmpeg', ['-loglevel', 'error', '-i', `${base}.mp3`, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '44100', `${base}.wav`]);
  const total = duration(`${base}.wav`);
  // each line's first and last spoken character; cut in the middle of the pause between lines
  let at = 0;
  const span = lines.map(l => { const s = at, e = at + l.length - 1; at += l.length + 1; return [st[s], en[e]]; });
  // the timings are approximate and the pauses short: cut at the quietest 20 ms near the gap
  const pcm = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', `${base}.wav`, '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], { maxBuffer: 1 << 28 });
  const rate = 8000, win = 160, level = k => { let q = 0; for (let j = 0; j < win; j++) q += pcm.readInt16LE(Math.min(pcm.length - 2, 2 * (k + j))) ** 2; return q; };
  const quiet = (a, b) => { let best = a * rate, lo = Infinity; for (let k = Math.round(a * rate); k < b * rate; k += 40) { const q = level(k); if (q < lo) { lo = q; best = k; } } return (best + win / 2) / rate; };
  const cuts = span.map(([s], i) => i ? quiet(span[i - 1][1] - .08, s + .12) : 0).concat(total);
  return lines.map((_, i) => {
    const file = `${base}-${i}.wav`;
    if (!fs.existsSync(file))
      execFileSync('ffmpeg', ['-loglevel', 'error', '-i', `${base}.wav`, '-af',
        `atrim=${cuts[i]}:${cuts[i + 1]},asetpts=PTS-STARTPTS,afade=t=in:d=0.01,areverse,afade=t=in:d=0.01,areverse`, file]);
    return { file, dur: duration(file), source: 'elevenlabs (one take)' };
  });
}

// voices: { en, uk } voice ids for this video (e.g. the podcast's library voices); otherwise ELEVENLABS_VOICE_<LANG>
// a line may carry v3 audio tags («[amused] …»): v3 and v4 act them, the other voices never see them
const untag = s => s.replace(/\[[^\]]*\]\s*/g, '');
export async function clips(dir, name, lang, lines, breaks = [], voices = {}) {
  if (!V3 || process.env.VOICE === 'draft' || process.env.VOICE_TAGS === '0') lines = lines.map(untag);
  fs.mkdirSync(`${dir}/out/tts`, { recursive: true });
  const E = env(dir), key = E.ELEVENLABS_API_KEY, voiceId = voices[lang] || E[`ELEVENLABS_VOICE_${lang.toUpperCase()}`];
  if (key && voiceId && E.VOICE !== 'lines' && E.VOICE !== 'draft' && !lines.some((_, i) => ['wav', 'm4a', 'mp3', 'aiff'].some(e => fs.existsSync(`${dir}/voice/${name}-${lang}-${i}.${e}`))))
    return whole(dir, name, lang, lines, key, voiceId, breaks);
  const out = [];
  for (const [i, line] of lines.entries()) {
    const base = `${dir}/voice/${name}-${lang}-${i}`;
    let file = ['wav', 'm4a', 'mp3', 'aiff'].map(e => `${base}.${e}`).find(f => fs.existsSync(f));
    let source = 'recorded';
    if (!file && key && voiceId && E.VOICE !== 'draft') {
      const h = crypto.createHash('sha1').update([MODEL, voiceId, ...TAG, line].join('|')).digest('hex').slice(0, 10);
      file = `${dir}/out/tts/${name}-${lang}-${i}-${h}.mp3`;
      if (!fs.existsSync(file)) await eleven(key, voiceId, line, lines[i - 1] || '', lines[i + 1] || '', file);
      source = 'elevenlabs';
    }
    if (!file) {
      // cached by text, so a long script re-reads only the lines that changed; say can stall, so it gets a timeout
      const h = crypto.createHash('sha1').update([SYSTEM[lang], ...(RATE[lang] ? [RATE[lang]] : []), line].join('|')).digest('hex').slice(0, 10);
      file = `${dir}/out/tts/${name}-${lang}-${i}-sys-${h}.aiff`;
      for (let k = 0; !fs.existsSync(file) && k < 3; k++)
        try { execFileSync('say', ['-v', SYSTEM[lang], ...(RATE[lang] ? ['-r', RATE[lang]] : []), '-o', `${file}.tmp.aiff`, line.replace(/\u0301/g, '')], { timeout: 60000 }); fs.renameSync(`${file}.tmp.aiff`, file); } catch (e) { if (k === 2) throw e; }
      source = 'system';
    }
    out.push({ file, dur: duration(file), source });
  }
  return out;
}
