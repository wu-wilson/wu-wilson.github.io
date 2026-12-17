import type { CSSProperties, FC } from 'react';

/** The hint's base style; the engine drives its `opacity`, `top`, `bottom` and `--hint-stroke`. */
const hintStyle: CSSProperties = {
  position: 'absolute',
  left: '50%',
  transform: 'translateX(-50%)',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 2,
  fontSize: 14,
  // Hidden until the engine shows it, so a load partway through the story never flashes it.
  opacity: 0,
  transition: 'opacity .5s',
  // A cue, not a control: once faded it stays in place over the later captions.
  pointerEvents: 'none',
};

/**
 * The "scroll" cue and its hand-drawn arrow, shown at the top of the story and faded out by the engine.
 * @returns The hint, its arrow nudging on the `.hint-arrow` CSS loop, the one motion the engine
 *   doesn't drive
 */
export const ScrollHint: FC = () => (
  <div data-hint style={hintStyle}>
    <span>scroll</span>
    <svg
      className="hint-arrow"
      width={34}
      height={44}
      viewBox="0 0 26 34"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M13.4 2 Q11.8 12 13.1 21.5 Q13.5 25 12.9 28.5" vectorEffect="non-scaling-stroke" />
      <path d="M5.6 21.8 Q9.4 25.6 12.9 28.9" vectorEffect="non-scaling-stroke" />
      <path d="M20.2 21.2 Q16.6 25.4 13.1 28.7" vectorEffect="non-scaling-stroke" />
    </svg>
  </div>
);
