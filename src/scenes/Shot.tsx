import React from 'react';
import {useCurrentFrame, interpolate, AbsoluteFill} from 'remotion';
import {Background, GROUND_Y} from '../components/Background';
import {Character, PoseKey, Expr} from '../components/Character';
import {PropView} from '../components/Props';
import {GradeOverlay, gradeFilter, Fx, Emote, SpeechBubble, paginate, Caption, TimeCard, ChapterCard, UiCard} from '../components/Overlays';
import {cues} from '../lib/srt';
import {LOOKS} from '../components/looks';
import {W, H} from '../config';
import type {Shot as ShotT} from './types';

const ease = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const ShotView: React.FC<{shot: ShotT; from: number; dur: number; idx: number}> = ({shot, from, dur, idx}) => {
  const lf = useCurrentFrame();
  const gf = from + lf;
  const span = Math.max(1, Math.round((shot.b - shot.a) * 30));
  const prog = Math.min(1, lf / span), e = ease(prog);
  const [z0, z1] = shot.z ?? [1.0, 1.06];
  const z = lerp(z0, z1, e);
  const px = lerp(shot.px?.[0] ?? 0, shot.px?.[1] ?? 0, e);
  const py = lerp(shot.py?.[0] ?? 0, shot.py?.[1] ?? 0, e);
  // shake pulses
  let sx = 0, sy = 0;
  for (const t0 of shot.shake ?? []) {
    const d = lf - Math.round((t0 * 30) - from);
    if (d >= 0 && d < 14) { const k = (1 - d / 14) * 12; sx += Math.sin(d * 2.7) * k; sy += Math.cos(d * 3.3) * k; }
  }
  // transitions in
  const tr = shot.tr ?? 'cut';
  let opacity = 1, tx = 0, blurT = 0;
  if (tr === 'fade') opacity = interpolate(lf, [0, 10], [0, 1], {extrapolateRight: 'clamp'});
  if (tr === 'dip') opacity = interpolate(lf, [0, 12], [0, 1], {extrapolateRight: 'clamp'});
  if (tr === 'whip') { const k = interpolate(lf, [0, 9], [1, 0], {extrapolateRight: 'clamp'}); tx = k * W * 0.9; blurT = k * 14; }
  if (shot.fadeOut) opacity *= interpolate(lf, [span - shot.fadeOut, span], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  const active = cues.find((c) => gf >= c.startFrame && gf < c.endFrame) ?? null;
  const speaker = active && active.speaker !== 'NARRATOR' ? active.speaker : null;

  const charEls = (shot.chars ?? []).map((c, i) => {
    let x = c.x, flip = c.flip;
    if (c.walk) { const sp = c.run ? 1.0 : 1.0; x = lerp(c.walk[0], c.walk[1], Math.min(1, prog * sp)); flip = c.walk[1] < c.walk[0] ? !c.flip : c.flip; }
    const expr = Array.isArray(c.expr) ? ([...c.expr].reverse().find(([t]) => lf >= t)?.[1] ?? c.expr[0][1]) : (c.expr ?? 'neutral');
    return <Character key={i} who={c.who} x={x} y={c.y ?? GROUND_Y} scale={c.s ?? 1.5} flip={flip} pose={c.pose as PoseKey} expr={expr as Expr} speaking={speaker === c.who} gf={gf} lf={lf} walk={!!c.walk} sit={c.sit} silhouette={c.sil} blur={c.blur} tilt={c.tilt} />;
  });
  const props = shot.props ?? [];
  const pb = props.filter((p) => (p.z ?? 'b') === 'b'), pf = props.filter((p) => p.z === 'f');

  // bubbles
  const bubbles: React.ReactNode[] = [];
  if (active && speaker && !shot.nob) {
    const pages = paginate(active.text.replace(/[“”]/g, ''), 24, 2);
    const total = pages.reduce((s, p) => s + p.join('').length, 0);
    let acc = 0; const span2 = active.endFrame - active.startFrame;
    const sc = (shot.chars ?? []).find((c) => c.who === speaker);
    let bx = W / 2, by = 250, tail = false;
    if (sc) {
      const look = LOOKS[sc.who]; const s = (sc.s ?? 1.5) * (look?.scale ?? 1);
      const cx = sc.walk ? lerp(sc.walk[0], sc.walk[1], prog) : sc.x;
      bx = cx; by = Math.max(250, (sc.y ?? GROUND_Y) - 430 * s - 8); tail = true;
    }
    pages.forEach((p, k) => {
      const w = p.join('').length / total; const f0 = active.startFrame + Math.round(span2 * acc); acc += w; const f1 = active.startFrame + Math.round(span2 * acc);
      bubbles.push(<SpeechBubble key={active.i + '-' + k} lines={p} x={bx} y={by} tail={tail} f0={f0 - from} f1={f1 - from} lf={lf} loud={sc ? (sc.s ?? 1.5) > 2.4 : false} />);
    });
  }
  const emotes = (shot.em ?? []).map((m, i) => {
    const c = (shot.chars ?? [])[m.who]; if (!c) return null;
    const look = LOOKS[c.who]; const s = (c.s ?? 1.5) * (look?.scale ?? 1);
    const cx = c.walk ? lerp(c.walk[0], c.walk[1], prog) : c.x;
    return <Emote key={i} k={m.k} x={cx + 60 * s + (m.dx ?? 0)} y={(c.y ?? GROUND_Y) - 470 * s + (m.dy ?? 0)} lf={lf} at={Math.round(m.at * 30 - from)} dur={m.dur ?? 40} />;
  });
  const hasCU = (shot.chars ?? []).some((c) => (c.s ?? 1.5) > 2.4);
  return (
    <AbsoluteFill style={{opacity, transform: `translateX(${tx}px)`, filter: blurT ? `blur(${blurT}px)` : undefined}}>
      <AbsoluteFill style={{filter: gradeFilter(shot.g)}}>
        <AbsoluteFill style={{transform: `translate(${px + sx}px,${py + sy}px) scale(${z})`, transformOrigin: `50% ${hasCU ? 45 : 58}%`}}>
          <Background loc={shot.loc} mode={shot.mode} f={gf} pan={px * 0.15} blur={shot.bgblur ?? (hasCU ? 5 : 0)} />
          <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
            {pb.map((p, i) => <PropView key={'b' + i} spec={p} f={lf} prog={prog} />)}
            {charEls}
            {pf.map((p, i) => <PropView key={'f' + i} spec={p} f={lf} prog={prog} />)}
          </svg>
          <Fx kinds={shot.fx ?? ['dust']} f={gf} />
        </AbsoluteFill>
      </AbsoluteFill>
      <GradeOverlay g={shot.g} f={gf} bloom={shot.bloom} />
      {emotes}
      {bubbles}
      {(shot.cap ?? []).map((c, i) => <Caption key={i} spec={c} lf={lf} f0={from} />)}
      {shot.time && <TimeCard text={shot.time.t} a={shot.time.a} b={shot.time.b} lf={lf} f0={from} />}
      {shot.ui && <UiCard k={shot.ui.k} a={shot.ui.a} b={shot.ui.b} lf={lf} f0={from} />}
      {shot.ch && <ChapterCard n={shot.ch.n} title={shot.ch.t} lf={lf} />}
    </AbsoluteFill>
  );
};
