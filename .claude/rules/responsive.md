---
paths:
  - "src/**/*.ts"
  - "src/**/*.tsx"
  - "src/**/*.css"
---

# Responsive Design

One implementation, made responsive by the engine's layout math — not by media queries or separate component trees. `layoutStage` works out the layout from the **stage's own measured box**, and the engine redoes it whenever the stage or its text changes size, so it adapts continuously as the surface changes.

**Measure the stage, never `window.innerWidth`/`innerHeight`.** The two diverge while mobile browser chrome animates — the window reports the visual viewport, the fixed stage keeps its own size — so window-derived layout paints the drawing into a surface it was not measured for, mis-sizing it and detaching it from the captions. A `ResizeObserver` on the stage re-measures it and has the next paint redo the layout; `resize` is the fallback. It watches the captions and hint too, since text-only zoom resizes them without touching the stage. It would also catch a font that arrives late, but in Chromium and WebKit the new text would spend a frame in the old layout, so `document.fonts.ready` redoes the layout as well.

## The layout system (`lib/layout.ts`)

- **Two screen bands per stage** — drawing on top, caption below — so the caption top sits at the same height for every stage. The drawing's interpolated anchor is pinned to the drawing band's centre via the `data-zoom` group transform.
- `pxPerUnit = max(width / WORLD_WIDTH, height / WORLD_HEIGHT)` is the SVG slice scale, the same one the browser applies because the SVG fills the stage; `doodleScale = size / (500 · pxPerUnit)` the group scale.
- **Caption band height** `captionBand` is the measured tallest caption `offsetHeight` (min 60). It fixes the drawing band at one height for every stage — but the **scroll hint sits `HINT_GAP_PX` under stage 0's own caption**, because `HINT_FADE` retires the hint before any other caption appears. Reserving the tallest caption's height for it would push it to the floor for no reason.
- The hint's bottom clamp subtracts its measured height, `HINT_MARGIN_PX` **and `HINT_NUDGE_PX`**. The arrow's bob is a `transform`, so it never reaches layout; anything positioning the hint has to account for that travel by hand.
- **Drawing size** `size = max(0, min(0.65·min(width, height), 500, height − 2·STAGE_MARGIN_PX − CAPTION_GAP_PX − captionBand))` — a **500px hard cap** keeps the doodle from ballooning on desktop/ultrawide, and the `height − …` term shrinks it to fit shorter stages. The caption always wins: on a stage too short for both (a page zoomed to 200% on a phone), the drawing shrinks as far as it must, to nothing and without the `CAPTION_GAP_PX` if need be, so the caption keeps its room. That holds down to a stage of about 200px tall (narrow stages need the most), including WCAG's 320×256 reflow size; shorter than that (400% zoom on a short laptop screen), the tallest caption still runs past the stage.
- **Phone landscape** (`height < 480 && width > height`, and the tallest caption fits the side column, measured at that width; a zoomed-in page whose column is too narrow falls back to the stacked layout): the drawing centres at 30% of width and the captions move to a right column (`left: 56%`, `width: 40vw`, vertically centred) that ends short of a right-hand notch's safe area; the drawing is sized `size = min(0.78·height, 0.42·width)` instead, with no caption band to subtract, and the scroll hint pins to the bottom, above the home indicator's inset. The hook writes the CSS for both: `placeCaptions` sets the side column and `applyLayout` pins the hint.

## Caption type scale

The caption scale (values in the `design-tokens` skill) is **height-aware on purpose**. A width-only `vw` scale would inflate captions from 15px to ~18.6px when a phone rotates — same physical screen, bigger text — so a `vh` term pins every phone, in either orientation, to the 15px floor. Larger screens sit at or near the 24px cap: on most desktops and ultrawides both terms clear it, a short laptop window lands just under it on the `vh` term (23px at 1366×657), and a portrait tablet follows `vw`. Any future fluid type on this site should be sized the same way; don't use a bare `vw` scale.

## The resume link

The one persistent fixture. It sits in the **top-right in every orientation**, with no breakpoint, and stays pinned because it's absolutely positioned in the fixed stage. It renders last in `Notebook`: anything after it could cover it and take its clicks. In `.resume-link` (`index.css`):

