---
paths:
  - "index.html"
  - "src/**/*.ts"
  - "src/**/*.tsx"
  - "src/**/*.css"
---

# Responsive layout

These are the reasons behind `lib/layout.ts`, and behind the parts of the engine and `index.css` that deal with size.

## Measuring

- **The layout math uses the stage's own box, never `window.innerHeight` or `vh`.** While a phone's browser bars move, the window and the stage are different heights, so a drawing sized from the window comes out wrong and drifts away from its caption. The stage is `position: fixed` with `inset: 0`, so its box follows the bars.
- **The `ResizeObserver` is what triggers a new layout.** The `resize` event is only the fallback, because it doesn't reliably fire when the stage's own box moves. Nothing else measures the stage again, so a missed resize wouldn't fix itself on the next paint.
- It watches the captions and the scroll cue too, because text-only zoom resizes them and not the stage.
- `document.fonts.ready` also asks for a new layout, or Chromium and WebKit would show a late font in the old layout for a frame. It never rejects, so it doesn't need a `.catch`.
- Place a caption for a layout before measuring it, because the column's width decides its height.
- `pxPerUnit` has to match the scale the browser gives the SVG, which works because the SVG fills the stage and uses `slice`.

## Layout

- **Stacked** puts the drawing above the caption, with the doodle's anchor in the centre of the drawing's space. The caption's space fits the tallest caption, so while there's a drawing, every caption starts at the same height.
- **The caption always wins.** On a short stage the drawing shrinks, to nothing if it has to, and the gap goes with it. From 320px wide, every caption fits down to about 200px tall. On anything shorter, the tallest one runs past the stage.
- **Phone landscape** puts the captions in a column beside the drawing, but only if the tallest one fits below the resume link. A zoomed-in page often goes back to stacked. The column stops short of a notch on the right, and the scroll cue sits above the home indicator. The CSS for both is in the hook, in `placeCaptions` and `applyLayout`.
- **The scroll cue** sits `HINT_GAP_PX` under the first caption when stacked, not under the space for the tallest one, because it's gone before any other caption shows. Its bob is a `transform`, which layout never sees, so its lowest position leaves room for `HINT_NUDGE_PX` on top of `HINT_MARGIN_PX`.
- `DOODLE_MAX_PX` keeps the drawing from getting huge on desktop and ultrawide. `DOODLE_WORLD_SIZE` is the same number by coincidence, so change them separately.
- **Caption size depends on the height as well as the width.** With `vw` alone, text would grow when a phone turns sideways. The `vh` term keeps it at about 15px either way up. Size any other fluid text the same way.

## The scroll track

- `body` is the track, and a longer one makes a slower story. Its height is in `index.css`, not in React, because a browser can restore the scroll before React renders. If the page is still short, the visitor lands back at the start. The fallback page turns the height off, so it doesn't scroll for nothing.
- How far the page scrolls does depend on the window, not the stage, so `scrollRange()` keeps `window.innerHeight`.
- **A resize can move the story,** because the track is in `vh` and the browser keeps the scroll in px. When the stage's height and the track's length both change, like going fullscreen or turning a phone, `handleResize` scrolls back to the same place. `heldY` keeps the exact place until the visitor scrolls, because browsers round `scrollY` and a slow drag of the window's edge would add that up.
- **If only one of them changes, don't scroll.** A phone's browser bars change the stage but not `vh`, and in some WebKit versions a `scrollTo` would stop a scroll in progress. The track changes on its own when WebKit starts the engine before the CSS has loaded, and scrolling then could undo a restored scroll.
- **At the very top, don't scroll either.** There's no place to keep, and the browser may have just restored a scroll that the engine hasn't read yet.
- The page only ever scrolls down, so `html` clips anything that sticks out sideways.

## The resume link

- It comes last in `Notebook`, or something after it could cover it and take its clicks.
- `viewport-fit=cover` in `index.html` lets the page run under a notch, so the link's insets need their `env()` terms. In landscape, the notch is on the left or right.
- **Nothing in its normal flow can have a percentage width.** Its box shrinks to fit the word, and browsers don't agree on what a percentage of that is. Safari once stretched it to 300px. So the underline is positioned instead, in the space `padding-bottom` leaves. Keep `width: 100%` on `.scribble`, because a positioned SVG ignores `right` and takes its width from its `viewBox`.
- **No caption starts above `RESUME_CLEARANCE_PX`,** which leaves about 1px under the link, unless it's too tall to fit the stage from there. Being cut off is worse than touching the link.
- Measure that again before you move or resize the link or the captions. The tightest fit is the coffee caption, in windows about 340px wide and too short for a drawing.
- It's smaller than the captions, except in windows under about 486px tall and over 1300px wide.

## Tap areas

Every link takes taps over at least `--tap-size`, 44px each way, which is what parrot's design skill and [WCAG 2.5.5](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html) ask for. `a::after` makes up the difference out of flow, so nothing looks different and the resume link's box doesn't stretch.

- The engine clips captions a little outside their box, or it would cut off tap areas and focus rings.
- Stacked links have to be at least `--tap-size` apart, or each one takes over part of the one above.
- The contact links use a `gap` for that. Line height would also add space above the first link and below the last, so on a 390px phone their caption would be 192px tall instead of 173px. It would be the tallest caption on every phone, and every scene would move up in portrait. The fallback page can use line height, because nothing there depends on it.
- Links in captions don't wrap, because one underline and one tap area have to cover the whole link.

## Sizes to check

Besides phone (390×844), desktop (1440×900) and ultrawide (3440×1440), check these. No caption can be cut off or touch the resume link in any of them.

| Size | What it is |
| --- | --- |
| 844×390 | phone landscape, side by side |
| 568×232 | a first iPhone SE in landscape, with its bars showing |
| 390×400 | a short phone window |
| 320×256 | WCAG's reflow size |
| 195×375 | a phone zoomed to 200% |
| 360×225 | a laptop zoomed to 400% |
