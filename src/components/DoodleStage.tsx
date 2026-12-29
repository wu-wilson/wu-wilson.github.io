import type { FC } from 'react';

import { NS } from '../lib/doodle';

import { STROKE_WIDTH, WORLD_HEIGHT, WORLD_WIDTH } from '../constants/animations';

export const DoodleStage: FC = () => (
  <svg
    viewBox={`0 0 ${WORLD_WIDTH} ${WORLD_HEIGHT}`}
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