- Insets are fluid and safe-area-aware — `top: max(clamp(14px, 2.2vh, 28px), env(safe-area-inset-top))`, `right` likewise on `2.2vw`/`40px` — so the link breathes on ultrawide (40px in) and tucks in on a phone (16px in). Its type scale is in the `design-tokens` skill.
- The `env(...)` terms matter: `viewport-fit=cover` makes notch and rounded-corner insets real, and they land on the left/right edges in landscape.
- **The box stays shrink-wrapped to the word, so nothing in flow inside it may be percentage-sized.** With no `width` on an absolutely positioned box the width is shrink-to-fit, which makes an in-flow percentage child a cyclic percentage that each engine resolves its own way — Safari once stretched the whole link to the 300px default replaced width. The hand-drawn underline (the shared `.scribble` rule every `ScribbleLink` uses) is therefore positioned rather than in flow (`left: 0; bottom: 0; width: 100%`), with `.resume-link`'s `padding-bottom: 0.5em` reserving its band, keeping it out of the shrink-to-fit pass. Keep its `width: 100%`: an absolutely positioned SVG ignores `right` and takes its width from the viewBox ratio. Keep any future decoration out of flow the same way.
- **What keeps it clear is the caption type scale above, not a breakpoint.** In the landscape branch the caption column is vertically centred on the right, so its height — driven by font size — is what decides whether it reaches the corner. At 15px, current phones in landscape clear it by at least 58px full-screen. If you ever raise the caption size, re-measure this before assuming it still fits.

## Tap areas

Every link takes taps over at least 44×44px, the `--tap-size` in `index.css`. Parrot's design skill asks for that size, and it matches WCAG 2.5.5, [Target Size (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html). `a::after` reaches past the link to make up the difference, so nothing looks different, and it's out of flow, so it can't stretch the resume link. The engine clips captions 0.75em outside their box to leave room for it.

Stacked links have to sit at least `--tap-size` apart, as the contact links do, or each one takes over part of the one above. The contact links use a gap for this, because line height would also add space above the first link and below the last. That makes the caption at least 192px tall on a 390px phone instead of 173px, and the tallest one on every phone, which moves all the scenes in portrait. `.fallback` can use line height, because nothing there depends on its height.

## Targets

Verify all four render cleanly in Chromium: **mobile portrait** (390×844), **phone landscape** (844×390 — the side-by-side layout), **desktop** (1440×900), and **ultrawide** (3440×1440 — the 500px cap holds). Then check desktop in Firefox, and mobile and desktop in WebKit. No layout should need a CSS breakpoint. Also check a short phone window (390×400), the reflow size 320×256, and a zoomed page — 195×375 (a phone at 200%) and 455×217 (a laptop at 300%) — where no caption may clip.

When checking a persistent fixture, test it against the **two tallest captions** (stage 4, the work history, and stage 6, the contact links) at each size — which one collides first depends on how each wraps — and include very short landscape windows, where width matters as much as height: the caption column is `40vw`, so a narrower window wraps them taller. Current phones in landscape clear by 28px or more even with their browser bars showing. From 700px wide, no line of text comes closer than about 10px at 243px tall, or 1px at 225px. A first-generation iPhone SE's 568px with its toolbars just touches.

## Viewport & safe areas

- `index.html` sets `viewport-fit=cover`; the paper stage fills notch/home-indicator insets.
- The engine's `scrollRange()` (`scrollHeight − innerHeight`) keeps `window.innerHeight` — how far the page scrolls is a document question, not a stage one. It is the one thing the window is still the right source for; layout is not.
- The scroll track is sized in `vh` while the browser keeps `scrollY` in px, so a resize can move the story. When the stage's height and the track's length both change (going fullscreen, docking devtools at the bottom, rotating a phone), `handleResize` scrolls to the same progress so the visitor keeps their place. `heldY`, the `scrollY` it lands on, keeps that progress until they scroll, rather than reading it back from `scrollY`: browsers round it, and over a slow drag of the window's edge the rounding adds up.
- If only one of the two changes, `handleResize` must not scroll. A phone's browser bars change the stage's height but not `vh`, and in some WebKit versions a `scrollTo` would stop a scroll in progress. The track's length changes alone when WebKit starts the engine before `index.css` has loaded, and scrolling then could undo the position a reload restores. The same goes for a visitor at the very top (`target` is 0): there's no place to keep, and the browser may have just restored a scroll the engine hasn't read yet.
- The stage is `position: fixed; inset: 0`, so its box tracks browser chrome as it shows/hides and the drawing follows. Do not swap the layout math to a fixed `vh` or to `window.inner*`.
- `html { overflow-x: clip }` — the site only ever scrolls vertically; never allow horizontal overflow.

## States

- Every surface has designed content — no blank frames. There are no images to fail, no empty states: the whole page is generated SVG plus captions, always present.
- Captions start fully clipped (`clip-path: inset(0 100% 0 0)`) so nothing flashes before the first paint; the engine wipes each in as its stage arrives. The hint starts at `opacity: 0` for the same reason.
