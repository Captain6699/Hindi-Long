#!/usr/bin/env node
// Split out/video.mp4 into binary parts (default 28,000,000 bytes) + SHA-256 + Windows join.bat
import {openSync, readSync, closeSync, statSync, writeFileSync, mkdirSync, createReadStream} from 'node:fs';
import {createHash} from 'node:crypto';
import {join, basename} from 'node:path';
const src = process.argv[2] || 'out/video.mp4';
const outDir = process.argv[3] || 'out/parts';
const size = Number(process.env.PART_BYTES || 28_000_000);
mkdirSync(outDir, {recursive: true});
const total = statSync(src).size, name = basename(src);
const fd = openSync(src, 'r'); const parts = [];
const buf = Buffer.allocUnsafe(1 << 20);
for (let off = 0, i = 1; off < total; i++) {
  const pn = `${name}.part${String(i).padStart(3, '0')}`; const pfd = openSync(join(outDir, pn), 'w');
  let left = Math.min(size, total - off), w = 0;
  while (left > 0) { const n = readSync(fd, buf, 0, Math.min(buf.length, left), off + w); if (!n) break; writeFileSync(pfd, buf.subarray(0, n)); w += n; left -= n; }
  closeSync(pfd); parts.push(pn); off += w;
}
closeSync(fd);
const h = createHash('sha256'); await new Promise((r, j) => createReadStream(src).on('data', (d) => h.update(d)).on('end', r).on('error', j));
const sha = h.digest('hex');
writeFileSync(join(outDir, 'sha256.txt'), `${sha}  ${name}\n`);
const bat = ['@echo off', 'cd /d "%~dp0"', `copy /b ${parts.join(' + ')} "${name}"`, `echo.`, `echo SHA-256 (computed):`, `certutil -hashfile "${name}" SHA256`, `echo SHA-256 (expected):`, `echo ${sha}`, 'pause'].join('\r\n') + '\r\n';
writeFileSync(join(outDir, 'join.bat'), bat);
console.log(`${parts.length} parts, ${total} bytes, sha256=${sha}`);
