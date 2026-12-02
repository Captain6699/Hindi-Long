import React from 'react';
import {INK, FONT_DISPLAY} from '../config';
import {rng} from '../lib/rng';
import {Plate, Bench} from './Props';

export type Loc = 'gali' | 'society' | 'room' | 'signal' | 'plot' | 'home' | 'hosp_in' | 'hosp_wait' | 'market' | 'steps' | 'dark' | 'black';
export type Mode = 'day' | 'night' | 'eve' | 'dawn';
const o = {stroke: INK, strokeWidth: 4, strokeLinejoin: 'round' as const};
const GY = 930; // ground line (characters stand here)

const PAL: Record<Mode, {sky1: string; sky2: string; far: string; wall: string; wall2: string; roof: string; road: string; win: string; lamp: boolean}> = {
  day:   {sky1: '#F6D9A0', sky2: '#FBEBC8', far: '#D8B98C', wall: '#EBC98E', wall2: '#D9A86A', roof: '#B86A4A', road: '#B79A72', win: '#7A5A3A', lamp: false},
  eve:   {sky1: '#E8903A', sky2: '#F6C77A', far: '#B8683F', wall: '#E0A468', wall2: '#C27A48', roof: '#8A4A32', road: '#9A7248', win: '#4A2E22', lamp: false},
  night: {sky1: '#0F1A33', sky2: '#26345C', far: '#1A2646', wall: '#34436A', wall2: '#27345A', roof: '#1E2744', road: '#2A3250', win: '#F2B24A', lamp: true},
  dawn:  {sky1: '#9DB4C8', sky2: '#F2D9B8', far: '#A8A8B0', wall: '#D9C8A8', wall2: '#BFA888', roof: '#8A6A5A', road: '#A89888', win: '#7A6A5A', lamp: false},
};

const Windows: React.FC<{x: number; y: number; cols: number; rows: number; w?: number; h?: number; gx?: number; gy?: number; color: string; lit?: boolean; seed?: number}> = ({x, y, cols, rows, w = 34, h = 46, gx = 30, gy = 36, color, lit, seed = 1}) => {
  const r = rng(seed); const out: React.ReactNode[] = [];
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const on = lit && r() > 0.45;
    out.push(<rect key={i + '-' + j} x={x + i * (w + gx)} y={y + j * (h + gy)} width={w} height={h} rx={4} fill={on ? '#F2B24A' : color} stroke={INK} strokeWidth={3} opacity={on ? 1 : 0.92} />);
  }
  return <>{out}</>;
};
const Building: React.FC<{x: number; y: number; w: number; h: number; c: string; roof?: string; lit?: boolean; seed?: number; wc: string; balcony?: boolean}> = ({x, y, w, h, c, roof, lit, seed = 3, wc, balcony}) => {
  const cols = Math.max(1, Math.floor((w - 20) / 70)), rows = Math.max(1, Math.floor((h - 40) / 90));
  return (<g>
    <rect x={x} y={y} width={w} height={h} fill={c} {...o} strokeWidth={5} />
    {roof && <rect x={x - 8} y={y - 18} width={w + 16} height={20} fill={roof} {...o} />}
    <Windows x={x + 22} y={y + 30} cols={cols} rows={rows} color={wc} lit={lit} seed={seed} />
    {balcony && Array.from({length: rows}).map((_, j) => <rect key={j} x={x + 10} y={y + 30 + j * 82 + 58} width={w - 20} height={10} fill={INK} opacity={0.5} />)}
  </g>);
};
const Cloud: React.FC<{x: number; y: number; s?: number; c?: string; f: number; sp?: number}> = ({x, y, s = 1, c = '#fff', f, sp = 0.25}) => (
  <g transform={`translate(${((x + f * sp) % 2500) - 150},${y}) scale(${s})`} fill={c} opacity={0.85}><ellipse cx={0} cy={0} rx={80} ry={26} /><ellipse cx={-50} cy={10} rx={50} ry={20} /><ellipse cx={50} cy={8} rx={56} ry={22} /></g>
);
const Wires: React.FC<{c: string}> = ({c}) => (<g fill="none" stroke={c} strokeWidth={3} opacity={0.8}><path d="M0,230 Q500,300 1100,240 T2200,260" /><path d="M0,262 Q600,330 1200,270 T2200,290" /></g>);
const Lamp: React.FC<{x: number; f: number; on: boolean}> = ({x, f, on}) => (
  <g transform={`translate(${x},${GY})`}>
    <rect x={-8} y={-520} width={16} height={520} fill="#3A3A44" {...o} /><path d={`M0,-520 q70,0 90,30`} fill="none" stroke="#3A3A44" strokeWidth={14} strokeLinecap="round" />
    {on && <><ellipse cx={90} cy={-466} rx={24} ry={10} fill="#FFE9A8" /><path d={`M60,-460 L-40,0 L240,0 L130,-460Z`} fill="#FFE9A8" opacity={0.14 + Math.sin(f / 9) * 0.02} /></>}
  </g>
);
const Tree: React.FC<{x: number; s?: number; f: number; c?: string}> = ({x, s = 1, f, c = '#4F7A3A'}) => (
  <g transform={`translate(${x},${GY}) scale(${s})`}><rect x={-14} y={-260} width={28} height={260} fill="#6B4A32" {...o} /><g transform={`rotate(${Math.sin(f / 50) * 1.4} 0 -260)`}><circle cx={0} cy={-330} r={110} fill={c} {...o} /><circle cx={-80} cy={-280} r={70} fill={c} {...o} /><circle cx={84} cy={-286} r={72} fill={c} {...o} /></g></g>
);
const Stars: React.FC<{f: number}> = ({f}) => { const r = rng(9); return <g fill="#fff">{Array.from({length: 40}).map((_, i) => <circle key={i} cx={r() * 2200} cy={r() * 360} r={1.5 + r() * 2} opacity={0.5 + 0.5 * Math.sin(f / 14 + i)} />)}</g>; };

