import type { FC } from 'react';

import { NS } from '../lib/doodle';

import { STROKE_WIDTH } from '../constants/animations';

/**
 * The one SVG: the `NS` stroke paths (`data-s`) in the group the engine places and scales (`data-zoom`).
 * @returns The doodle SVG, its paths empty until the engine paints their `d`, opacity and fill
 */
export const DoodleStage: FC = () => (
  // It draws in the inherited `currentColor`, so a forced-colors theme recolours it with the text, and
  // stays hidden from assistive tech, since the captions carry its meaning in prose.
  <svg
    viewBox="0 0 1600 900"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
  >
    <g data-zoom strokeWidth={STROKE_WIDTH}>
      {Array.from({ length: NS }, (_, i) => (
        <path key={i} data-s={i} />
      ))}
    </g>
  </svg>
);
