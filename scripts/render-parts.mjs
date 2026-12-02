#!/usr/bin/env node
// Render in ~2-minute chunks, then join. Node + Remotion's bundled ffmpeg only.
import {spawnSync} from 'node:child_process';
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
const sh = process.platform === 'win32';
const run = (args) => { const r = spawnSync('npx', ['remotion', ...args], {stdio:'inherit', shell: sh}); if (r.status) process.exit(r.status); };
const timing = JSON.parse(readFileSync('src/data/timing.json', 'utf8'));
const total = timing.totalFrames, chunk = 30 * 120; let list = '';
mkdirSync('out', {recursive: true});
for (let s = 0, i = 0; s < total; s += chunk, i++) {
  const e = Math.min(s + chunk - 1, total - 1);
  run(['render', 'src/index.ts', 'Main', `out/part${i}.mp4`, '--codec=h264', '--crf=18', '--image-format=jpeg', '--jpeg-quality=92', `--frames=${s}-${e}`]);
  list += `file 'part${i}.mp4'\n`;
}
writeFileSync('out/list.txt', list);
run(['ffmpeg', '-y', '-f', 'concat', '-safe', '0', '-i', 'out/list.txt', '-c', 'copy', 'out/video.mp4']);