type Layers = {sky: React.ReactNode; far: React.ReactNode; mid: React.ReactNode; front: React.ReactNode};

const galiLayers = (f: number, m: Mode): Layers => {
  const P = PAL[m]; const night = m === 'night';
  return {
    sky: <g><defs><linearGradient id={`sg${m}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={P.sky1} /><stop offset="1" stopColor={P.sky2} /></linearGradient></defs><rect width={2200} height={1080} fill={`url(#sg${m})`} />
      {night ? <><Stars f={f} /><circle cx={1500} cy={150} r={54} fill="#F6EFD0" /><circle cx={1522} cy={140} r={50} fill="#26345C" opacity={0.0} /></> : <><circle cx={m === 'eve' ? 400 : 1600} cy={m === 'eve' ? 300 : 170} r={m === 'eve' ? 90 : 64} fill={m === 'eve' ? '#FFD580' : '#FFF1B8'} opacity={0.95} /><Cloud x={200} y={170} f={f} c={m === 'eve' ? '#FFD9A0' : '#fff'} /><Cloud x={1100} y={110} s={1.3} f={f} sp={0.18} c={m === 'eve' ? '#FFD9A0' : '#fff'} /></>}</g>,
    far: <g opacity={0.9}><Building x={80} y={420} w={260} h={520} c={P.far} wc={P.win} lit={night} seed={2} /><Building x={400} y={360} w={200} h={580} c={P.far} wc={P.win} lit={night} seed={5} /><Building x={1500} y={400} w={300} h={540} c={P.far} wc={P.win} lit={night} seed={8} /><Building x={1860} y={340} w={280} h={600} c={P.far} wc={P.win} lit={night} seed={11} /></g>,
    mid: <g>
      {/* left row of old pol houses */}
      <Building x={-40} y={300} w={560} h={640} c={P.wall} roof={P.roof} wc={P.win} lit={night} seed={21} balcony />
      <rect x={120} y={640} width={110} height={300} fill={P.wall2} {...o} /><path d={`M120,640 q55,-60 110,0`} fill={P.wall2} {...o} />
      <Sign x={330} y={600} text="जनरल स्टोर" bg="#3A7A5A" />
      {/* right row */}
      <Building x={1640} y={260} w={600} h={680} c={P.wall2} roof={P.roof} wc={P.win} lit={night} seed={33} balcony />
      <rect x={1760} y={610} width={140} height={330} fill={P.wall} {...o} /><path d={`M1760,610 q70,-80 140,0`} fill={P.wall} {...o} />
      <rect x={1980} y={560} width={90} height={60} fill="#E8E8EC" {...o} /><circle cx={2025} cy={590} r={20} fill="#B8B8C0" stroke={INK} strokeWidth={3} />
      <Wires c={night ? '#0A0F1E' : INK} />
      {/* tiny lane behind */}
      <rect x={700} y={560} width={760} height={370} fill={night ? '#1A2646' : P.far} />
      <Building x={760} y={500} w={220} h={430} c={P.wall} wc={P.win} lit={night} seed={44} />
      <Building x={1060} y={470} w={300} h={460} c={P.wall2} wc={P.win} lit={night} seed={46} />
      {/* ground */}
      <rect x={0} y={GY - 6} width={2200} height={200} fill={P.road} />
      <path d={`M0,${GY + 70} L2200,${GY + 70}`} stroke={INK} strokeWidth={3} opacity={0.25} />
      {[200, 640, 1080, 1520, 1960].map((x) => <rect key={x} x={x} y={GY + 110} width={150} height={12} rx={6} fill={night ? '#6A7392' : '#F2EAD0'} opacity={0.7} />)}
    </g>,
    front: <g><Lamp x={1500} f={f} on={night} />{night && <rect width={2200} height={1080} fill="#0A1230" opacity={0.0} />}<g transform={`translate(110,${GY})`}><rect x={-26} y={-60} width={52} height={60} fill="#B86A4A" {...o} /><circle cx={0} cy={-90} r={36} fill={night ? '#2E4A3A' : '#5A8A4A'} {...o} /></g></g>,
  };
};
const Sign: React.FC<{x: number; y: number; text: string; bg: string}> = ({x, y, text, bg}) => (<g transform={`translate(${x},${y})`}><rect x={-120} y={-34} width={240} height={68} rx={8} fill={bg} {...o} /><text x={0} y={14} textAnchor="middle" fontSize={44} fill="#fff" fontFamily={FONT_DISPLAY}>{text}</text></g>);

const societyLayers = (f: number, m: Mode): Layers => {
  const P = PAL[m];
  return {
    sky: <g><rect width={2200} height={1080} fill={P.sky2} /><rect width={2200} height={500} fill={P.sky1} opacity={0.5} /><circle cx={1700} cy={180} r={60} fill="#FFF1B8" /><Cloud x={300} y={150} f={f} /><Cloud x={1300} y={230} s={0.9} f={f} sp={0.15} /></g>,
    far: <g opacity={0.85}><Building x={0} y={380} w={300} h={560} c={P.far} wc={P.win} seed={1} /><Building x={1800} y={330} w={400} h={610} c={P.far} wc={P.win} seed={4} /></g>,
    mid: <g>
      <Building x={380} y={250} w={1440} h={690} c={P.wall} roof={P.roof} wc={P.win} lit={false} seed={7} balcony />
      <rect x={1000} y={640} width={200} height={300} fill={P.wall2} {...o} /><Sign x={1100} y={590} text="शांति सोसायटी" bg="#8A3040" />
      <rect x={560} y={120} width={150} height={120} fill="#7A8A92" {...o} /><rect x={1420} y={140} width={150} height={100} fill="#7A8A92" {...o} />
      {[640, 760, 1380, 1500].map((x, i) => <g key={x}><line x1={x} y1={400} x2={x} y2={480} stroke={INK} strokeWidth={3} /><path d={`M${x - 36},480 h72 l-8,54 h-56z`} fill={['#D83A3A', '#3A7AD8', '#F0B642', '#3A9A5A'][i]} {...o} /></g>)}
      <rect x={0} y={GY - 6} width={2200} height={200} fill={P.road} />
      <Tree x={250} s={1.1} f={f} /><Tree x={1950} s={1} f={f} />
    </g>,
    front: <g><rect x={300} y={GY - 40} width={30} height={40} fill="#8A6A4A" {...o} /><g transform={`translate(1700,${GY})`}><rect x={-60} y={-70} width={120} height={70} rx={6} fill="#C0392B" {...o} /></g></g>,
  };
};

const roomLayers = (f: number, m: Mode): Layers => {
  const night = m === 'night';
  const wall = night ? '#6A4A2A' : '#E8C98A', wall2 = night ? '#4F3620' : '#D9B070', floor = night ? '#3A2A1C' : '#A87A4A';
  return {
    sky: <g><rect width={2200} height={1080} fill={wall} /><rect y={0} width={2200} height={80} fill={wall2} />{[...Array(10)].map((_, i) => <rect key={i} x={i * 220} y={80} width={4} height={780} fill="#00000010" />)}</g>,
    far: <g>
      <rect x={1500} y={190} width={280} height={360} fill={night ? '#16213C' : '#BFE2F2'} {...o} strokeWidth={8} />{night && <Stars f={f} />}<line x1={1640} y1={190} x2={1640} y2={550} stroke={INK} strokeWidth={6} /><line x1={1500} y1={370} x2={1780} y2={370} stroke={INK} strokeWidth={6} />
      {!night && <path d={`M1500,550 L1100,${GY} L1500,${GY} L1780,550 Z`} fill="#FFF3C0" opacity={0.28} />}
      <rect x={300} y={210} width={170} height={210} fill="#F6F0DC" {...o} strokeWidth={6} /><circle cx={385} cy={300} r={44} fill="#E6B84A" {...o} /><path d={`M345,360 q40,40 80,0`} fill="#C0392B" {...o} /><path d={`M330,220 q55,-30 110,0`} stroke="#E6A817" strokeWidth={7} fill="none" />
      <rect x={760} y={240} width={130} height={170} fill="#F6F0DC" {...o} strokeWidth={5} /><text x={825} y={290} textAnchor="middle" fontSize={30} fill="#C0392B" fontFamily={FONT_DISPLAY}>कैलेंडर</text><text x={825} y={360} textAnchor="middle" fontSize={64} fill={INK} fontFamily={FONT_DISPLAY}>१४</text>
    </g>,
    mid: <g>
      <rect x={0} y={GY - 110} width={2200} height={280} fill={floor} />
      <rect x={1120} y={GY - 240} width={520} height={150} rx={10} fill="#7A5A3A" {...o} /><rect x={1120} y={GY - 100} width={520} height={20} fill="#5A3A22" {...o} />{[1160, 1590].map((x) => <rect key={x} x={x} y={GY - 100} width={20} height={100} fill="#5A3A22" {...o} />)}
      <rect x={1160} y={GY - 270} width={440} height={50} rx={14} fill="#C98A4A" {...o} />
      <rect x={1840} y={380} width={250} height={GY - 380 - 30} rx={8} fill="#7A8A92" {...o} /><line x1={1965} y1={380} x2={1965} y2={GY - 30} stroke={INK} strokeWidth={4} /><circle cx={1935} cy={640} r={8} fill={INK} /><circle cx={1995} cy={640} r={8} fill={INK} />
      <rect x={560} y={GY - 120} width={330} height={20} fill="#8A5A34" {...o} /><path d={`M590,${GY - 100} v100 M860,${GY - 100} v100`} {...o} strokeWidth={10} />
    </g>,
    front: <g>
      <g transform={`translate(1000,130)`}><FanSmall f={f} /></g>
      <ellipse cx={1000} cy={190} rx={320} ry={70} fill={night ? '#F2B24A' : '#FFF3C0'} opacity={night ? 0.16 : 0.0} />
      <g transform="translate(700,150)"><line x1={0} y1={-150} x2={0} y2={0} stroke={INK} strokeWidth={4} /><circle cx={0} cy={14} r={26} fill={night ? '#FFE08A' : '#F6E7A6'} {...o} /><ellipse cx={0} cy={80} rx={190} ry={60} fill="#FFE08A" opacity={night ? 0.22 + Math.sin(f / 6) * 0.02 : 0.05} /></g>
    </g>,
  };
};
const FanSmall: React.FC<{f: number}> = ({f}) => (<g><line x1={0} y1={-130} x2={0} y2={0} stroke={INK} strokeWidth={8} /><g transform={`rotate(${(f * 11) % 360} 0 0)`}>{[0, 120, 240].map((a) => <path key={a} d={`M0,0 L-24,-130 Q0,-150 24,-130 Z`} fill="#C8C2B0" {...o} strokeWidth={3} transform={`rotate(${a + 90})`} />)}<circle r={18} fill="#8A8A92" {...o} /></g></g>);

const homeLayers = (f: number): Layers => ({
  sky: <g><rect width={2200} height={1080} fill="#D9C8A8" /><rect y={0} width={2200} height={70} fill="#B8A482" /></g>,
  far: <g><rect x={1500} y={220} width={260} height={320} fill="#16213C" {...o} strokeWidth={7} /><Stars f={f} /><rect x={380} y={220} width={170} height={210} fill="#F6F0DC" {...o} strokeWidth={6} /><circle cx={465} cy={310} r={40} fill="#E6B84A" {...o} /><rect x={800} y={250} width={250} height={170} fill="#F6F0DC" {...o} /><circle cx={925} cy={335} r={46} fill="#E8D8B8" {...o} /></g>,
  mid: <g>
    <rect x={0} y={GY - 110} width={2200} height={280} fill="#8A6A4A" />
    <rect x={640} y={GY - 250} width={640} height={30} rx={8} fill="#A87A4A" {...o} /><path d={`M690,${GY - 220} v220 M1230,${GY - 220} v220`} {...o} strokeWidth={14} />
    <g transform={`translate(900,${GY - 250})`}><Plate /></g><g transform={`translate(1090,${GY - 250})`}><Plate /></g>
    <rect x={1700} y={420} width={300} height={GY - 420 - 20} rx={10} fill="#7A8A92" {...o} />
  </g>,
  front: <g><rect x={400} y={100} width={1100} height={26} rx={8} fill="#F4F6F2" {...o} /><ellipse cx={950} cy={540} rx={900} ry={440} fill="#FFFBE0" opacity={0.08} /></g>,
});

const signalLayers = (f: number): Layers => {
  const t = 120 - (Math.floor(f / 30) % 120);
  return {
    sky: <g><rect width={2200} height={1080} fill="#F2D6A0" /><circle cx={1700} cy={190} r={66} fill="#FFF1B8" /><Cloud x={300} y={160} f={f} /></g>,
    far: <g opacity={0.9}><Building x={0} y={360} w={400} h={580} c="#D8B98C" wc="#7A5A3A" seed={2} /><Building x={460} y={430} w={300} h={510} c="#CBA878" wc="#7A5A3A" seed={4} /><Building x={1500} y={320} w={360} h={620} c="#D8B98C" wc="#7A5A3A" seed={6} /><Building x={1920} y={400} w={300} h={540} c="#CBA878" wc="#7A5A3A" seed={9} /></g>,
    mid: <g>
      <rect x={0} y={GY - 40} width={2200} height={250} fill="#6A6A72" />{[100, 480, 860, 1240, 1620, 2000].map((x) => <rect key={x} x={x} y={GY + 50} width={200} height={14} rx={6} fill="#F2EAD0" />)}
      {Array.from({length: 9}).map((_, i) => <rect key={i} x={160 + i * 60} y={GY + 100} width={34} height={90} fill="#F2F2F0" opacity={0.85} />)}
      <g transform={`translate(1340,${GY - 40})`}><rect x={-12} y={-560} width={24} height={560} fill="#3A3A44" {...o} /><rect x={-70} y={-700} width={140} height={190} rx={22} fill="#2A2A32" {...o} /><circle cx={0} cy={-656} r={26} fill="#E8393A" /><circle cx={0} cy={-596} r={26} fill="#4A3A22" /><circle cx={0} cy={-536} r={26} fill="#2A4A32" /><rect x={-90} y={-860} width={180} height={110} rx={14} fill="#111" {...o} /><text x={0} y={-778} textAnchor="middle" fontSize={92} fill="#FF4A3A" fontFamily={FONT_DISPLAY}>{t}</text></g>
      <g transform={`translate(${((f * 3) % 2600) - 300},${GY + 20})`} opacity={0.9}><rect x={-120} y={-100} width={240} height={90} rx={24} fill="#C0392B" {...o} /><rect x={-90} y={-86} width={50} height={36} fill="#BFE2F2" {...o} /><rect x={-20} y={-86} width={50} height={36} fill="#BFE2F2" {...o} /><circle cx={-70} cy={-6} r={26} fill="#2A2A32" {...o} /><circle cx={70} cy={-6} r={26} fill="#2A2A32" {...o} /></g>
    </g>,
    front: <g><Tree x={150} s={0.9} f={f} /></g>,
  };
};

const plotLayers = (f: number): Layers => ({
  sky: <g><defs><linearGradient id="sgp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E8903A" /><stop offset="1" stopColor="#F6C77A" /></linearGradient></defs><rect width={2200} height={1080} fill="url(#sgp)" /><circle cx={600} cy={330} r={100} fill="#FFD580" /><Cloud x={900} y={180} f={f} c="#FFD9A0" /></g>,
  far: <g opacity={0.9}><Building x={1500} y={380} w={400} h={560} c="#B8683F" wc="#4A2E22" seed={3} /><Building x={0} y={440} w={300} h={500} c="#B8683F" wc="#4A2E22" seed={5} /></g>,
  mid: <g>
    <rect x={0} y={GY - 6} width={2200} height={200} fill="#9A7248" />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <g key={i} transform={`translate(${200 + i * 300},${GY - 20})`} opacity={0.9}><rect x={-100} y={-80} width={200} height={70} rx={20} fill={['#8A3040', '#2F4A7A', '#D5DAE0', '#2A2A32'][i % 4]} {...o} /><rect x={-70} y={-120} width={130} height={50} rx={18} fill={['#8A3040', '#2F4A7A', '#D5DAE0', '#2A2A32'][i % 4]} {...o} /><circle cx={-60} cy={0} r={24} fill="#2A2A32" {...o} /><circle cx={60} cy={0} r={24} fill="#2A2A32" {...o} /></g>)}
    <g transform="translate(1100,0)"><path d={`M-420,${GY} v-560 q420,-200 840,0 v560`} fill="none" stroke="#F0B642" strokeWidth={34} strokeLinecap="round" />{Array.from({length: 26}).map((_, i) => <circle key={i} cx={-420 + i * 33} cy={-0 + 380 + Math.abs(Math.sin(i * 0.4)) * 0} r={0} />)}{Array.from({length: 22}).map((_, i) => { const a = i / 21; const x = -420 + a * 840; const y = GY - 560 - Math.sin(a * Math.PI) * 190 + 0; return <circle key={'m' + i} cx={x} cy={y} r={15} fill={i % 2 ? '#F0A020' : '#E8601A'} {...o} strokeWidth={3} />; })}<Sign x={0} y={GY - 640} text="मेहुल  ♥  शादी" bg="#8A3040" /></g>
  </g>,
  front: <g>{Array.from({length: 14}).map((_, i) => <g key={i}><path d={`M${i * 160},60 q80,${50 + (i % 2) * 20} 160,0`} fill="none" stroke={INK} strokeWidth={3} opacity={0.6} /><circle cx={i * 160 + 80} cy={96 + (i % 2) * 10} r={10} fill="#FFE08A" opacity={0.75 + 0.25 * Math.sin(f / 8 + i)} /></g>)}</g>,
});

