import React from 'react';
import {Audio, Sequence, staticFile, useCurrentFrame, interpolate} from 'remotion';
import {cues} from '../lib/srt';
import timing from '../data/timing.json';
import {VOICE_GAIN, MUSIC_TALK, MUSIC_GAP, SFX_GAIN} from '../config';
import {SFX} from './sfx';

const fr = (s: number) => Math.round(s * 30);
// distance in frames to nearest spoken cue (0 while speaking)
const near = (f: number) => {
  let m = 9999;
  for (const c of cues) { const d = f < c.startFrame ? c.startFrame - f : f > c.endFrame ? f - c.endFrame : 0; if (d < m) m = d; if (c.startFrame > f + 60) break; }
  return m;
};
// music plan: [start s, end s, file, offset into file s, level multiplier]
const PLAN: Array<[number, number, string, number, number]> = [
  [0, 44, 'dark-suspense', 0, 0.8], [44, 134, 'ektara', 0, 1.0], [134, 200, 'sitar-tabla', 0, 1.0], [200, 277, 'dark-suspense', 40, 0.9],
  [277, 353, 'soft-piano', 0, 1.0], [353, 430, 'sad-violin-piano', 0, 1.0], [430, 500, 'dark-suspense', 0, 0.8],
  [504, 636, 'sad-violin-piano', 150, 1.1], [636, 675, 'calm-piano', 20, 1.0], [675, 716, 'flute', 0, 1.0],
];
const FILE_LEN: Record<string, number> = {'dark-suspense': 120, ektara: 78, 'sitar-tabla': 51, 'soft-piano': 86, 'sad-violin-piano': 407, 'calm-piano': 194, flute: 66};
const XF = 2.5;

const Track: React.FC<{p: [number, number, string, number, number]}> = ({p}) => {
  const [a, b, file, off, mul] = p;
  const len = FILE_LEN[file];
  // loop manually by chaining sequences so the offset is honoured
  const segs: React.ReactNode[] = []; let t = a, o = off, k = 0;
  while (t < b) {
    const room = Math.min(b - t, len - o);
    segs.push(<Sequence key={k++} from={fr(t)} durationInFrames={Math.max(1, fr(room))}><TrackAudio file={file} off={o} a={a} b={b} mul={mul} base={fr(t)} /></Sequence>);
    t += room; o = 0;
  }
  return <>{segs}</>;
};
const TrackAudio: React.FC<{file: string; off: number; a: number; b: number; mul: number; base: number}> = ({file, off, a, b, mul, base}) => (
  <Audio src={staticFile(`music/${file}.mp3`)} startFrom={fr(off)} volume={(lf) => {
    const f = base + lf;
    const duck = interpolate(near(f), [0, 18], [MUSIC_TALK, MUSIC_GAP], {extrapolateRight: 'clamp'});
    const fade = Math.min(interpolate(f, [fr(a), fr(a + XF)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), interpolate(f, [fr(b - XF), fr(b)], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
    // silence before the peak line "chai pi le, beta"
    const cut = interpolate(f, [fr(498), fr(500.5), fr(505.0), fr(509)], [1, 0, 0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    return duck * fade * mul * cut;
  }} />
);

export const Mix: React.FC = () => {
  const end = timing.totalFrames;
  return (
    <>
      <Audio src={staticFile('voice.mp3')} volume={VOICE_GAIN} />
      {PLAN.map((p, i) => <Track key={i} p={p} />)}
      {SFX.map((s, i) => (
        <Sequence key={'s' + i} from={fr(s.t)} durationInFrames={Math.min(90, Math.max(1, end - fr(s.t)))}>
          <Audio src={staticFile(`sfx/${s.f}.wav`)} volume={SFX_GAIN * (s.v ?? 0.8)} />
        </Sequence>
      ))}
    </>
  );
};
