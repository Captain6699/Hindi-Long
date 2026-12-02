import React from 'react';
import {INK} from '../config';
import {LOOKS, Look} from './looks';
import amp from '../data/amplitude.json';
import {hash} from '../lib/rng';

// ---- poses: [upperL, foreL, upperR, foreR] degrees, 0 = straight down, positive = outward, negative = across the body
export type PoseName = 'idle' | 'point' | 'wave' | 'shock' | 'cheer' | 'sad' | 'think' | 'hold' | 'shrug' | 'tablehit' | 'namaste' | 'facehands' | 'hips' | 'bless' | 'give' | 'carry' | 'bow';
const POSES: Record<PoseName, [number, number, number, number]> = {
  idle: [7, 5, 7, 5], point: [7, 5, 92, 90], wave: [7, 5, 150, 172], shock: [140, 165, 140, 165], cheer: [165, 178, 165, 178],
  sad: [3, -2, 3, -2], think: [7, 5, 24, -150], hold: [26, -70, 26, -70], shrug: [72, 112, 72, 112], tablehit: [100, 60, 100, 60],
  namaste: [22, -148, 22, -148], facehands: [128, -150, 128, -150], hips: [58, -38, 58, -38], bless: [7, 5, 125, 152],
  give: [7, 5, 62, 92], carry: [10, -30, 10, -30], bow: [4, 0, 4, 0],
};
export type Expr = 'neutral' | 'happy' | 'tender' | 'worried' | 'sad' | 'cry' | 'angry' | 'shock' | 'smug';
export type PoseKey = PoseName | Array<[number, PoseName]>; // keyframes: [localFrame, pose]

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const poseAt = (p: PoseKey, f: number): number[] => {
  if (typeof p === 'string') return POSES[p];
  let cur = POSES[p[0][1]];
  for (let i = 0; i < p.length; i++) {
    const [t0, n] = p[i]; const tgt = POSES[n];
    if (f < t0) break;
    const prev = i === 0 ? tgt : POSES[p[i - 1][1]];
    const k = Math.min(1, (f - t0) / 8); const e = k * k * (3 - 2 * k);
    cur = prev.map((v, j) => lerp(v, tgt[j], e)) as [number, number, number, number];
  }
  return cur;
};

const dirv = (side: -1 | 1, deg: number, len: number): [number, number] => {
  const r = (deg * Math.PI) / 180; return [side * Math.sin(r) * len, Math.cos(r) * len];
};

const SH_Y = -276, SHX = 41, HIP = -150, HY = -345;

