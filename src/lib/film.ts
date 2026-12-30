import { clamp01, extent, isParked, lerp, NP, NS, smoothstep, strokePath } from './doodle';

import {
  BOIL_AMP,
  BOIL_FULL_EXTENT,
  DWELL_HOLD,
  DWELL_MORPH,
  FADE_SHARE,
  MORPH_STAGGER,
  PINCH_HIDDEN_EXTENT,
  PINCH_SOLID_EXTENT,
  REVEAL_HALF,
  REVEAL_RAMP,
} from '../constants/animations';
import { ANCHORS, FILLS, STAGES, TIE_SLOTS, WORK_STAGE } from '../constants/stages';

import type { Point, Stroke } from '../types/doodle';

interface StrokeFrame {
  d: string;
  opacity: number;
  fill: number;
}

export const LAST_STAGE = STAGES.length - 1;

const STAGGER_SPAN = DWELL_MORPH * MORPH_STAGGER;

const meanY = (stroke: Stroke): number => stroke.reduce((sum, [, y]) => sum + y, 0) / stroke.length;

const MORPH_ORDER: number[][] = STAGES.slice(0, -1).map((from, stage) => {
  const to = STAGES[stage + 1];
  const meanYs = from.map((stroke, slot) => meanY(isParked(to[slot]) ? stroke : to[slot]));
  const topToBottom = meanYs.map((_, slot) => slot).sort((a, b) => meanYs[a] - meanYs[b]);
  return meanYs.map((_, slot) => topToBottom.indexOf(slot) / (NS - 1));
});

export const makeJitter = (): Stroke[] =>
  Array.from({ length: NS }, () =>
    Array.from({ length: NP }, (): Point => [
      (Math.random() - 0.5) * BOIL_AMP,
      (Math.random() - 0.5) * BOIL_AMP,
    ])
  );

export const stageReveal = (position: number, stage: number): number =>
  clamp01((position - (stage - REVEAL_HALF)) * REVEAL_RAMP) *
  clamp01((stage + REVEAL_HALF - position) * REVEAL_RAMP);

const morphStartStage = (position: number): number => Math.min(LAST_STAGE - 1, Math.floor(position));

export const anchorAt = (position: number): Point => {
  const stage = morphStartStage(position);
  const morph = smoothstep((position - stage - DWELL_HOLD) / DWELL_MORPH);
  const [fromX, fromY] = ANCHORS[stage];
  const [toX, toY] = ANCHORS[stage + 1];
  return [lerp(fromX, toX, morph), lerp(fromY, toY, morph)];
};

export const strokeAt = (position: number, slot: number, jitter: Stroke): StrokeFrame => {
  const stage = morphStartStage(position);
  const from = STAGES[stage][slot];
  const to = STAGES[stage + 1][slot];
  const delay = STAGGER_SPAN * MORPH_ORDER[stage][slot];
  const morph = smoothstep(
    (position - stage - DWELL_HOLD - delay) / (DWELL_MORPH - STAGGER_SPAN)
  );

  const boil = Math.min(1, lerp(extent(from), extent(to), morph) / BOIL_FULL_EXTENT);
  const points = from.map(([x, y], i): Point => {
    const taper = Math.sin((Math.PI * i) / (NP - 1));
    return [
      lerp(x, to[i][0], morph) + jitter[i][0] * boil * taper,
      lerp(y, to[i][1], morph) + jitter[i][1] * boil * taper,
    ];
  });

  const fade = (before: boolean, after: boolean): number => {
    if (before && after) return 1;
    if (before) return Math.max(0, 1 - morph / FADE_SHARE);
    if (after) return clamp01((morph - (1 - FADE_SHARE)) / FADE_SHARE);
    return 0;
  };
  const drawnBefore = !isParked(from);
  const drawnAfter = !isParked(to);
  const pinchOpacity = clamp01(
    (extent(points) - PINCH_HIDDEN_EXTENT) / (PINCH_SOLID_EXTENT - PINCH_HIDDEN_EXTENT)
  );
  const sharp = TIE_SLOTS.includes(slot) && stageReveal(position, WORK_STAGE) > 0.5;

  return {
    d: strokePath(points, sharp),
    opacity: drawnBefore && drawnAfter ? pinchOpacity : fade(drawnBefore, drawnAfter),
    fill: fade(FILLS[stage].includes(slot), FILLS[stage + 1].includes(slot)),
  };
};
