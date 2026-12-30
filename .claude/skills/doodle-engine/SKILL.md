---
name: doodle-engine
description: How the rAF engine, the stage/stroke data model, the morph/boil/dwell, and the responsive layout fit together — the data-* catalog and the stroke-slot map. Read before touching hooks/useNotebookFilm.ts, lib/film.ts, lib/layout.ts, lib/doodle.ts, or constants/stages.ts.
---

# The doodle engine

The site's motion is one idea: **scroll position → a normalized progress value → the whole drawing's geometry**, computed every animation frame. One SVG, 18 strokes, 12 points each, seven stages. No timeline library, no images.

## Data model (`lib/doodle.ts`, `constants/stages.ts`, `types/doodle.ts`)

- A **stage** is `NS = 18` strokes; a **stroke** is `NP = 12` points (`Point = [x, y]` in the `1600×900` world). Constructors build strokes: `seg` (line), `arc` (elliptical arc, clockwise in degrees from 0 at the right), `ell` (an `arc` all the way round from the top), `circle` (an `ell` with equal radii), `poly` (arc-length-resampled polyline), `box` (a closed rectangle, started mid-edge so the smoothing rounds all four corners), `collapse` (all 12 points parked at one spot — an "unused" stroke). `extent(pts)` returns a stroke's bounding-box width + height, and `isParked(stroke)`, an extent under 6, is the engine's test for "is this stroke really there".
- `STAGES` is the seven finished doodles in scroll order; `ANCHORS` their hand-tuned visual centres; `FILLS` the slots each stage draws as solid ink; `WORK_STAGE` and `TIE_SLOTS` say where the tie is. Coordinates are hand-placed design values — the source of truth. Retune geometry here, never in the engine.
- **Slots are the contract.** Adjacent stages morph stroke-for-stroke, so stroke slot `i` in one stage becomes slot `i` in the next. A slot is a pen stroke's *identity*, not its meaning — what it depicts changes freely: slot 5 is an arm in stage 0, the tie body in stage 4, a steam squiggle in stage 5; slot 2 is an eye in the figure and cat stages and the coffee surface in stage 5. That is why the engine keys fills on slot **and** stage, never on slot alone. A slot a stage doesn't use parks at a `collapse` point. Never reorder a stage's strokes without matching every other stage.

## The engine (`hooks/useNotebookFilm.ts`, `lib/film.ts`)

The hook has the DOM, the events and the loop. Each paint asks `lib/film.ts` for the anchor (`anchorAt`), the strokes (`strokeAt`) and the captions (`stageReveal`) at one scroll position, and places them with the layout from `lib/layout.ts`.

