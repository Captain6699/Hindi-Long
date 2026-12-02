import {staticFile, continueRender, delayRender} from 'remotion';
import {FONT_BUBBLE_FILE, FONT_DISPLAY_FILE} from '../config';

const load = (family: string, file: string) => {
  const handle = delayRender('load-font-' + family);
  new FontFace(family, `url(${staticFile('fonts/' + file)})`)
    .load()
    .then((f) => { (document.fonts as any).add(f); continueRender(handle); })
    .catch((e) => { console.error('Font load failed', file, e); continueRender(handle); });
};
load('KakaBubble', FONT_BUBBLE_FILE);
load('KakaDisplay', FONT_DISPLAY_FILE);