const Face: React.FC<{look: Look; expr: Expr; mouth: number; blink: boolean; f: number}> = ({look, expr, mouth, blink, f}) => {
  const ink = INK;
  const eyeY = HY - 3, mY = HY + 24;
  const brow = (side: -1 | 1) => {
    const bx = side * 19; let y = eyeY - 17, tilt = 0;
    if (expr === 'worried' || expr === 'sad' || expr === 'cry') tilt = side * -14;      // inner ends up
    if (expr === 'angry') { tilt = side * 16; y += 4; }
    if (expr === 'shock') y -= 9;
    if (expr === 'happy' || expr === 'tender') y -= 2;
    if (expr === 'smug') { y += side === 1 ? -4 : 2; }
    return <line x1={bx - 9} y1={y - tilt / 3} x2={bx + 9} y2={y + tilt / 3} stroke={look.hair === '#E8E8EE' || look.hair === '#D5D8DE' ? '#8A8A92' : ink} strokeWidth={4} strokeLinecap="round" />;
  };
  const eye = (side: -1 | 1) => {
    const ex = side * 19;
    if (blink || expr === 'tender' || expr === 'cry') {
      const up = expr === 'tender' ? -7 : 5;
      return <path d={`M${ex - 8},${eyeY + 1} q8,${up} 16,0`} stroke={ink} strokeWidth={3.5} fill="none" strokeLinecap="round" />;
    }
    if (expr === 'shock') return <g><circle cx={ex} cy={eyeY} r={11.5} fill="#fff" stroke={ink} strokeWidth={3} /><circle cx={ex} cy={eyeY} r={4} fill={ink} /></g>;
    return <g><circle cx={ex} cy={eyeY} r={5.2} fill={ink} />{expr === 'smug' && <path d={`M${ex - 9},${eyeY - 4} h18`} stroke={ink} strokeWidth={4} strokeLinecap="round" />}</g>;
  };
  const dark = '#7A1F25';
  let m: React.ReactNode;
  if (mouth > 0 && expr !== 'shock') {
    const sh = [null, [6, 3], [8, 6], [9.5, 10]][mouth] as number[];
    m = <ellipse cx={0} cy={mY + 2} rx={sh[0]} ry={sh[1]} fill={dark} stroke={ink} strokeWidth={2.6} />;
  } else {
    switch (expr) {
      case 'happy': m = <path d={`M-14,${mY - 3} q14,20 28,0 z`} fill={dark} stroke={ink} strokeWidth={2.6} strokeLinejoin="round" />; break;
      case 'tender': m = <path d={`M-12,${mY} q12,10 24,0`} stroke={ink} strokeWidth={3.2} fill="none" strokeLinecap="round" />; break;
      case 'worried': m = <path d={`M-11,${mY + 2} q5.5,-6 11,0 t11,0`} stroke={ink} strokeWidth={3.2} fill="none" strokeLinecap="round" />; break;
      case 'sad': m = <path d={`M-11,${mY + 4} q11,-11 22,0`} stroke={ink} strokeWidth={3.4} fill="none" strokeLinecap="round" />; break;
      case 'cry': m = <path d={`M-12,${mY + 6} q12,-16 24,0 q-12,-5 -24,0z`} fill={dark} stroke={ink} strokeWidth={2.6} strokeLinejoin="round" />; break;
      case 'angry': m = <path d={`M-11,${mY + 2} h22`} stroke={ink} strokeWidth={3.6} strokeLinecap="round" />; break;
      case 'shock': m = <ellipse cx={0} cy={mY + 3} rx={7.5} ry={11} fill={dark} stroke={ink} strokeWidth={2.8} />; break;
      case 'smug': m = <path d={`M-11,${mY + 1} q10,8 22,-4`} stroke={ink} strokeWidth={3.2} fill="none" strokeLinecap="round" />; break;
      default: m = <path d={`M-9,${mY} q9,7 18,0`} stroke={ink} strokeWidth={3.2} fill="none" strokeLinecap="round" />;
    }
  }
  const blush = expr === 'happy' || expr === 'tender';
  const tearA = ((f * 3) % 40), tearB = ((f * 3 + 20) % 40);
  return (
    <g>
      {blush && <><ellipse cx={-33} cy={HY + 14} rx={9} ry={6} fill="#E8727A" opacity={0.45} /><ellipse cx={33} cy={HY + 14} rx={9} ry={6} fill="#E8727A" opacity={0.45} /></>}
      {look.wrinkles && <><path d={`M-40,${HY + 6} q4,8 0,16`} stroke="#7A5033" strokeWidth={2} fill="none" opacity={0.6} /><path d={`M40,${HY + 6} q-4,8 0,16`} stroke="#7A5033" strokeWidth={2} fill="none" opacity={0.6} /></>}
      {brow(-1)}{brow(1)}{eye(-1)}{eye(1)}
      {look.glasses && <g fill="rgba(255,255,255,0.12)" stroke={ink} strokeWidth={3.2}><circle cx={-19} cy={eyeY} r={16} /><circle cx={19} cy={eyeY} r={16} /><path d={`M-3,${eyeY} h6`} fill="none" /></g>}
      {look.moustache && <path d={`M-20,${mY - 9} q20,-14 40,0 q-6,10 -20,3 q-14,7 -20,-3z`} fill={look.moustache} stroke={ink} strokeWidth={2.4} strokeLinejoin="round" />}
      {look.whiteMoustache && <path d={`M-18,${mY - 8} q18,-12 36,0 q-6,9 -18,2 q-12,7 -18,-2z`} fill="#D5D8DE" stroke="#8A8A92" strokeWidth={2} />}
      {m}
      {expr === 'cry' && <>
        <path d={`M-24,${eyeY + 7} q-6,${20 + tearA * 0.5} -2,${40 + tearA * 0.6}`} stroke="#6FB6E8" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.9} />
        <path d={`M24,${eyeY + 7} q6,${20 + tearB * 0.5} 2,${40 + tearB * 0.6}`} stroke="#6FB6E8" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.9} />
      </>}
    </g>
  );
};

