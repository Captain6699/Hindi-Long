import React from 'react';
import {spring, interpolate, staticFile} from 'remotion';
import {BUBBLE_BG, BUBBLE_LINE, FONT_BUBBLE, FONT_DISPLAY, INK, RED, AMBER, W, H} from '../config';
import {rng} from '../lib/rng';

// ---------- Grade ----------
export type GradeName = 'day' | 'golden' | 'night' | 'interior' | 'tension' | 'flash' | 'clinic' | 'dawn';
const GRADES: Record<GradeName, {filter: string; tone: string; blend: React.CSSProperties['mixBlendMode']; op: number}> = {
  day:      {filter: 'contrast(1.05) saturate(1.1) sepia(0.15)', tone: '#F2B35E', blend: 'soft-light', op: 0.12},
  golden:   {filter: 'contrast(1.1) saturate(1.2) sepia(0.25)', tone: '#E8903A', blend: 'soft-light', op: 0.2},
  night:    {filter: 'brightness(0.78) contrast(1.15) saturate(0.9)', tone: '#14213D', blend: 'multiply', op: 0.3},
  interior: {filter: 'brightness(0.9) contrast(1.1) sepia(0.2)', tone: '#3B2A1E', blend: 'soft-light', op: 0.25},
  tension:  {filter: 'brightness(0.72) contrast(1.2) saturate(0.7)', tone: '#1B2A41', blend: 'multiply', op: 0.3},
  flash:    {filter: 'sepia(0.5) saturate(0.7) contrast(0.95)', tone: '#C9A66B', blend: 'soft-light', op: 0.2},
  clinic:   {filter: 'saturate(0.85) contrast(1.05)', tone: '#A7C7C4', blend: 'soft-light', op: 0.1},
  dawn:     {filter: 'contrast(1.05) saturate(1.05) sepia(0.12)', tone: '#C6D6E8', blend: 'soft-light', op: 0.12},
};
export const gradeFilter = (g: GradeName) => GRADES[g].filter;
export const GradeOverlay: React.FC<{g: GradeName; f: number; bloom?: boolean}> = ({g, f, bloom}) => {
  const p = GRADES[g];
  return (<>
    <div style={{position: 'absolute', inset: 0, background: p.tone, mixBlendMode: p.blend, opacity: p.op}} />
    {bloom && <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 70% 30%, rgba(255,214,150,0.28), transparent 55%)', mixBlendMode: 'screen'}} />}
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.45) 100%)'}} />
    <div style={{position: 'absolute', inset: 0, backgroundImage: `url(${staticFile('grain/g' + (Math.floor(f / 2) % 4) + '.png')})`, backgroundSize: '256px 256px', opacity: 0.06, mixBlendMode: 'overlay'}} />
  </>);
};

// ---------- Fx ----------
export type FxName = 'dust' | 'rays' | 'fireflies' | 'birds' | 'leaves';
export const Fx: React.FC<{kinds: FxName[]; f: number}> = ({kinds, f}) => (
  <svg width={W} height={H} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
    {kinds.includes('dust') && (() => { const r = rng(5); return Array.from({length: 16}).map((_, i) => { const x0 = r() * W, y0 = r() * H, sp = 0.2 + r() * 0.5; return <circle key={i} cx={(x0 + f * sp + Math.sin(f / 40 + i) * 20) % W} cy={(y0 - f * sp * 0.4 + H * 4) % H} r={1.6 + r() * 2.2} fill="#FFF3C8" opacity={0.28 + 0.2 * Math.sin(f / 20 + i)} />; }); })()}
    {kinds.includes('rays') && <g style={{mixBlendMode: 'screen'}} opacity={0.2 + 0.03 * Math.sin(f / 40)}>{[0, 1, 2].map((i) => <path key={i} d={`M${1100 + i * 140},0 L${1250 + i * 140},0 L${520 + i * 140},${H} L${300 + i * 140},${H}Z`} fill="#FFF3C0" />)}</g>}
    {kinds.includes('fireflies') && (() => { const r = rng(11); return Array.from({length: 14}).map((_, i) => { const x0 = r() * W, y0 = 300 + r() * 600; return <circle key={i} cx={x0 + Math.sin(f / 50 + i * 2) * 60} cy={y0 + Math.cos(f / 44 + i) * 40} r={3.2} fill="#FFE27A" opacity={0.4 + 0.6 * Math.abs(Math.sin(f / 18 + i))} />; }); })()}
    {kinds.includes('birds') && [0, 1, 2, 3].map((i) => { const x = ((f * 2.2 + i * 200) % (W + 300)) - 150, y = 200 + i * 40 + Math.sin(f / 14 + i) * 10; return <path key={i} d={`M${x - 18},${y} q9,-10 18,0 q9,-10 18,0`} fill="none" stroke={INK} strokeWidth={3.4} strokeLinecap="round" opacity={0.7} />; })}
    {kinds.includes('leaves') && (() => { const r = rng(21); return Array.from({length: 6}).map((_, i) => { const x0 = r() * W; return <ellipse key={i} cx={(x0 + Math.sin(f / 30 + i) * 80)} cy={((f * (1 + r()) * 1.4 + i * 200) % (H + 60)) - 30} rx={12} ry={6} fill="#C48A3A" transform={`rotate(${f * 3 + i * 40} ${x0} 300)`} opacity={0.7} />; }); })()}
  </svg>
);

