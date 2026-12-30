---
name: design-tokens
description: wilsonwu.io's exact color tokens, font, type scale, the graph-paper grid, and animation timing. Read before writing any styling.
---

# wilsonwu.io design tokens

A warm graph-paper doodle: cream page, a school-blue grid, ink strokes, one handwriting font, one teal accent for links. Light, single theme — no dark mode.

## Color tokens

Stored as **space-separated RGB channels** on `:root` in `src/index.css` (hex below), read as `rgb(var(--token))`, with an alpha where one is needed. Never hardcode hex — not in components, not in the engine (its fills are `currentColor` with a `fill-opacity`, inheriting the page's `--ink` text colour).

```css
:root {
  --paper: 251 250 246;    /* #FBFAF6  the page — fills the viewport */
  --ink: 38 36 31;         /* #26241F  all strokes + primary text */
  --ink-soft: 87 84 75;    /* #57544B  dimmed work-history lines */
  --link: 47 111 106;      /* #2F6F6A  links */
  --link-hover: 31 79 75;  /* #1F4F4B  link hover */
  --grid: 223 231 240;     /* #DFE7F0  the school-blue graph-paper rules */
}
```

`tailwind.config.js` maps only `paper` and `ink`, the two the base styles `@apply`, as `rgb(var(--token))`.

## Font

- **Gloria Hallelujah** — the only family, the `body` default (`font-hand`). All text — captions, links, the scroll cue — uses it. Self-hosted as `public/fonts/gloria-hallelujah.woff2` (latin subset, `font-display: swap`), declared in `index.css` and preloaded from `index.html`.

## Type scale

Fluid `clamp()`s in `index.css` — there are no breakpoints, so these are the whole scale:

- **Captions** (`[data-ann]`): `clamp(15px, min(2.2vw, 3.5vh), 24px)`. The `3.5vh` term is deliberate — a width-only scale would inflate captions when a phone rotates. Rationale in `.claude/rules/responsive.md`.
- **Fallback** (`.fallback`): a flat `20px`, with a `line-height` of at least `--tap-size` so every link is a full tap target.
- **Resume link** (`.resume-link`): `clamp(13px, 1.15vw, 17px)` — subordinate to the captions everywhere but very short, wide windows (under ~486px tall and over ~1300px wide), where the captions follow height down to their floor.
- **Scroll hint**: a flat `14px`. Work-history sub-lines and contact links are `0.85em` of the caption. Contact links take `line-height: 2`, and a gap that keeps them at least `--tap-size` (44px) apart, so their tap areas never overlap.

## Graph paper

- `.graph-paper` paints the fixed stage: two 1px `--grid` linear-gradients over `--paper`, `background-size: 28px 28px` — a school-blue grid on both axes.
- Applied once on the stage root; never per element.

## Strokes & fills

- The doodle SVG: `stroke: currentColor`, inheriting the page's ink text colour, `stroke-width: 2.6` (`STROKE_WIDTH`), round caps/joins, `fill: none`. That is 2.6 **world** units — the group scale and the slice scale cancel, so on screen it renders at `STROKE_WIDTH × size / DOODLE_WORLD_SIZE` px, where `size` is the drawing's width in px, i.e. 2.6px only at the 500px cap and thinner as the drawing shrinks.
- **One pen for the whole page.** The scroll arrow takes that same px value from `--hint-stroke` (engine-set, because `size` depends on the measured captions) with `non-scaling-stroke`, floored at 1px so it survives a drawing shrunk away at high zoom; the link underlines (`ScribbleLink`) are a deliberate exception at a flat 1.6px, since they are subordinate chrome rather than part of the drawing.
- The engine turns fills on for the slots `FILLS` lists, as `currentColor` with a `fill-opacity`: the tie (strokes 5, 15) fills solid ink during the work stage; the eyes (strokes 1, 2) fill during the stick-figure and cat stages, and stroke 1 alone during the parrot stage; the coffee surface reuses an eye slot's fill during the coffee stage.

## Animation timing

- `index.css`: `body` is `800vh` tall, the whole scroll track, so longer is slower.
- `constants/animations.ts`: `EASE` (0.12/frame progress low-pass, 1 under reduced-motion), `SETTLE_DISTANCE` (0.00005, how close progress gets before it snaps to the scroll), `RESTORE_WAIT_MS` (1000, how long after `load` the browser may still restore the scroll), `BOIL_MS` (160, idle-wobble retick), `BOIL_AMP` (3.5, wobble amplitude), `BOIL_FULL_EXTENT` (110, the size of stroke that gets the whole wobble), `DWELL_HOLD`/`DWELL_MORPH` (0.30 / 0.40, the hold-then-morph shaping), `MORPH_STAGGER` (0.5, how much of each morph the strokes' top-to-bottom starts spread over), `FADE_SHARE` (0.2, how much of a stroke's morph its fade in or out takes), `REVEAL_HALF`/`REVEAL_RAMP` (0.5 / 3.2, the reveal-window shape behind every caption wipe and the tie's sharp-corner switch), `STROKE_WIDTH` (2.6), `DOODLE_WORLD_SIZE`/`DOODLE_MAX_PX` (both 500 — the nominal doodle width in world units and the on-screen px cap; equal by coincidence, retune separately), `CAPTION_GAP_PX` (36, drawing→caption gap), `HINT_FADE` (0.02), `HINT_NUDGE_PX` (9 — the arrow bob's travel; the engine passes it to the `hint-nudge` keyframe as `--hint-nudge`, and the layout leaves room for it, since a transform never reaches layout). The other layout margins and shares are in `.claude/rules/responsive.md`.
- Geometry counts live in `lib/doodle.ts`: `NP` (12 points/stroke), `NS` (18 strokes/stage).
- The only CSS-side motion is the scroll cue: an `opacity` transition on the hint, and `hint-nudge` on its arrow — a 9px bob, 1.1s `ease-in-out` each way on `alternate` (2.2s round trip, seamless reversal). `prefers-reduced-motion`: `index.css` removes transitions and animations; the engine snaps progress and skips the boil.
