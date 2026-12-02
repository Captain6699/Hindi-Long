import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import './lib/font';
import {SHOTS} from './scenes/shots';
import {ShotView} from './scenes/Shot';
import {Mix} from './audio/Mix';
import timing from './data/timing.json';

const fr = (s: number) => Math.round(s * 30);
export const Main: React.FC = () => {
  const total = timing.totalFrames;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {SHOTS.map((s, i) => {
        const from = fr(s.a);
        const next = SHOTS[i + 1];
        const nextOverlap = next && next.tr && next.tr !== 'cut' ? 12 : 0;
        const end = Math.min(total, i + 1 < SHOTS.length ? fr(s.b) + nextOverlap : total);
        const dur = Math.max(1, end - from);
        return (
          <Sequence key={i} from={from} durationInFrames={dur} layout="none">
            <ShotView shot={s} from={from} dur={dur} idx={i} />
          </Sequence>
        );
      })}
      <Mix />
    </AbsoluteFill>
  );
};
