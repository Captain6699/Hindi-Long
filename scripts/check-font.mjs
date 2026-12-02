#!/usr/bin/env node
/**
 * check-font.mjs : is this a Unicode Devanagari font, and does it cover the text we will show?  (Node only, offline)
 * Needs: npm i -D fontkit   (done by the project's package.json)
 * Usage: node scripts/check-font.mjs --font public/fonts/5surendra.ttf --srt public/subtitles.srt [--script script.txt]
 * Exit code 1 if the font looks like a legacy (non-Unicode, Kruti Dev style) font or characters are missing.
 */
import {readFileSync} from 'node:fs';
import * as fontkit from 'fontkit';

const arg = (k) => {const i = process.argv.indexOf('--' + k); return i > -1 ? process.argv[i + 1] : undefined;};
const fontPath = arg('font');
if (!fontPath) {console.error('Usage: node scripts/check-font.mjs --font <file.ttf> [--srt file.srt] [--script file.txt]'); process.exit(1);}
let font = fontkit.openSync(fontPath);
if (font.fonts) font = font.fonts[0];
const has = (cp) => font.hasGlyphForCodePoint(cp);

let deva = 0; for (let cp = 0x900; cp <= 0x97f; cp++) if (has(cp)) deva++;
console.log(`font: ${font.fullName || font.familyName}   Devanagari codepoints (U+0900-097F): ${deva}/128`);
const legacy = deva < 40;
if (legacy) {
  console.log('RESULT: NOT a Unicode Devanagari font (looks like a legacy ASCII-mapped font, Kruti Dev style).');
  console.log('  Unicode Hindi text will not render with it. Ask the user for the Unicode version, or pick a similar Unicode font.');
}
let text = '';
for (const k of ['srt', 'script']) {const p = arg(k); if (p) text += readFileSync(p, 'utf8');}
text = text.replace(/^\d+\s*\n\d\d:\d\d:\d\d[,.]\d+ --> .*\n/gm, '');
const used = [...new Set([...text].filter((c) => !/\s/.test(c)))];
const missing = used.filter((c) => !has(c.codePointAt(0)));
if (text) {
  console.log(`distinct characters used: ${used.length}   missing from font: ${missing.length}`);
  if (missing.length) console.log('missing: ' + missing.map((c) => `${c}(U+${c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')})`).join(' '));
}
const key = [...'।॥़्ंँःऽ₹०१२३४५६७८९?!,.-–—“”‘’…'];
const mk = key.filter((c) => !has(c.codePointAt(0)));
console.log('key punctuation/signs missing: ' + (mk.length ? mk.join(' ') : 'none'));
process.exit(legacy || missing.length ? 1 : 0);