const hospInLayers = (f: number): Layers => ({
  sky: <g><rect width={2200} height={1080} fill="#DCEBE6" /><rect y={0} width={2200} height={90} fill="#C2D8D2" />{[300, 900, 1500].map((x) => <rect key={x} x={x} y={40} width={300} height={26} rx={8} fill="#F8FFFB" opacity={0.95} />)}</g>,
  far: <g><rect x={0} y={560} width={2200} height={30} fill="#8FA9A0" opacity={0.5} /><rect x={1500} y={240} width={260} height={300} fill="#F4F7F6" {...o} /><text x={1630} y={320} textAnchor="middle" fontSize={44} fill="#3A7A5A" fontFamily={FONT_DISPLAY}>आपातकालीन</text><path d={`M1630,360 v90 M1585,405 h90`} stroke="#C0392B" strokeWidth={22} strokeLinecap="round" /></g>,
  mid: <g><rect x={0} y={GY - 6} width={2200} height={200} fill="#B8CCC4" />{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x={i * 300} y={GY - 6} width={150} height={200} fill="#C8DAD2" />)}<g transform={`translate(380,${GY})`}><Bench /></g><g transform={`translate(1320,${GY})`}><Bench /></g></g>,
  front: <g><rect width={2200} height={1080} fill="#A7C7C4" opacity={0.06} /></g>,
});
const hospWaitLayers = (f: number): Layers => ({
  sky: <g><rect width={2200} height={1080} fill="#CFE0DC" /><rect y={0} width={2200} height={90} fill="#B5CBC5" />{[200, 800, 1400].map((x) => <rect key={x} x={x} y={40} width={300} height={26} rx={8} fill="#EAF6F2" opacity={0.7 + Math.sin(f / 30 + x) * 0.03} />)}</g>,
  far: <g><rect x={0} y={520} width={2200} height={26} fill="#8FA9A0" opacity={0.5} /></g>,
  mid: <g><rect x={0} y={GY - 6} width={2200} height={200} fill="#A9BEB8" />{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x={i * 300} y={GY - 6} width={150} height={200} fill="#B8CCC4" />)}<g transform={`translate(1500,${GY})`}><OtD f={f} /></g></g>,
  front: <g />,
});
const OtD: React.FC<{f: number}> = ({f}) => (<g><rect x={-130} y={-440} width={260} height={440} fill="#9EB8B2" {...o} /><rect x={-112} y={-420} width={102} height={400} fill="#BCD2CC" {...o} /><rect x={10} y={-420} width={102} height={400} fill="#BCD2CC" {...o} /><rect x={-120} y={-520} width={240} height={56} rx={8} fill="#222" {...o} /><text x={0} y={-480} textAnchor="middle" fontSize={32} fill={f % 40 < 30 ? '#FF4A3A' : '#8A2A22'} fontFamily={FONT_DISPLAY}>ऑपरेशन थिएटर</text></g>);