const HairBack: React.FC<{look: Look}> = ({look}) => {
  const h = look.hair ?? '#1E1613';
  if (look.hairStyle === 'long') return <path d={`M-56,${HY - 6} q-8,70 4,110 h104 q12,-40 4,-110 z`} fill={h} stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
  if (look.hairStyle === 'ponytail') return <path d={`M44,${HY - 30} q40,20 30,90 q-6,26 -22,34 q4,-40 -10,-70 z`} fill={h} stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
  return null;
};
const HairFront: React.FC<{look: Look}> = ({look}) => {
  const h = look.hair ?? '#1E1613';
  const cap = `M-50,${HY - 12} A50,50 0 0 1 50,${HY - 12} Q32,${HY - 30} 0,${HY - 27} Q-32,${HY - 30} -50,${HY - 12} Z`;
  const out: React.ReactNode[] = [];
  if (look.headwear === 'pagdi') {
    const c = look.headColor!;
    out.push(<g key="pagdi"><path d={`M-54,${HY - 14} Q-60,${HY - 64} 0,${HY - 72} Q62,${HY - 66} 54,${HY - 14} Q30,${HY - 30} 0,${HY - 27} Q-30,${HY - 30} -54,${HY - 14} Z`} fill={c} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
      <path d={`M-48,${HY - 30} Q0,${HY - 52} 50,${HY - 38}`} stroke="#00000033" strokeWidth={3} fill="none" /><path d={`M-40,${HY - 50} Q0,${HY - 66} 44,${HY - 54}`} stroke="#00000033" strokeWidth={3} fill="none" />
      <path d={`M40,${HY - 60} q26,-6 30,18 q-14,-8 -26,2z`} fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" /></g>);
  } else if (look.headwear === 'dadiwrap') {
    out.push(<g key="dw"><circle cx={0} cy={HY - 66} r={15} fill={look.headColor2} stroke={INK} strokeWidth={4} />
      <path d={`M-54,${HY - 8} Q-56,${HY - 62} 0,${HY - 62} Q56,${HY - 62} 54,${HY - 8} Q30,${HY - 26} 0,${HY - 24} Q-30,${HY - 26} -54,${HY - 8} Z`} fill={look.headColor} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
      <path d={`M-42,${HY - 22} Q0,${HY - 40} 42,${HY - 22} Q30,${HY - 30} 0,${HY - 28} Q-30,${HY - 30} -42,${HY - 22}z`} fill={look.headColor2} stroke={INK} strokeWidth={3} /></g>);
  } else if (look.hairStyle === 'bun') {
    out.push(<g key="bun"><circle cx={0} cy={HY - 66} r={16} fill={h} stroke={INK} strokeWidth={4} /><path d={cap} fill={h} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" /></g>);
  } else if (look.hairStyle === 'white') {
    out.push(<path key="w" d={cap} fill={h} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />);
  } else if (look.hairStyle === 'long' || look.hairStyle === 'ponytail') {
    out.push(<path key="l" d={`M-52,${HY - 4} A52,52 0 0 1 52,${HY - 4} Q34,${HY - 24} 0,${HY - 22} Q-34,${HY - 24} -52,${HY - 4} Z`} fill={h} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />);
  } else if (look.hairStyle !== 'none') {
    out.push(<g key="c"><path d={cap} fill={h} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" /><path d={`M-24,${HY - 36} q22,-14 48,-4`} stroke="#ffffff44" strokeWidth={4} fill="none" strokeLinecap="round" /></g>);
  }
  if (look.sindoor) out.push(<line key="s" x1={0} y1={HY - 28} x2={0} y2={HY - 54} stroke="#D8283A" strokeWidth={5} strokeLinecap="round" />);
  if (look.bindi) out.push(<circle key="b" cx={0} cy={HY - 22} r={4} fill="#D8283A" />);
  return <>{out}</>;
};

const Body: React.FC<{look: Look}> = ({look}) => {
  const L = look, o = {stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round' as const};
  const torsoBottom = L.topStyle === 'kurta' || L.topStyle === 'coat' || L.topStyle === 'hoodie' ? HIP + 36 : HIP + 6;
  const torso = `M-44,${SH_Y + 8} Q-46,${SH_Y - 12} -22,${SH_Y - 14} L22,${SH_Y - 14} Q46,${SH_Y - 12} 44,${SH_Y + 8} L42,${torsoBottom} L-42,${torsoBottom} Z`;
  return (
    <g>
      {/* neck */}
      <rect x={-12} y={SH_Y - 34} width={24} height={26} fill={L.skin} {...o} />
      {/* bottoms */}
      {L.bottom === 'pants' && <g><path d={`M-38,${HIP} L-6,${HIP} L-10,-14 L-34,-14 Z`} fill={L.bottomColor} {...o} /><path d={`M6,${HIP} L38,${HIP} L34,-14 L10,-14 Z`} fill={L.bottomColor} {...o} /><ellipse cx={-24} cy={-6} rx={17} ry={8} fill={INK} /><ellipse cx={24} cy={-6} rx={17} ry={8} fill={INK} /></g>}
      {L.bottom === 'dhoti' && <g><path d={`M-46,${HIP - 4} L46,${HIP - 4} L52,-16 L-52,-16 Z`} fill={L.bottomColor} {...o} />{[-30, -14, 2, 18, 34].map((x) => <line key={x} x1={x} y1={HIP + 6} x2={x * 1.1} y2={-22} stroke="#9a948a" strokeWidth={2} opacity={0.6} />)}<ellipse cx={-22} cy={-8} rx={17} ry={8} fill={INK} /><ellipse cx={22} cy={-8} rx={17} ry={8} fill={INK} /></g>}
      {L.bottom === 'lungi' && <g><path d={`M-44,${HIP} L44,${HIP} L48,-16 L-48,-16 Z`} fill={L.bottomColor} {...o} />{[-24, -4, 16, 36].map((x) => <line key={x} x1={x} y1={HIP + 4} x2={x} y2={-20} stroke="#ffffff33" strokeWidth={3} />)}{[-90, -60, -40].map((y) => <line key={y} x1={-46} y1={y} x2={46} y2={y} stroke="#ffffff33" strokeWidth={3} />)}<ellipse cx={-20} cy={-8} rx={15} ry={8} fill={INK} /><ellipse cx={20} cy={-8} rx={15} ry={8} fill={INK} /></g>}
      {L.bottom === 'saree' && <g><path d={`M-44,${HIP - 10} L44,${HIP - 10} L56,-16 L-56,-16 Z`} fill={L.bottomColor} {...o} /><rect x={-56} y={-30} width={112} height={14} fill={L.hem ?? '#F0B642'} {...o} /><ellipse cx={-20} cy={-8} rx={15} ry={8} fill={INK} /><ellipse cx={20} cy={-8} rx={15} ry={8} fill={INK} /></g>}
      {L.bottom === 'skirt' && <g><path d={`M-40,${HIP - 6} L40,${HIP - 6} L50,-62 L-50,-62 Z`} fill={L.bottomColor} {...o} /><rect x={-26} y={-62} width={14} height={50} fill={L.skin} {...o} /><rect x={12} y={-62} width={14} height={50} fill={L.skin} {...o} /><ellipse cx={-19} cy={-6} rx={14} ry={7} fill={INK} /><ellipse cx={19} cy={-6} rx={14} ry={7} fill={INK} /></g>}
      {/* torso */}
      <path d={torso} fill={L.top} {...o} />
      {L.topStyle === 'kurta' && <g><line x1={0} y1={SH_Y - 14} x2={0} y2={HIP + 30} stroke={INK} strokeWidth={2.5} strokeDasharray="2 12" strokeLinecap="round" /><rect x={-9} y={SH_Y - 14} width={18} height={9} fill={L.top} stroke={INK} strokeWidth={3} /></g>}
      {L.topStyle === 'vest' && <g><path d={`M-22,${SH_Y - 14} L0,${SH_Y + 30} L22,${SH_Y - 14}`} fill={L.topAccent ?? '#fff'} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />{[0, 22, 44, 66].map((y) => <circle key={y} cx={0} cy={SH_Y + 40 + y} r={2.6} fill={INK} />)}</g>}
      {L.topStyle === 'shirt' && <g><path d={`M-18,${SH_Y - 14} L0,${SH_Y + 14} L18,${SH_Y - 14}`} fill="#ffffff" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />{L.tie && <path d={`M0,${SH_Y + 10} l-6,10 l6,34 l6,-34z`} fill={L.tie} stroke={INK} strokeWidth={3} strokeLinejoin="round" />}</g>}
      {L.topStyle === 'hoodie' && <g><path d={`M-26,${SH_Y - 14} Q0,${SH_Y + 12} 26,${SH_Y - 14}`} fill="none" stroke={INK} strokeWidth={4} /><rect x={-28} y={SH_Y + 70} width={56} height={30} rx={10} fill="none" stroke={INK} strokeWidth={3.5} /></g>}
      {L.topStyle === 'coat' && <g><path d={`M-14,${SH_Y - 14} L0,${SH_Y + 8} L14,${SH_Y - 14} L14,${HIP + 36} L-14,${HIP + 36}Z`} fill={L.topAccent} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" /><line x1={-24} y1={SH_Y - 14} x2={-14} y2={HIP + 36} stroke={INK} strokeWidth={3} /><line x1={24} y1={SH_Y - 14} x2={14} y2={HIP + 36} stroke={INK} strokeWidth={3} />{L.steth && <path d={`M-18,${SH_Y - 12} q-4,50 18,56 q22,-6 18,-56`} stroke="#555" strokeWidth={4} fill="none" />}</g>}
      {L.topStyle === 'saree' && <g><path d={`M-44,${SH_Y + 8} Q-46,${SH_Y - 12} -22,${SH_Y - 14} L22,${SH_Y - 14} Q46,${SH_Y - 12} 44,${SH_Y + 8} L40,${SH_Y + 40} L-40,${SH_Y + 40} Z`} fill={L.topAccent} {...o} /></g>}
      {L.sash && <path d={`M-30,${SH_Y - 12} L-10,${SH_Y - 12} L36,${HIP + 36} L12,${HIP + 36} Z`} fill={L.sash} stroke={INK} strokeWidth={4} strokeLinejoin="round" />}
      {L.gamchha && <g><rect x={-52} y={SH_Y - 18} width={26} height={80} rx={3} fill="#F2F2F0" stroke={INK} strokeWidth={3.5} />{[0, 16, 32, 48, 64].map((y) => <line key={y} x1={-52} y1={SH_Y - 8 + y} x2={-26} y2={SH_Y - 8 + y} stroke="#E0453A" strokeWidth={3.4} />)}{[-45, -37, -31].map((x) => <line key={x} x1={x} y1={SH_Y - 18} x2={x} y2={SH_Y + 62} stroke="#E0453A" strokeWidth={3.4} />)}</g>}
      {L.lanyard && <g><path d={`M-14,${SH_Y - 14} L0,${SH_Y + 40} L14,${SH_Y - 14}`} stroke="#D83A3A" strokeWidth={4} fill="none" /><rect x={-9} y={SH_Y + 38} width={18} height={24} rx={3} fill="#fff" stroke={INK} strokeWidth={3} /></g>}
    </g>
  );
};

const Arm: React.FC<{look: Look; side: -1 | 1; a: number; c: number}> = ({look, side, a, c}) => {
  const s: [number, number] = [side * SHX, SH_Y];
  const [dx1, dy1] = dirv(side, a, 62); const e: [number, number] = [s[0] + dx1, s[1] + dy1];
  const [dx2, dy2] = dirv(side, c, 56); const h: [number, number] = [e[0] + dx2, e[1] + dy2];
  const sl = look.sleeve === look.skin ? look.skin : look.sleeve;
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      <polyline points={`${s[0]},${s[1]} ${e[0]},${e[1]}`} stroke={INK} strokeWidth={21} />
      <polyline points={`${e[0]},${e[1]} ${h[0]},${h[1]}`} stroke={INK} strokeWidth={19} />
      <polyline points={`${s[0]},${s[1]} ${e[0]},${e[1]}`} stroke={sl} strokeWidth={13} />
      <polyline points={`${e[0]},${e[1]} ${h[0]},${h[1]}`} stroke={look.skin} strokeWidth={11} />
      <circle cx={h[0]} cy={h[1]} r={10} fill={look.skin} stroke={INK} strokeWidth={4.5} />
    </g>
  );
};

export type CharProps = {
  who: string; x: number; y?: number; scale?: number; flip?: boolean; pose?: PoseKey; expr?: Expr;
  speaking?: boolean; gf: number; lf: number; walk?: boolean; tilt?: number; opacity?: number; silhouette?: boolean; sit?: boolean; blur?: number;
};

const CharacterBase: React.FC<CharProps> = ({who, x, y = 930, scale = 1.5, flip, pose = 'idle', expr = 'neutral', speaking, gf, lf, walk, tilt = 0, opacity = 1, silhouette, sit, blur}) => {
  const look = LOOKS[who] ?? LOOKS.beta;
  const seed = hash(who) % 97;
  const sc = scale * (look.scale ?? 1);
  const breathe = Math.sin(((lf + seed) / 78) * Math.PI * 2) * 2.6;
  const sway = Math.sin(((lf + seed * 3) / 150) * Math.PI * 2) * 1.0;
  const blink = ((lf + seed * 7) % 118) < 4;
  // mouth
  let mouth = 0;
  if (speaking) {
    const step = Math.floor(gf / 2) * 2; const w = amp.values[Math.min(step, amp.values.length - 1)] ?? 0;
    mouth = w < 0.08 ? 0 : w < 0.3 ? 1 : w < 0.6 ? 2 : 3;
  }
  const bob = walk ? Math.abs(Math.sin((lf / 12) * Math.PI)) * -7 : 0;
  const swing = walk ? Math.sin((lf / 12) * Math.PI) : 0;
  let [aL, cL, aR, cR] = poseAt(pose, lf);
  if (walk) { aL = 22 * swing; cL = 22 * swing + 8; aR = -22 * swing; cR = -22 * swing + 8; }
  const bowing = pose === 'bow';
  const headTilt = tilt + (expr === 'sad' || expr === 'cry' ? -4 : 0) + sway + (speaking ? Math.sin(lf / 7) * 1.2 : 0);
  const headDrop = expr === 'sad' || expr === 'cry' ? 5 : 0;
  const legs = walk ? swing * 9 : 0;
  const sitDrop = sit ? 62 : 0;
  const filt = silhouette ? 'brightness(0.12)' : undefined;
  return (
    <g transform={`translate(${x},${y}) scale(${(flip ? -1 : 1) * sc},${sc})`} opacity={opacity} style={{filter: [filt, blur ? `blur(${blur}px)` : ''].filter(Boolean).join(' ') || undefined}}>
      {!sit && <ellipse cx={0} cy={2} rx={62} ry={10} fill="#00000026" />}
      {sit && <clipPath id={`sitclip-${seed}`}><rect x={-140} y={-700} width={280} height={690} /></clipPath>}
      <g clipPath={sit ? `url(#sitclip-${seed})` : undefined}>
      <g transform={`translate(0,${bob + sitDrop})`}>
        <g transform={bowing ? `rotate(62 0 ${HIP}) translate(18,0)` : `translate(0,${breathe * 0.3})`}>
          <g transform={walk ? `translate(${legs},0)` : undefined}><Body look={look} /></g>
          <Arm look={look} side={-1} a={aL} c={cL} />
          <Arm look={look} side={1} a={aR} c={cR} />
          <g transform={`translate(0,${breathe * 0.6 + headDrop}) rotate(${headTilt} 0 ${HY + 50})`}>
            <HairBack look={look} />
            <circle cx={-51} cy={HY + 2} r={9} fill={look.skin} stroke={INK} strokeWidth={4} />
            <circle cx={51} cy={HY + 2} r={9} fill={look.skin} stroke={INK} strokeWidth={4} />
            {look.earrings && <><circle cx={-52} cy={HY + 14} r={3.5} fill="#F0B642" /><circle cx={52} cy={HY + 14} r={3.5} fill="#F0B642" /></>}
            <circle cx={0} cy={HY} r={50} fill={look.skin} stroke={INK} strokeWidth={5} />
            <HairFront look={look} />
            <Face look={look} expr={expr} mouth={mouth} blink={blink} f={lf} />
          </g>
        </g>
      </g>
      </g>
    </g>
  );
};
export const Character = React.memo(CharacterBase);