- Progress: `target = scrollY / scrollRange()` (`scrollHeight − innerHeight`), clamped. A resize that changes both the stage's height and the track's length keeps the earlier progress until the visitor scrolls, anywhere but the very top (see `.claude/rules/responsive.md`). Eased each frame: `progress += (target − progress) · EASE` (0.12; 1 under reduced-motion), snapping within `SETTLE_DISTANCE` (0.00005). It starts at the page's current position, so a restarted engine never replays the film.
- **Timeline:** `position = progress·6`, `stage = min(5, floor(position))`. **Dwell** shapes local progress so each finished doodle holds: `smoothstep((position − stage − 0.30) / 0.40)` — hold 30% each side, morph the middle 40%.
- **Morph:** each stroke lerps point-by-point from `STAGES[stage]` to `STAGES[stage+1]` by its own `morph`, from 0 to 1. Strokes are staggered top to bottom (`MORPH_ORDER`, ranked by where each lands, or leaves from if it is parking): starts spread over `MORPH_STAGGER` (0.5) of the morph window, each stroke morphing over the rest, so a transition reads as the next doodle being drawn. The anchor moves with the whole morph instead.
- **Boil (idle wobble):** every `BOIL_MS` (160) a fresh `NS×NP` grid of jitter in `[−1.75, +1.75]` is applied; scaled down for small strokes by the stroke's current extent (`min(1, lerp(extent(from), extent(to), morph) / 110)`) and tapered to 0 at endpoints (`sin(π·i/(n−1))`) so joints stay joined. Skipped under reduced-motion.
- **Rendering:** quadratic-midpoint curves, except the tie (slots 5, 15) renders straight (`L`) while the work stage is on screen so corners stay crisp (`strokePath(pts, sharp)`).
- **Opacity:** driven by comparing `extent()` of the source and target strokes — one headed to / coming from a park point fades over the first / last 20% of its own morph so no dot lingers; slots parked in both stages are hidden outright; and a stroke that pinches to nothing mid-morph fades too, from solid at an extent of 2.5 (`PINCH_SOLID_EXTENT`) to hidden at 0.5 (`PINCH_HIDDEN_EXTENT`).
- **`stageReveal(position, i)`** is the one reveal shape in the engine: `clamp01((position−(i−REVEAL_HALF))·REVEAL_RAMP) · clamp01((i+REVEAL_HALF−position)·REVEAL_RAMP)` (0.5 / 3.2: half a stage, so neighbouring captions never overlap), peaking while stage `i` is on screen. It drives the caption wipes and the tie's switch to sharp corners (stage 4's reveal above 0.5).
- **Fills** follow `FILLS`: the eyes (slots 1, 2) in stages 0, 2 and 4, the parrot's one eye (slot 1) in stage 3, the tie (slots 5, 15) in stage 4, and slot 2 again in stage 5, where it is the **coffee surface** rather than an eye. A fill rides its stroke's morph like the park-point opacity does: solid while both stages fill the slot, fading out over the first 20% of the stroke's morph away from a filled shape and in over the last 20% of one toward it, so it never floods a stroke morphing to or from an unfilled shape.
- **Keyboard focus:** a keyboard `focusin` (`:focus-visible`) inside a caption scrolls to that caption's stage, so tabbing walks the story and focus never lands on a link still clipped out of view. Mouse focus and the focus a browser restores when the window comes back (noted on `blur`) are ignored, so neither rewinds the film.
- **Restored scroll:** on a reload or a step back, the browser can put the scroll back after the engine has started. WebKit can wait until after `load`, and later still on iOS, where another process does the scrolling. A restore looks like any other scroll event, so the engine guesses: until `RESTORE_WAIT_MS` after `load`, a single step from the very top to more than a screen down counts as one, because a visitor rarely moves that far at once. The engine jumps there instead of easing, so the film doesn't replay. Everything else eases, including a restore of a screen or less, and a keyboard focus ends the wait. When the time is up, the timer calls `handleScroll()` itself, because the scroll event can arrive after the wait ends: in a hidden tab, it's held until the visitor comes back.
- Repaints only when scrolling, boiling, or after a stage resize / window resize / font load (a dirty flag). All but the first two also drop the cached layout, so the next paint measures the text and lays the stage out again. The stage resize comes from a `ResizeObserver`, since only `handleResize` re-measures the stage. The same observer watches the captions and the hint, which change size on their own under text-only zoom.
- **Crashes:** React doesn't see an error thrown in an animation frame, so the loop catches a paint's error, keeps it in the `crash` state and doesn't ask for another frame. The hook throws it again on the next render, so React logs it (once on the built site, a few times in dev), `ErrorBoundary` shows the contact links, and unmounting runs the engine's cleanup. The last drawing doesn't stay up, because with the engine stopped nobody could scroll to those links.

## Responsive layout (`lib/layout.ts`)

- Every layout number comes from the **stage's measured box** and its text's heights, never `window.innerWidth`/`innerHeight` — the two diverge while mobile browser chrome animates. See `.claude/rules/responsive.md`.
- Two screen bands (drawing top, caption below); the interpolated anchor is pinned to the drawing band's centre via the `data-zoom` transform. `size = max(0, min(0.65·min(width, height), 500, height − 2·STAGE_MARGIN_PX − CAPTION_GAP_PX − captionBand))` — 500px hard cap; `captionBand` is the measured tallest caption, which gets its room first (the drawing, and then the gap, give way, down to a stage of about 200px).
- **Phone landscape** (`height < 480 && width > height`, and the tallest caption, measured in the side column, fits the stage; otherwise stacked): drawing at 30% width, captions in a right column (`left 56%`, `width 40vw`, narrowed to clear a right-hand safe area, vertically centred), hint pinned above the bottom safe area.
- Captions wipe in via `clip-path: inset(-0.75em X% -0.75em 0)` driven by `stageReveal(position, i)` (the negative top and bottom keep a link's focus ring and tap area whole).

## `data-*` catalog

- `data-zoom` — group the engine transforms (translate + scale); carries the paths' stroke-width.
- `data-s="0".."17"` — the 18 stroke paths, direct children of `data-zoom` (`d`, opacity, fill). Document order **must** match the stroke index.
- `data-ann="0".."6"` — the seven captions (clip-path, pointer-events, position).
- `data-hint` — the scroll cue (opacity, top/bottom, `--hint-stroke` and `--hint-nudge`).

Renaming or removing any of these requires updating the matching engine section. If no element has one of these markers at all, the engine throws an error that names it, so the visitor gets the contact links instead of a page with parts missing. It doesn't count them, so 17 strokes or 6 captions won't throw. Keep the SVG paths in order 0→17 so `querySelectorAll('[data-s]')` lines up with `STAGES`.

The resume link is deliberately **not** in this catalog — it is static, carries no marker, and the engine never looks for it.