const marketLayers = (f: number): Layers => ({
  sky: <g><rect width={2200} height={1080} fill="#0F1A33" /><Stars f={f} /></g>,
  far: <g opacity={0.9}><Building x={0} y={330} w={340} h={610} c="#1A2646" wc="#F2B24A" lit seed={3} /><Building x={380} y={400} w={260} h={540} c="#1A2646" wc="#F2B24A" lit seed={5} /><Building x={1560} y={300} w={300} h={640} c="#1A2646" wc="#F2B24A" lit seed={8} /><Building x={1900} y={380} w={300} h={560} c="#1A2646" wc="#F2B24A" lit seed={12} /></g>,
  mid: <g>
    <rect x={0} y={GY - 6} width={2200} height={200} fill="#2A3250" />
    {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${260 + i * 520},${GY})`}><path d={`M-190,-400 L190,-400 L220,-330 L-220,-330Z`} fill={['#D83A3A', '#3A7AD8', '#E6A817', '#3A9A5A'][i]} {...o} /><rect x={-190} y={-330} width={380} height={330} fill="#1E2744" {...o} /><circle cx={-110} cy={-290} r={12} fill="#FFE9A8" /><circle cx={110} cy={-290} r={12} fill="#FFE9A8" /><ellipse cx={0} cy={-200} rx={260} ry={190} fill="#FFE9A8" opacity={0.05 + 0.02 * Math.sin(f / 7 + i)} /></g>)}
    <Sign x={780} y={470} text="कुनाल मोबाइल" bg="#C0392B" />
    <Wires c="#05080F" />
  </g>,
  front: <g><Lamp x={160} f={f} on /></g>,
});
const stepsLayers = (f: number): Layers => ({
  sky: <g><defs><linearGradient id="sgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9DC4E0" /><stop offset="1" stopColor="#FBE8C0" /></linearGradient></defs><rect width={2200} height={1080} fill="url(#sgs)" /><circle cx={1700} cy={200} r={72} fill="#FFF1B8" /><Cloud x={300} y={160} f={f} /><Cloud x={1200} y={240} s={0.8} f={f} sp={0.12} /></g>,
  far: <g><Building x={0} y={200} w={900} h={740} c="#E8E2D2" roof="#B8B0A0" wc="#7AA0B4" seed={5} /><rect x={330} y={430} width={240} height={90} rx={10} fill="#3A7A5A" {...o} /><text x={450} y={492} textAnchor="middle" fontSize={56} fill="#fff" fontFamily={FONT_DISPLAY}>अस्पताल</text><path d={`M450,260 v100 M400,310 h100`} stroke="#C0392B" strokeWidth={26} strokeLinecap="round" /></g>,
  mid: <g>
    <rect x={0} y={GY - 6} width={2200} height={200} fill="#B8B0A0" />
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={560 + i * 20} y={GY - 120 + i * 22} width={1000 - i * 40} height={22} fill={i % 2 ? '#CFC8B8' : '#DDD6C6'} {...o} strokeWidth={3} />)}
    <Tree x={1900} s={1.1} f={f} /><g transform="translate(1750,0)">{[0, 1].map((i) => <g key={i} transform={`translate(${i * 150},${GY - 90 + 90})`} opacity={0.9}><circle cx={-24} cy={-26} r={26} fill="#2A2A32" {...o} /><circle cx={34} cy={-26} r={26} fill="#2A2A32" {...o} /><path d={`M-24,-26 L4,-80 L34,-26 M4,-80 L-10,-104`} fill="none" {...o} strokeWidth={6} /></g>)}</g>
  </g>,
  front: <g><rect width={2200} height={1080} fill="#FFD580" opacity={0.07} /></g>,
});

const darkLayers = (f: number): Layers => ({
  sky: <g><defs><radialGradient id="dkg" cx="0.5" cy="0.45" r="0.7"><stop offset="0" stopColor="#4A3A33" /><stop offset="1" stopColor="#14100F" /></radialGradient></defs><rect width={2200} height={1080} fill="url(#dkg)" /></g>,
  far: <g>{Array.from({length: 18}).map((_, i) => { const r = rng(i + 4); return <circle key={i} cx={r() * 2200} cy={((r() * 1080 + f * (0.3 + r() * 0.5)) % 1080)} r={2 + r() * 3} fill="#FFE9A8" opacity={0.25} />; })}</g>,
  mid: <g />, front: <g />,
});

export const LOC_MODES: Record<Loc, Mode> = {gali: 'day', society: 'day', room: 'day', signal: 'day', plot: 'eve', home: 'night', hosp_in: 'night', hosp_wait: 'dawn', market: 'night', steps: 'dawn', dark: 'night', black: 'night'};

export const Background: React.FC<{loc: Loc; mode?: Mode; f: number; pan: number; zoom?: number; blur?: number}> = ({loc, mode, f, pan, blur}) => {
  if (loc === 'black') return <div style={{position: 'absolute', inset: 0, background: '#000'}} />;
  const m = mode ?? LOC_MODES[loc];
  let L: Layers;
  switch (loc) {
    case 'gali': L = galiLayers(f, m); break;
    case 'society': L = societyLayers(f, m); break;
    case 'room': L = roomLayers(f, m); break;
    case 'home': L = homeLayers(f); break;
    case 'signal': L = signalLayers(f); break;
    case 'plot': L = plotLayers(f); break;
    case 'hosp_in': L = hospInLayers(f); break;
    case 'hosp_wait': L = hospWaitLayers(f); break;
    case 'market': L = marketLayers(f); break;
    case 'steps': L = stepsLayers(f); break;
    default: L = darkLayers(f);
  }
  const layer = (k: number, node: React.ReactNode, b = 0) => (
    <svg width={2200} height={1080} viewBox="0 0 2200 1080" style={{position: 'absolute', left: -140, top: 0, transform: `translateX(${pan * k}px)`, filter: b ? `blur(${b}px)` : undefined}}>{node}</svg>
  );
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
      {layer(0.3, L.sky)}{layer(0.6, L.far, blur ? blur : 0)}{layer(1, L.mid, blur ? blur * 0.6 : 0)}{layer(1.4, L.front)}
    </div>
  );
};
export const GROUND_Y = GY;
