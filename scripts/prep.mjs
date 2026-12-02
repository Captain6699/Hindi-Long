#!/usr/bin/env node
/**
 * prep.mjs : SRT + voice  ->  Remotion data files   (Node.js only, offline, no Python/ffmpeg install needed)
 *
 * Usage (from project root):
 *   node scripts/prep.mjs --srt public/subtitles.srt --voice public/voice.mp3 --out src/data --fps 30
 *
 * Uses the ffmpeg/ffprobe that ship inside Remotion (`npx remotion ffmpeg`), so nothing else must be installed.
 * Outputs: src/data/timing.json, amplitude.json, gaps.json
 * Speaker tags in SRT text are optional: "[राजू]: बोलो" or "राजू: बोलो". No tag = NARRATOR.
 */
import {spawnSync} from 'node:child_process';
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {join} from 'node:path';

const arg = (k, d) => {const i = process.argv.indexOf('--' + k); return i > -1 ? process.argv[i + 1] : d;};
const srtPath = arg('srt'), voice = arg('voice'), out = arg('out', 'src/data'), fps = parseInt(arg('fps', '30'), 10);
if (!srtPath || !voice) {console.error('Usage: node scripts/prep.mjs --srt <file.srt> --voice <voice.mp3> [--out src/data] [--fps 30]'); process.exit(1);}

const remotion = (args, opts = {}) => spawnSync('npx', ['remotion', ...args], {
  shell: process.platform === 'win32', maxBuffer: 1024 * 1024 * 1024, ...opts,
});

// ---- SRT ----
const TS = /(\d+):(\d+):(\d+)[,.](\d+)\s*-->\s*(\d+):(\d+):(\d+)[,.](\d+)/;
const TAG = /^\s*[\[\(]?([^\]\):：\n]{1,24})[\]\)]?\s*[:：]\s*([\s\S]+)$/;
const sec = (h, m, s, ms) => +h * 3600 + +m * 60 + +s + +(ms.padEnd(3, '0').slice(0, 3)) / 1000;

const raw = readFileSync(srtPath, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trim();
const cues = [];
for (const block of raw.split(/\n\s*\n/)) {
  const lines = block.split('\n').filter((l) => l.trim());
  const ti = lines.findIndex((l) => TS.test(l));
  if (ti < 0) continue;
  const g = lines[ti].match(TS);
  const a = sec(g[1], g[2], g[3], g[4]), b = sec(g[5], g[6], g[7], g[8]);
  let text = lines.slice(ti + 1).join(' ').trim(), speaker = 'NARRATOR';
  const m = text.match(TAG);
  if (m) {speaker = m[1].trim(); text = m[2].trim();}
  const s = Math.round(a * fps);
  cues.push({i: cues.length + 1, startFrame: s, endFrame: Math.max(Math.round(b * fps), s + 1), text, speaker});
}

// ---- duration ----
const pr = remotion(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', voice], {encoding: 'utf8'});
const dur = parseFloat(String(pr.stdout).trim());
if (!isFinite(dur)) {console.error('Could not read voice duration. ffprobe said:\n' + pr.stderr); process.exit(1);}
const totalFrames = Math.round(dur * fps) + fps; // +1s tail for end card / fade-out

// ---- amplitude ----
const SR = 8000;
const ff = remotion(['ffmpeg', '-v', 'error', '-i', voice, '-ac', '1', '-ar', String(SR), '-f', 'wav', '-acodec', 'pcm_s16le', '-']);
if (ff.status !== 0) {console.error('ffmpeg failed:\n' + String(ff.stderr)); process.exit(1);}
// Remotion's bundled ffmpeg is minimal (no raw PCM muxer), so we read a WAV from the pipe and skip to its "data" chunk.
const buf = ff.stdout;
const di = buf.indexOf('data');
if (di < 0) {console.error('Unexpected audio output from ffmpeg'); process.exit(1);}
const pcm = buf.subarray(di + 8);
const i16 = new Int16Array(pcm.buffer.slice(pcm.byteOffset, pcm.byteOffset + (pcm.byteLength & ~1)));
const x = Float32Array.from(i16, (v) => v / 32768);
const hop = SR / fps, n = Math.floor(x.length / hop);
let vals = new Float32Array(n);
for (let i = 0; i < n; i++) {
  const a = Math.floor(i * hop), b = Math.floor((i + 1) * hop);
  let s = 0; for (let k = a; k < b; k++) s += x[k] * x[k];
  vals[i] = Math.sqrt(s / Math.max(1, b - a));
}
const sorted = Float32Array.from(vals).sort();
const ref = sorted[Math.floor(0.95 * (sorted.length - 1))] || 1;
for (let i = 0; i < n; i++) vals[i] = Math.min(1, vals[i] / ref);
const sm = new Float32Array(n);                        // 3-frame smoothing against mouth flicker
for (let i = 0; i < n; i++) sm[i] = 0.25 * (vals[i - 1] ?? vals[i]) + 0.5 * vals[i] + 0.25 * (vals[i + 1] ?? vals[i]);

// ---- gaps (pauses >= 0.6s) ----
const gaps = []; let st = -1;
for (let i = 0; i < n; i++) {
  if (sm[i] < 0.04 && st < 0) st = i;
  else if (sm[i] >= 0.04 && st >= 0) {if ((i - st) / fps >= 0.6) gaps.push({startFrame: st, endFrame: i}); st = -1;}
}
if (st >= 0 && (n - st) / fps >= 0.6) gaps.push({startFrame: st, endFrame: n});

mkdirSync(out, {recursive: true});
writeFileSync(join(out, 'timing.json'), JSON.stringify({fps, totalFrames, durationSec: +dur.toFixed(2), cues}, null, 1));
writeFileSync(join(out, 'amplitude.json'), JSON.stringify({fps, values: Array.from(sm, (v) => +v.toFixed(3))}));
writeFileSync(join(out, 'gaps.json'), JSON.stringify(gaps));

const speakers = [...new Set(cues.map((c) => c.speaker))];
console.log(`cues=${cues.length} speakers=${JSON.stringify(speakers)} duration=${dur.toFixed(1)}s (${(dur / 60).toFixed(1)} min) totalFrames=${totalFrames} gaps=${gaps.length}`);
if (cues.length && cues[cues.length - 1].endFrame > totalFrames) console.warn('WARNING: SRT runs longer than the voice file. Check that they match.');
const ov = cues.filter((c, i) => i && c.startFrame < cues[i - 1].endFrame).length;
if (ov) console.warn(`WARNING: ${ov} overlapping cues in SRT.`);
