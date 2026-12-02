import React from 'react';
import {Composition} from 'remotion';
import {Main} from './Main';
import timing from './data/timing.json';
import {W, H, FPS} from './config';
export const Root: React.FC = () => <Composition id="Main" component={Main} width={W} height={H} fps={FPS} durationInFrames={timing.totalFrames} />;
