/** The doodle film's timing, motion and layout constants, all hand-tuned: retune, don't re-derive. */

/** Total scroll length of the story, in `vh`. Longer = slower morphs per scene. */
export const SCROLL_LENGTH_VH = 800;

/** Low-pass factor easing the painted progress toward the scroll target each frame (1 = instant). */
export const EASE = 0.12;

/** Boil retick period in ms — how often the idle wobble picks fresh jitter offsets. */
export const BOIL_MS = 160;

/** Boil jitter amplitude in world px (offsets are uniform in `[-AMP/2, +AMP/2]`). */
export const BOIL_AMP = 3.5;

/** The fraction of each stage's segment a finished doodle holds on either side of its morph. */
export const DWELL_HOLD = 0.3;

/** The middle fraction of each stage segment over which the morph actually happens. */
export const DWELL_MORPH = 0.4;

/** The share of the morph window the strokes' top-to-bottom starts spread over (0: all at once). */
export const MORPH_STAGGER = 0.5;

/** Half-width of a stage's reveal window, in stages: half, so one caption closes as the next opens. */
export const REVEAL_HALF = 0.5;

/** How steeply a reveal window ramps in and out; higher = snappier edges, `1/RAMP` stages wide. */
export const REVEAL_RAMP = 3.2;

/** Pen stroke width in world units (SVG `stroke-width`). */
export const STROKE_WIDTH = 2.6;

/** The world-unit width the group scale maps to `D` px; it matches `DOODLE_MAX_PX` only by chance. */
export const DOODLE_WORLD_SIZE = 500;

/** Hard cap on the drawing's on-screen size in px, so the doodle can't balloon on wide viewports. */
export const DOODLE_MAX_PX = 500;

/** Vertical gap in px between the drawing band and the caption band. */
export const CAP_GAP = 36;

/** Scroll fraction past which the "scroll" hint fades out. */
export const HINT_FADE = 0.02;

/** The hint arrow's nudge travel in px, kept equal to the `hint-nudge` keyframe in `index.css`. */
export const HINT_NUDGE_PX = 9;