// ---------- Emote ----------
export type EmoteKind = 'q' | 'ex' | 'dots' | 'anger' | 'sweat' | 'bulb' | 'zzz' | 'sound';
export const Emote: React.FC<{k: EmoteKind; x: number; y: number; lf: number; at: number; dur: number}> = ({k, x, y, lf, at, dur}) => {
  const t = lf - at; if (t < 0 || t > dur) return null;
  const s = spring({frame: t, fps: 30, config: {damping: 9, stiffness: 220}, durationInFrames: 10});
  const out = interpolate(t, [dur - 6, dur], [1, 0], {extrapolateLeft: 'clamp'});
  const wob = Math.sin(t / 3) * 3;
  const st = {transform: `translate(${x}px,${y}px) scale(${s}) rotate(${wob}deg)`, opacity: out, position: 'absolute' as const, left: 0, top: 0};
  const txt = (c: string, ch: string) => <div style={{...st, fontFamily: FONT_DISPLAY, fontSize: 150, color: c, WebkitTextStroke: `6px ${INK}`, paintOrder: 'stroke fill', lineHeight: 1}}>{ch}</div>;
  switch (k) {
    case 'q': return txt('#F4D35E', '?');
    case 'ex': return txt('#F25C54', '!');
    case 'dots': return txt('#F4F0E4', '...');
    case 'zzz': return txt('#BFD4F2', 'Zzz');
    case 'anger': return <svg width={120} height={120} style={st}><g stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round"><path d="M20,40 q20,-4 24,-24 M100,40 q-20,-4 -24,-24 M20,80 q20,4 24,24 M100,80 q-20,4 -24,24" stroke="#E8393A" /></g></svg>;
    case 'sweat': return <svg width={80} height={110} style={st}><path d="M40,6 C10,50 10,86 40,98 C70,86 70,50 40,6Z" fill="#8FD0F0" stroke={INK} strokeWidth={5} /></svg>;
    case 'bulb': return <svg width={110} height={140} style={st}><circle cx={55} cy={55} r={38} fill="#FFE27A" stroke={INK} strokeWidth={6} /><rect x={38} y={92} width={34} height={26} rx={6} fill="#C3C9D1" stroke={INK} strokeWidth={5} /></svg>;
    case 'sound': return <svg width={200} height={200} style={{...st, left: -100, top: -100}}>{[0, 1, 2].map((i) => <circle key={i} cx={100} cy={100} r={30 + ((t * 3 + i * 22) % 66)} fill="none" stroke="#fff" strokeWidth={5} opacity={1 - ((t * 3 + i * 22) % 66) / 66} />)}</svg>;
  }
};

