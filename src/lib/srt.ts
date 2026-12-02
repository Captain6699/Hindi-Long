import timing from '../data/timing.json';
export type Cue = {i: number; startFrame: number; endFrame: number; text: string; speaker: string};
export const cues = timing.cues as Cue[];
export const activeCue = (frame: number): Cue | null => {
  // binary search (cues are sorted)
  let lo = 0, hi = cues.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1, c = cues[mid];
    if (frame < c.startFrame) hi = mid - 1;
    else if (frame >= c.endFrame) lo = mid + 1;
    else return c;
  }
  return null;
};
export const sec = (s: number) => Math.round(s * 30);
