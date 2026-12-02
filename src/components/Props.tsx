import React from 'react';
import {INK, FONT_DISPLAY, FONT_BUBBLE} from '../config';

const o = {stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
export type PropName = 'scooter' | 'tiffin' | 'glass' | 'flask' | 'watch' | 'wallclock' | 'phone' | 'bag' | 'cash' | 'sneakers' | 'chain' | 'counter' | 'stretcher' | 'otdoor' | 'chappal' | 'khakhra' | 'mala' | 'passbook' | 'keys' | 'likes' | 'mirror' | 'receipt' | 'fanbig' | 'cup' | 'plate' | 'sherwani' | 'sign' | 'stamp' | 'bench';
export type PropSpec = {p: PropName; x: number; y: number; s?: number; r?: number; flip?: boolean; a?: Record<string, any>; float?: boolean; z?: 'f' | 'b'; mv?: [number, number]; mvy?: [number, number]; pop?: boolean};

const Steam: React.FC<{f: number; x?: number; y?: number}> = ({f, x = 0, y = 0}) => (
  <g opacity={0.65} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round">
    {[0, 1, 2].map((i) => { const t = ((f / 40 + i / 3) % 1); return <path key={i} d={`M${x + (i - 1) * 16},${y - t * 70} q10,-14 0,-26 q-10,-12 0,-24`} opacity={1 - t} />; })}
  </g>
);

export const Scooter: React.FC<{f: number; newMirror?: boolean; tiffin?: boolean}> = ({f, newMirror, tiffin = true}) => (
  <g>
    <ellipse cx={0} cy={4} rx={230} ry={14} fill="#00000030" />
    {/* wheels */}
    <circle cx={-150} cy={-48} r={48} fill="#2A2A32" {...o} /><circle cx={-150} cy={-48} r={20} fill="#9AA3AE" {...o} />
    <circle cx={150} cy={-48} r={48} fill="#2A2A32" {...o} /><circle cx={150} cy={-48} r={20} fill="#9AA3AE" {...o} />
    {/* body */}
    <path d={`M-210,-90 Q-215,-190 -120,-200 L40,-200 Q70,-130 120,-120 L180,-100 L200,-250 L222,-258 L230,-230 L196,-90 L120,-70 Q60,-60 40,-48 L-110,-48 Q-200,-50 -210,-90 Z`} fill="#6C9ED6" {...o} />
    <path d={`M-170,-200 Q-70,-250 30,-205 L40,-200 L-120,-200Z`} fill="#2F2B3A" {...o} />
    <path d={`M160,-96 L204,-96 L204,-70 L150,-70 Z`} fill="#5A8BC2" {...o} />
    {/* handlebar & headlight */}
    <line x1={206} y1={-255} x2={150} y2={-285} {...o} strokeWidth={9} />
    <path d={`M222,-258 q30,0 34,24 q-2,22 -30,20z`} fill="#F7E7A6" {...o} />
    <rect x={146} y={-296} width={30} height={14} rx={6} fill="#2F2B3A" {...o} />
    {/* right mirror (stalk toward viewer side) -- LEFT one is missing on purpose */}
    <line x1={168} y1={-290} x2={150} y2={-350} {...o} strokeWidth={5} />
    <ellipse cx={146} cy={-362} rx={20} ry={14} fill="#CFE4F2" {...o} />
    {newMirror && <><line x1={196} y1={-284} x2={228} y2={-350} {...o} strokeWidth={5} /><ellipse cx={232} cy={-362} rx={20} ry={14} fill="#E9F6FF" {...o} /></>}
    {/* tiffin */}
    {tiffin && <g transform={`translate(188,-250) rotate(${Math.sin(f / 18) * 2.4} 0 -40)`}><line x1={0} y1={-34} x2={0} y2={0} {...o} strokeWidth={3} /><rect x={-24} y={0} width={48} height={20} rx={5} fill="#D5DAE0" {...o} /><rect x={-24} y={22} width={48} height={20} rx={5} fill="#C3C9D1" {...o} /><rect x={-24} y={44} width={48} height={20} rx={5} fill="#D5DAE0" {...o} /></g>}
    {/* exhaust */}
    <rect x={-215} y={-70} width={40} height={18} rx={9} fill="#9AA3AE" {...o} />
  </g>
);

export const Glass: React.FC<{f: number; steam?: boolean}> = ({f, steam = true}) => (
  <g>
    <path d={`M-34,-90 L34,-90 L26,0 L-26,0 Z`} fill="#D5DAE0" {...o} />
    <ellipse cx={0} cy={-90} rx={34} ry={9} fill="#EEF2F6" {...o} />
    <ellipse cx={0} cy={-88} rx={26} ry={5} fill="#B8864E" />
    <path d={`M-26,-60 L26,-60`} stroke="#9AA3AE" strokeWidth={3} /><path d={`M-24,-30 L24,-30`} stroke="#9AA3AE" strokeWidth={3} />
    <path d={`M-22,-82 L-18,-6`} stroke="#ffffff99" strokeWidth={5} />
    {steam && <Steam f={f} y={-100} />}
  </g>
);

export const Watch: React.FC<{h?: number; m?: number}> = ({h = 7, m = 20}) => {
  const ha = ((h % 12) + m / 60) * 30, ma = m * 6;
  return (<g>
    <rect x={-46} y={-250} width={92} height={150} fill="#7A4A2A" {...o} /><rect x={-46} y={100} width={92} height={150} fill="#7A4A2A" {...o} />
    <circle cx={0} cy={0} r={112} fill="#C9CED6" {...o} /><circle cx={0} cy={0} r={94} fill="#F6F0DC" {...o} strokeWidth={4} />
    {Array.from({length: 12}).map((_, i) => <line key={i} x1={0} y1={-84} x2={0} y2={i % 3 === 0 ? -66 : -74} stroke={INK} strokeWidth={i % 3 === 0 ? 6 : 3.5} transform={`rotate(${i * 30})`} />)}
    <text x={0} y={-30} textAnchor="middle" fontSize={20} fontFamily="Arial, sans-serif" fill={INK}>HMT</text>
    <line x1={0} y1={0} x2={0} y2={-48} stroke={INK} strokeWidth={9} strokeLinecap="round" transform={`rotate(${ha})`} />
    <line x1={0} y1={0} x2={0} y2={-74} stroke={INK} strokeWidth={6} strokeLinecap="round" transform={`rotate(${ma})`} />
    <circle cx={0} cy={0} r={8} fill="#C0392B" stroke={INK} strokeWidth={3} />
  </g>);
};

export const WallClock: React.FC<{h: number; m: number}> = ({h, m}) => (
  <g>
    <circle r={84} fill="#F6F0DC" {...o} />
    {Array.from({length: 12}).map((_, i) => <line key={i} x1={0} y1={-72} x2={0} y2={i % 3 === 0 ? -56 : -64} stroke={INK} strokeWidth={i % 3 === 0 ? 6 : 3.5} transform={`rotate(${i * 30})`} />)}
    <line x1={0} y1={0} x2={0} y2={-40} stroke={INK} strokeWidth={8} strokeLinecap="round" transform={`rotate(${((h % 12) + m / 60) * 30})`} />
    <line x1={0} y1={0} x2={0} y2={-62} stroke={INK} strokeWidth={5} strokeLinecap="round" transform={`rotate(${m * 6})`} />
    <circle r={6} fill={INK} />
  </g>
);

export const Phone: React.FC<{f: number; screen?: string; text?: string; text2?: string}> = ({f, screen = 'lock', text = '', text2 = ''}) => (
  <g>
    <rect x={-130} y={-260} width={260} height={520} rx={40} fill="#1E1E26" {...o} />
    <rect x={-116} y={-246} width={232} height={492} rx={30} fill={screen === 'sms' ? '#F2F4F8' : screen === 'reel' ? '#2A1F3A' : screen === 'sold' ? '#F6F0DC' : '#243B63'} />
    <rect x={-40} y={-246} width={80} height={20} rx={10} fill="#1E1E26" />
    {screen === 'lock' && <><text x={0} y={-80} textAnchor="middle" fontSize={84} fill="#fff" fontFamily="Arial, sans-serif">9:41</text><text x={0} y={-30} textAnchor="middle" fontSize={26} fill="#cfd9ee" fontFamily={FONT_BUBBLE}>रविवार</text></>}
    {screen === 'sms' && <><rect x={-100} y={-130} width={200} height={150} rx={20} fill="#fff" stroke="#C9CED6" strokeWidth={3} /><text x={-86} y={-92} fontSize={26} fill="#C0392B" fontFamily={FONT_BUBBLE}>{text2 || 'ईएमआई'}</text><text x={-86} y={-52} fontSize={27} fill={INK} fontFamily={FONT_BUBBLE}>{text}</text></>}
    {screen === 'reel' && <><circle cx={0} cy={-40} r={64} fill="#E8798F" opacity={0.9} /><path d="M-18,-70 L34,-40 L-18,-10Z" fill="#fff" /><text x={0} y={120} textAnchor="middle" fontSize={30} fill="#fff" fontFamily={FONT_BUBBLE}>{text || 'विंटेज वाइब्स'}</text></>}
    {screen === 'sold' && <><text x={0} y={-30} textAnchor="middle" fontSize={92} fill="#C0392B" fontFamily={FONT_DISPLAY}>{text || '₹21,000'}</text><rect x={-92} y={0} width={184} height={50} rx={10} fill="#3A9A5A" /><text x={0} y={36} textAnchor="middle" fontSize={30} fill="#fff" fontFamily={FONT_BUBBLE}>{text2 || 'बिक गया'}</text></>}
    <circle cx={0} cy={218} r={0} />
  </g>
);

export const Bag: React.FC<{f: number}> = ({f}) => (
  <g transform={`rotate(${Math.sin(f / 22) * 2})`}>
    <path d={`M-90,-170 Q-110,-60 -70,0 L70,0 Q110,-60 90,-170 Z`} fill="#F4F6F2" fillOpacity={0.88} {...o} />
    {[[-40, -90], [10, -60], [-10, -120], [40, -100]].map(([x, y], i) => <rect key={i} x={x - 28} y={y - 14} width={56} height={28} rx={3} fill={i % 2 ? '#8FC49A' : '#A9D4B0'} stroke={INK} strokeWidth={3} transform={`rotate(${i * 9 - 14} ${x} ${y})`} />)}
    <path d={`M-70,-170 Q-60,-230 -20,-215 M70,-170 Q60,-230 20,-215`} fill="none" stroke="#DDE2DA" strokeWidth={8} strokeLinecap="round" />
  </g>
);
export const Cash: React.FC = () => (
  <g>{[0, 1, 2].map((i) => <g key={i} transform={`translate(0,${-i * 34})`}><rect x={-80} y={-30} width={160} height={30} rx={3} fill={i % 2 ? '#8FC49A' : '#A9D4B0'} {...o} strokeWidth={4} /><rect x={-80} y={-20} width={160} height={10} fill="#F2EAC8" opacity={0.7} /><circle cx={0} cy={-15} r={9} fill="#6FA97E" /></g>)}</g>
);

export const Sneakers: React.FC = () => (
  <g>{[0, 1].map((i) => <g key={i} transform={`translate(${i * 150 - 80},0) rotate(${i ? 4 : -4})`}><path d={`M-62,0 L-62,-50 Q-30,-90 10,-66 L50,-30 Q70,-22 72,0 Z`} fill="#F2F2F2" {...o} /><path d={`M-62,0 L72,0 L72,-14 L-62,-14 Z`} fill="#D83A3A" {...o} strokeWidth={4} /><path d={`M-20,-62 l30,22 M-6,-72 l30,22`} stroke={INK} strokeWidth={4} /></g>)}</g>
);
export const Chain: React.FC = () => (<g><path d={`M-120,-90 Q0,70 120,-90`} fill="none" stroke="#E6B84A" strokeWidth={14} strokeLinecap="round" /><path d={`M-120,-90 Q0,70 120,-90`} fill="none" stroke="#B8862A" strokeWidth={4} strokeDasharray="10 8" /><circle cx={0} cy={0} r={22} fill="#E6B84A" {...o} /></g>);

export const Counter: React.FC<{text?: string}> = ({text = 'भुगतान काउंटर'}) => (
  <g>
    <rect x={-300} y={-220} width={600} height={220} fill="#C8D8D2" {...o} /><rect x={-320} y={-250} width={640} height={36} fill="#8FA9A0" {...o} />
    <rect x={-120} y={-420} width={190} height={130} rx={10} fill="#3A4A58" {...o} /><rect x={-104} y={-406} width={158} height={100} fill="#BFE2F2" /><rect x={-34} y={-290} width={26} height={44} fill="#3A4A58" {...o} />
    <rect x={-220} y={-340} width={420} height={56} rx={8} fill="#2F7A5A" {...o} /><text x={-10} y={-300} textAnchor="middle" fontSize={44} fill="#fff" fontFamily={FONT_DISPLAY}>{text}</text>
  </g>
);
export const Stretcher: React.FC = () => (
  <g>
    <rect x={-190} y={-130} width={380} height={24} rx={8} fill="#DDE6E2" {...o} /><path d={`M-170,-130 q40,-26 90,-14 q60,-6 90,10 z`} fill="#F4F7F6" {...o} />
    <path d={`M-150,-106 L-170,-34 M150,-106 L170,-34`} {...o} fill="none" strokeWidth={8} />
    <circle cx={-170} cy={-20} r={20} fill="#2A2A32" {...o} /><circle cx={170} cy={-20} r={20} fill="#2A2A32" {...o} />
    <path d={`M-150,-134 q150,-70 300,0 l0,26 l-300,0z`} fill="#8FC4D8" opacity={0.9} {...o} strokeWidth={4} />
  </g>
);
export const OtDoor: React.FC<{f: number}> = ({f}) => (
  <g>
    <rect x={-170} y={-420} width={340} height={420} fill="#9EB8B2" {...o} /><rect x={-148} y={-398} width={140} height={380} fill="#BCD2CC" {...o} /><rect x={8} y={-398} width={140} height={380} fill="#BCD2CC" {...o} />
    <rect x={-92} y={-300} width={46} height={56} fill="#E6F2F0" {...o} strokeWidth={4} /><rect x={46} y={-300} width={46} height={56} fill="#E6F2F0" {...o} strokeWidth={4} />
    <rect x={-150} y={-500} width={300} height={64} rx={8} fill="#222" {...o} /><text x={0} y={-454} textAnchor="middle" fontSize={40} fill={f % 40 < 30 ? '#FF4A3A' : '#8A2A22'} fontFamily={FONT_DISPLAY}>ऑपरेशन थिएटर</text>
  </g>
);
export const Chappal: React.FC = () => (
  <g>
    <path d={`M-120,0 Q-150,-30 -110,-46 L80,-46 Q140,-40 130,0 Z`} fill="#8A5A34" {...o} />
    <path d={`M-30,-46 Q0,-130 40,-46`} fill="none" stroke="#C8A070" strokeWidth={16} strokeLinecap="round" /><path d={`M-30,-46 Q0,-130 40,-46`} fill="none" stroke={INK} strokeWidth={5} />
    <circle cx={4} cy={-80} r={20} fill="#E8D8B8" {...o} /><path d={`M-12,-86 q16,-16 32,0 M-10,-72 q14,12 30,0`} stroke={INK} strokeWidth={4} fill="none" />
  </g>
);
export const Khakhra: React.FC = () => (
  <g>
    <rect x={-120} y={-80} width={240} height={80} rx={8} fill="#D5DAE0" {...o} /><ellipse cx={0} cy={-80} rx={120} ry={18} fill="#EEF2F6" {...o} />
    {[-60, -10, 40].map((x, i) => <circle key={i} cx={x} cy={-86} r={34} fill="#E3B467" {...o} strokeWidth={4} />)}
  </g>
);
export const Mala: React.FC = () => (<g>{Array.from({length: 18}).map((_, i) => { const a = (i / 18) * Math.PI * 2; return <circle key={i} cx={Math.cos(a) * 76} cy={Math.sin(a) * 86} r={i === 0 ? 14 : 10} fill="#8A4A24" stroke={INK} strokeWidth={3.5} />; })}<path d={`M0,86 l-14,52 h28z`} fill="#C0392B" {...o} strokeWidth={4} /></g>);
export const Passbook: React.FC = () => (
  <g><rect x={-130} y={-170} width={260} height={340} rx={14} fill="#2F6AA8" {...o} /><rect x={-100} y={-130} width={200} height={70} rx={8} fill="#F6F0DC" stroke={INK} strokeWidth={3} /><text x={0} y={-82} textAnchor="middle" fontSize={44} fill={INK} fontFamily={FONT_BUBBLE}>बचत खाता</text><text x={0} y={60} textAnchor="middle" fontSize={64} fill="#F6F0DC" fontFamily={FONT_DISPLAY}>₹58,000</text></g>
);
export const Keys: React.FC = () => (
  <g><circle cx={-70} cy={0} r={34} fill="none" stroke="#9AA3AE" strokeWidth={12} /><circle cx={-70} cy={0} r={34} fill="none" stroke={INK} strokeWidth={3} />{[0, 1, 2].map((i) => <g key={i} transform={`rotate(${i * 22 - 20} -40 0)`}><rect x={-40} y={-9} width={120} height={18} rx={8} fill="#E6B84A" {...o} strokeWidth={4} /><rect x={50} y={9} width={12} height={20} fill="#E6B84A" stroke={INK} strokeWidth={3} /></g>)}</g>
);
export const Likes: React.FC<{f: number; n?: number}> = ({f, n = 300}) => (
  <g><path d={`M0,40 C-120,-40 -70,-130 0,-70 C70,-130 120,-40 0,40Z`} fill="#E8394A" {...o} transform={`scale(${1 + Math.sin(f / 5) * 0.05})`} /><text x={0} y={-150} textAnchor="middle" fontSize={120} fill="#fff" stroke={INK} strokeWidth={6} paintOrder="stroke" fontFamily={FONT_DISPLAY}>{n}</text></g>
);
export const MirrorP: React.FC = () => (<g><line x1={0} y1={0} x2={-20} y2={-150} {...o} strokeWidth={10} /><ellipse cx={-26} cy={-190} rx={62} ry={44} fill="#E9F6FF" {...o} /><path d="M-60,-200 q22,-28 52,-18" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" /></g>);
export const Receipt: React.FC<{text?: string}> = ({text = 'जमा'}) => (
  <g><path d={`M-110,-200 L110,-200 L110,200 L90,186 L70,200 L50,186 L30,200 L10,186 L-10,200 L-30,186 L-50,200 L-70,186 L-90,200 L-110,186 Z`} fill="#FBF6EA" {...o} strokeWidth={4} />
    {[-130, -96, -62, -28].map((y, i) => <line key={i} x1={-80} y1={y} x2={i === 0 ? 40 : 80} y2={y} stroke="#9a948a" strokeWidth={5} strokeLinecap="round" />)}
    <text x={0} y={0} textAnchor="middle" fontSize={44} fill={INK} fontFamily={FONT_BUBBLE}>रसीद</text><text x={0} y={52} textAnchor="middle" fontSize={50} fill={INK} fontFamily={FONT_DISPLAY}>₹7,00,000</text><text x={0} y={104} textAnchor="middle" fontSize={34} fill={INK} fontFamily={FONT_BUBBLE}>मनसुख शाह</text>
    <g transform="rotate(-14 40 130)"><rect x={-44} y={110} width={170} height={64} rx={8} fill="none" stroke="#C0392B" strokeWidth={6} /><text x={40} y={158} textAnchor="middle" fontSize={50} fill="#C0392B" fontFamily={FONT_DISPLAY}>{text}</text></g></g>
);
export const FanBig: React.FC<{f: number}> = ({f}) => (
  <g><rect x={-12} y={-90} width={24} height={90} fill="#8A8A92" {...o} strokeWidth={4} /><g transform={`rotate(${(f * 9) % 360})`}>{[0, 120, 240].map((a) => <path key={a} d={`M0,-12 L-30,-200 Q0,-230 30,-200 L0,-12z`} fill="#C8C2B0" {...o} strokeWidth={4} transform={`rotate(${a})`} />)}<circle r={26} fill="#8A8A92" {...o} /></g></g>
);
export const Cup: React.FC = () => (<g><path d={`M-50,-70 L50,-70 L38,0 L-38,0Z`} fill="#F6F0DC" {...o} /><path d={`M50,-56 q34,0 28,26 q-6,16 -34,14`} fill="none" stroke={INK} strokeWidth={6} /></g>);
export const Plate: React.FC = () => (<g><ellipse cx={0} cy={0} rx={110} ry={22} fill="#D5DAE0" {...o} /><ellipse cx={0} cy={-8} rx={80} ry={14} fill="#E8C060" /><circle cx={-20} cy={-14} r={7} fill="#B8862A" /><circle cx={24} cy={-12} r={6} fill="#B8862A" /></g>);
export const SherwaniP: React.FC = () => (<g><path d={`M-90,-300 L90,-300 L110,0 L-110,0Z`} fill="#8A3040" {...o} /><path d={`M-30,-300 L0,-220 L30,-300`} fill="#E6B84A" stroke={INK} strokeWidth={4} />{[-200, -150, -100, -50].map((y) => <circle key={y} cx={0} cy={y} r={7} fill="#E6B84A" stroke={INK} strokeWidth={3} />)}</g>);
export const Sign: React.FC<{text: string; w?: number; bg?: string; fg?: string}> = ({text, w = 360, bg = '#2F7A5A', fg = '#fff'}) => (<g><rect x={-w / 2} y={-44} width={w} height={88} rx={10} fill={bg} {...o} /><text x={0} y={16} textAnchor="middle" fontSize={54} fill={fg} fontFamily={FONT_DISPLAY}>{text}</text></g>);
export const Bench: React.FC = () => (<g><rect x={-170} y={-110} width={340} height={22} rx={6} fill="#6E7F86" {...o} /><rect x={-170} y={-190} width={340} height={18} rx={6} fill="#6E7F86" {...o} /><path d={`M-150,-88 v88 M150,-88 v88 M-150,-190 v80 M150,-190 v80`} {...o} strokeWidth={8} /></g>);
export const StampP: React.FC<{text: string}> = ({text}) => (<g transform="rotate(-10)"><rect x={-150} y={-58} width={300} height={116} rx={14} fill="none" stroke="#C0392B" strokeWidth={10} /><text x={0} y={26} textAnchor="middle" fontSize={100} fill="#C0392B" fontFamily={FONT_DISPLAY}>{text}</text></g>);

export const PropView: React.FC<{spec: PropSpec; f: number; prog?: number}> = ({spec, f, prog = 0}) => {
  const {p, s: s0 = 1, r = 0, flip, a = {}, float} = spec;
  const e = prog * prog * (3 - 2 * prog);
  const x = spec.mv ? spec.mv[0] + (spec.mv[1] - spec.mv[0]) * e : spec.x;
  const y = spec.mvy ? spec.mvy[0] + (spec.mvy[1] - spec.mvy[0]) * e : spec.y;
  const pk = spec.pop ? Math.min(1, f / 8) : 1; const s = s0 * (0.6 + 0.4 * (pk * (2 - pk)));
  const fl = float ? Math.sin(f / 26) * 8 : 0;
  let el: React.ReactNode = null;
  switch (p) {
    case 'scooter': el = <Scooter f={f} newMirror={a.newMirror} tiffin={a.tiffin !== false} />; break;
    case 'tiffin': el = <g><rect x={-60} y={-20} width={120} height={50} rx={10} fill="#D5DAE0" {...o} /><rect x={-60} y={34} width={120} height={50} rx={10} fill="#C3C9D1" {...o} /><rect x={-60} y={88} width={120} height={50} rx={10} fill="#D5DAE0" {...o} /><path d="M-70,-20 q70,-100 140,0" fill="none" {...o} strokeWidth={8} /></g>; break;
    case 'glass': el = <Glass f={f} steam={a.steam !== false} />; break;
    case 'flask': el = <g><rect x={-34} y={-150} width={68} height={150} rx={18} fill="#4A7BB5" {...o} /><rect x={-26} y={-186} width={52} height={40} rx={8} fill="#C3C9D1" {...o} /></g>; break;
    case 'watch': el = <Watch h={a.h ?? 7} m={a.m ?? 20} />; break;
    case 'wallclock': el = <WallClock h={a.h ?? 11} m={a.mFrom !== undefined ? a.mFrom + (a.mTo - a.mFrom) * e : (a.m ?? 40)} />; break;
    case 'phone': el = <Phone f={f} screen={a.screen} text={a.text} text2={a.text2} />; break;
    case 'bag': el = <Bag f={f} />; break;
    case 'cash': el = <Cash />; break;
    case 'sneakers': el = <Sneakers />; break;
    case 'chain': el = <Chain />; break;
    case 'counter': el = <Counter text={a.text} />; break;
    case 'stretcher': el = <Stretcher />; break;
    case 'otdoor': el = <OtDoor f={f} />; break;
    case 'chappal': el = <Chappal />; break;
    case 'khakhra': el = <Khakhra />; break;
    case 'mala': el = <Mala />; break;
    case 'passbook': el = <Passbook />; break;
    case 'keys': el = <Keys />; break;
    case 'likes': el = <Likes f={f} n={a.n} />; break;
    case 'mirror': el = <MirrorP />; break;
    case 'receipt': el = <Receipt text={a.text} />; break;
    case 'fanbig': el = <FanBig f={f} />; break;
    case 'cup': el = <Cup />; break;
    case 'plate': el = <Plate />; break;
    case 'sherwani': el = <SherwaniP />; break;
    case 'sign': el = <Sign text={a.text} w={a.w} bg={a.bg} fg={a.fg} />; break;
    case 'stamp': el = <StampP text={a.text} />; break;
    case 'bench': el = <Bench />; break;
  }
  return <g transform={`translate(${x},${y + fl}) rotate(${r}) scale(${(flip ? -1 : 1) * s},${s})`}>{el}</g>;
};
