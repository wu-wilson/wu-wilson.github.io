---
paths:
  - "src/components/Captions.tsx"
  - "src/components/DoodleStage.tsx"
  - "src/components/Notebook.tsx"
  - "src/components/ScrollHint.tsx"
  - "src/constants/animations.ts"
  - "src/constants/doodles.ts"
  - "src/hooks/*.ts"
  - "src/lib/*.ts"
  - "src/types/doodle.ts"
---

# The engine

The engine turns the scroll position into a progress from 0 to 1, and works out the whole drawing from that. It's three files, because they change for different reasons. Keep it at three, and don't move any per-frame work into React.

- `lib/film.ts` is the math for morphs, boil, fades and reveals, from the scroll position. It's pure, except for the random `makeJitter`.
- `lib/layout.ts` is pure math for where things go, from the stage's size and the text's heights. The reasons behind it are in `responsive.md`.
- `hooks/useNotebookFilm.ts` has the DOM, the events and the loop.

## Doodles

Each doodle in `constants/doodles.ts` is a list of `NS` strokes, and each stroke is `NP` points in a `WORLD_WIDTH` by `WORLD_HEIGHT` world. `ANCHORS` has each doodle's visual centre, placed by hand, and `FILLS` the strokes it fills with ink.

- **A stroke's place in the list is its slot, and strokes morph slot for slot.** A slot is the same pen stroke for the whole film, whatever it draws: slot 5 is an arm in `HAMMER_FIGURE`, the tie in `BRIEFCASE_FIGURE` and steam in `COFFEE_MUG`. The build catches a missing stroke or doodle, but not two strokes in the wrong order.
- **Look a fill up by slot and doodle, never by slot alone.** Slot 2 is an eye in the figures and the cat, but the surface of the coffee in `COFFEE_MUG`.
- **A doodle parks the slots it doesn't need** at a single point, with `collapse`. Any stroke with an `extent` (width plus height) under `PARKED_EXTENT` counts as parked, so a real one has to be bigger than that.
- The functions that build strokes are in `lib/doodle.ts`. `arc` takes degrees, clockwise from the right, and `box` starts halfway along its top edge, so the smoothing rounds all four corners.

## The film

- **Hold, then morph.** A finished doodle holds before and after each morph. Strokes start from the top down, ordered by where each one lands, or by where it leaves if it's about to park, so it looks like the next doodle is being drawn. The anchor moves with the whole morph instead.
- **Boil,** the idle wobble, moves each point by up to half of `BOIL_AMP` either way. It's weaker on small strokes, and fades out towards a stroke's ends so joints stay joined.
- **The tie** (`TIE_SLOTS`) is drawn with straight lines while `BRIEFCASE_FIGURE` is up, so its corners stay crisp. Everything else is smoothed into curves.
- **Strokes fade** out as they leave to park and in as they arrive from being parked, so no dot is left on the page. A stroke that pinches to nothing on the way fades too, from `PINCH_SOLID_EXTENT` down to `PINCH_HIDDEN_EXTENT`.
- **Fills fade** the same way, so ink never floods a stroke that's still changing shape.
- **`captionReveal`** is how far a caption is open, and it switches the tie to sharp corners too. It's back to 0 halfway to the doodle on either side, so two captions never show at once.

## The loop

- It only repaints for a scroll, a boil tick or a new layout. That's about 6 times a second at rest, and not at all under reduced motion.
- **The hook returns a ref callback,** and React runs it when the stage goes on the page. An effect would often run after the browser has painted, so visitors could see a frame with no drawing. And in StrictMode, React 19 doesn't rerun effects after a hot reload, so your edits wouldn't show until you reloaded the page.
- It starts at the page's current position, so a restart never replays the film. It restarts when the reduced motion setting changes, which `useReducedMotion` reads straight from the browser instead of keeping a copy in state.
- **Restored scroll:** after a reload or a step back, the browser can put the scroll back once the engine is already running. WebKit can do it after `load`, and even later on iOS, where another process does the scrolling. It looks like any other scroll, so the engine guesses. Until `RESTORE_WAIT_MS` after `load`, one step from the very top to more than a screen down counts as a restore, because visitors rarely move that far at once. The engine jumps there, so the film doesn't replay. Everything else eases, even a restore of a screen or less, and keyboard focus ends the wait.
- **When that wait ends, the timer calls `handleScroll` itself,** because the scroll event can come too late. A hidden tab holds it until the visitor comes back.
- **Keyboard focus** in a caption scrolls to that caption, so focus never lands on a link that's still hidden. Mouse focus is ignored, and so is the focus a browser gives back when you return to the window, or they'd rewind the film.
- **Crashes:** React doesn't see an error thrown in an animation frame, so the loop catches it, keeps it in `crash` and stops. The hook throws it again on the next render, so React logs it once, `ErrorBoundary` shows the contact links, and unmounting runs the cleanup. The last drawing doesn't stay up, because nobody could scroll to the links once the engine has stopped.
- **Cleanup** has to undo everything the callback starts. If the callback throws, React never gets its cleanup, so finish all other setup before the first observer, timer or listener. Only the loop's first run comes after them, and it catches its own paint errors.
- **`if (!root) return` has to stay.** With no cleanup to run, React calls the callback with `null` when the stage goes, and without the check that logs a second error on top of the real one.

## Markers

The engine finds everything it animates by a `data-*` attribute inside the stage, so the drawing, the captions and the scroll cue can be separate components. If nothing on the stage has one of them, it throws an error that names it, so visitors get the contact links instead of a page with parts missing. It doesn't count them, so one missing stroke or caption won't throw.

| Marker | On | What the engine sets |
| --- | --- | --- |
| `data-zoom` | the group around the strokes, which also sets their width | `transform` |
| `data-s` | each stroke | `d`, opacity and fill |
| `data-ann` | each caption | position, clip and `pointer-events` |
| `data-hint` | the scroll cue | position, opacity, `--hint-stroke` and `--hint-nudge` |

- Keep the strokes and the captions in order in the DOM. The engine goes by that, not by the number in the attribute.
- The scroll cue starts at `opacity: 0`, so it fades in at the top, and stays hidden if the engine starts further down.
- Captions start clipped in `index.css`, but only as a safeguard. The engine clips them itself before the browser first shows the stage. If it ever started after that, like from an effect, they could all flash at once.
- The scroll cue is still there once it has faded, on top of the contact links, so it takes no clicks. All of it is `aria-hidden`, or a screen reader would read "scroll" after those links.
- Something the engine doesn't animate, like the resume link, gets no marker.