// ---------- Speech bubble (pages) ----------
export const paginate = (text: string, maxLine = 24, maxLines = 2): string[][] => {
  // returns pages; each page = array of lines
  const words = text.replace(/\s+/g, ' ').trim().split(' ');
  const lines: string[] = []; let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > maxLine && cur) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
  }
  if (cur) lines.push(cur);
  const pages: string[][] = [];
  for (let i = 0; i < lines.length; i += maxLines) pages.push(lines.slice(i, i + maxLines));
  return pages;
};
export const SpeechBubble: React.FC<{lines: string[]; x: number; y: number; tail: boolean; f0: number; f1: number; lf: number; loud?: boolean}> = ({lines, x, y, tail, f0, f1, lf, loud}) => {
  const t = lf - (f0 - 2);
  if (t < 0 || lf > f1 + 10) return null;
  const s = spring({frame: t, fps: 30, config: {damping: 14, stiffness: 180}, durationInFrames: 6});
  const out = interpolate(lf, [f1, f1 + 8], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const cx = Math.max(300, Math.min(W - 300, x));
  const tailX = Math.max(-120, Math.min(120, x - cx));
  return (
    <div style={{position: 'absolute', left: cx, top: y, transform: `translate(-50%,-100%) scale(${0.85 + 0.15 * s})`, transformOrigin: '50% 100%', opacity: s * out, background: BUBBLE_BG, border: `4px solid ${BUBBLE_LINE}`, borderRadius: 30, padding: '12px 34px 16px', fontFamily: FONT_BUBBLE, fontSize: loud ? 56 : 52, lineHeight: 1.42, color: INK, textAlign: 'center', whiteSpace: 'pre-line', boxShadow: '0 6px 0 rgba(0,0,0,0.15)', maxWidth: 1000, WebkitTextStroke: '0.6px #2A1A14'}}>
      {lines.join('\n')}
      {tail && <div style={{position: 'absolute', left: `calc(50% + ${tailX}px - 16px)`, bottom: -26, width: 0, height: 0, borderLeft: '16px solid transparent', borderRight: '16px solid transparent', borderTop: `28px solid ${BUBBLE_LINE}`}} />}
      {tail && <div style={{position: 'absolute', left: `calc(50% + ${tailX}px - 12px)`, bottom: -18, width: 0, height: 0, borderLeft: '12px solid transparent', borderRight: '12px solid transparent', borderTop: `22px solid ${BUBBLE_BG}`}} />}
    </div>
  );
};

// ---------- Kinetic caption ----------
export type CaptionSpec = {t: string; a: number; b: number; c?: 'red' | 'amber' | 'white'; y?: number; x?: number; size?: number; style?: 'pop' | 'stamp' | 'rise'};
export const Caption: React.FC<{spec: CaptionSpec; lf: number; f0: number}> = ({spec, lf, f0}) => {
  const a = Math.round((spec.a * 30) - f0), b = Math.round((spec.b * 30) - f0);
  if (lf < a || lf > b + 8) return null;
  const t = lf - a;
  const s = spring({frame: t, fps: 30, config: {damping: spec.style === 'stamp' ? 7 : 12, stiffness: spec.style === 'stamp' ? 260 : 170}, durationInFrames: 12});
  const out = interpolate(lf, [b, b + 8], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const col = spec.c === 'red' ? '#FF5A48' : spec.c === 'amber' ? '#FFC93C' : '#F2F2F2';
  const sc = spec.style === 'stamp' ? 2.2 - 1.2 * s : 0.7 + 0.3 * s;
  const ty = spec.style === 'rise' ? (1 - s) * 40 : 0;
  return (
    <div style={{position: 'absolute', left: spec.x ?? W / 2, top: spec.y ?? 800, transform: `translate(-50%,-50%) translateY(${ty}px) scale(${sc}) rotate(${spec.style === 'stamp' ? -4 : 0}deg)`, opacity: Math.min(1, s * 1.4) * out, fontFamily: FONT_DISPLAY, fontSize: spec.size ?? 110, color: col, whiteSpace: 'nowrap', letterSpacing: 0, textShadow: '0 6px 0 rgba(0,0,0,0.55), 0 0 30px rgba(0,0,0,0.5)', WebkitTextStroke: `3px #1a0f0b`, paintOrder: 'stroke fill'}}>
      {spec.t}
    </div>
  );
};

// ---------- Time card ----------
export const TimeCard: React.FC<{text: string; a: number; b: number; lf: number; f0: number}> = ({text, a, b, lf, f0}) => {
  const fa = Math.round(a * 30 - f0), fb = Math.round(b * 30 - f0);
  if (lf < fa || lf > fb + 10) return null;
  const chars = Math.min(text.length, Math.floor((lf - fa) / 2) + 1);
  const out = interpolate(lf, [fb, fb + 10], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const up = interpolate(lf - fa, [0, 12], [18, 0], {extrapolateRight: 'clamp'});
  return <div style={{position: 'absolute', left: 70, bottom: 70, transform: `translateY(${up}px)`, opacity: out, fontFamily: FONT_BUBBLE, fontSize: 56, color: '#FBF6EA', background: 'rgba(20,12,8,0.62)', padding: '8px 26px 12px', borderLeft: `8px solid ${AMBER}`, borderRadius: 6, textShadow: '0 2px 0 rgba(0,0,0,.4)'}}>{text.slice(0, chars)}</div>;
};

// ---------- Chapter card (title over a darkened scene) ----------
export const ChapterCard: React.FC<{n: string; title: string; lf: number; dur?: number}> = ({n, title, lf, dur = 84}) => {
  if (lf > dur + 14) return null;
  const inn = interpolate(lf, [0, 14], [0, 1], {extrapolateRight: 'clamp'});
  const out = interpolate(lf, [dur, dur + 14], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const up = interpolate(lf, [0, 20], [30, 0], {extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', inset: 0, background: `rgba(0,0,0,${0.62 * Math.min(inn, out)})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: Math.min(inn, out) > 0 ? 1 : 0}}>
      <div style={{fontFamily: FONT_BUBBLE, fontSize: 52, color: AMBER, opacity: inn * out, transform: `translateY(${up}px)`}}>{n}</div>
      <div style={{fontFamily: FONT_DISPLAY, fontSize: 170, color: '#FBF6EA', opacity: inn * out, transform: `translateY(${up}px)`, textShadow: '0 8px 0 rgba(0,0,0,.5)', letterSpacing: 0}}>{title}</div>
      <div style={{width: 340 * inn, height: 6, background: RED, marginTop: 10, opacity: out}} />
    </div>
  );
};

// ---------- UI motion graphics ----------
export const UiCard: React.FC<{k: 'subscribe' | 'share'; a: number; b: number; lf: number; f0: number}> = ({k, a, b, lf, f0}) => {
  const fa = Math.round(a * 30 - f0), fb = Math.round(b * 30 - f0);
  if (lf < fa || lf > fb + 10) return null;
  const t = lf - fa;
  const s = spring({frame: t, fps: 30, config: {damping: 11, stiffness: 160}, durationInFrames: 14});
  const out = interpolate(lf, [fb, fb + 10], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const press = t > 52 && t < 64 ? 0.93 : 1; // tap
  const label = k === 'subscribe' ? 'जुड़ जाइए' : 'भेज दीजिए';
  const bg = k === 'subscribe' ? '#E5322D' : '#2F8F5A';
  return (
    <div style={{position: 'absolute', right: 150, top: 560, transform: `scale(${s * press})`, opacity: s * out, transformOrigin: '50% 50%'}}>
      <div style={{background: bg, color: '#fff', fontFamily: FONT_DISPLAY, fontSize: 92, padding: '10px 54px 18px', borderRadius: 24, border: `6px solid ${INK}`, boxShadow: '0 10px 0 rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', gap: 24}}>
        {k === 'subscribe' ? <svg width={80} height={80} viewBox="0 0 80 80"><path d="M40,6 q-22,4 -22,28 v20 l-10,12 h64 l-10,-12 v-20 q0,-24 -22,-28z" fill="#FFE27A" stroke={INK} strokeWidth={5} /><circle cx={40} cy={72} r={7} fill="#FFE27A" stroke={INK} strokeWidth={4} /></svg>
          : <svg width={80} height={80} viewBox="0 0 80 80"><path d="M8,44 L72,10 L52,70 L38,48 Z M38,48 L72,10" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" /></svg>}
        {label}
      </div>
      <svg width={90} height={110} style={{position: 'absolute', right: -20, bottom: -70, transform: `translate(${(1 - Math.min(1, t / 40)) * 60}px,${(1 - Math.min(1, t / 40)) * 60}px)`}}><path d="M30,6 v52 l-14,-12 l-8,8 l28,34 h30 l12,-40 l-26,-4 v-38z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" /></svg>
    </div>
  );
};
