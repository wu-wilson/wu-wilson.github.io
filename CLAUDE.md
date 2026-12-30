# CLAUDE.md — wilsonwu.io

## What This Is

wilsonwu.io is Wilson Wu's personal portfolio: a single-page, fully static, frontend-only site that plays like a short animated story on **graph paper**. One hand-drawn doodle at a time morphs into the next as the user scrolls, telling an arc in seven stages — **hello → krawly → typurr → parrot → work → coffee → mail** — with a minimal one-line caption under each drawing. There is no backend, no nav, no buttons, no footer: scrolling is the only interaction with the story, contact is a `mailto:` link, and every drawing is generated SVG (no images, no icon fonts). The single exception is a persistent **resume link** scribbled in the page's top margin — the one fixture that isn't part of the story, and the one the engine never touches. One handwriting font (Gloria Hallelujah), warm paper, school-blue grid, ink strokes, one teal accent for links.

The whole thing is **one implementation** driven by a single `requestAnimationFrame` loop — the responsive behavior (portrait, landscape, desktop, ultrawide) is handled inside the engine's layout math, not by separate component trees.

## Architecture

- **React 18 + Vite + TypeScript (strict).** Tailwind CSS v3 with semantic tokens mapped from CSS custom properties. No routing (one page). No state library — the only React state is the reduced-motion boolean (from `useReducedMotion`), the engine's `crash` and the error boundary's `failed` flag; everything animated is driven imperatively by the engine.
- **The page is empty space.** The document body is an `800vh` scroll track, empty except for a `position: fixed`, full-viewport graph-paper **stage**. Its height is set in `index.css`, not in React, because a browser can restore the scroll before React has rendered, and on a page that's still short the visitor would land back at the start. The stage holds one SVG (`viewBox="0 0 1600 900"`, `preserveAspectRatio="xMidYMid slice"`) with **18 stroke `<path>`s**, the seven caption divs, the scroll hint, and the static resume link.
- **The engine** (`hooks/useNotebookFilm.ts`, with its math in `lib/film.ts` and `lib/layout.ts`) owns the `requestAnimationFrame` loop. It reads `scrollY`, computes a smoothed `progress ∈ [0,1]`, and repaints whenever anything changes: it morphs each stroke from the current stage to the next, staggered top to bottom, adds "boil" (idle wobble), lays out the drawing/caption bands, transforms the SVG group to centre the doodle, and wipes the captions in. It locates elements by `data-*` markers within the stage, so the SVG, captions, and hint can live in separate components.
- **The data model** (`lib/doodle.ts`, `constants/stages.ts`, `types/doodle.ts`). A stage is `NS = 18` strokes; a stroke is `NP = 12` points. Stroke constructors (`seg`, `arc`, `ell`, `circle`, `poly`, `box`, `collapse`) build the geometry; `STAGES` is the seven finished doodles, `ANCHORS` their hand-tuned visual centres, and `FILLS` the strokes each draws as solid ink. Adjacent stages morph stroke-for-stroke, so a stroke *slot* is one pen stroke's identity through the whole film — what it **depicts** changes freely (slot 5 is an arm in the opening stage, the tie in the work stage, a steam squiggle over coffee), and slots a stage doesn't need park at a collapse point.
- **Copy** (`constants/content.ts`) holds the opening line, the project/contact links, the work-history lines, and the `RESUME` link; the rest of the caption text is JSX in `components/Captions.tsx`. Timing and layout constants live in `constants/animations.ts`. The resume PDF is `public/resume.pdf`, served from the site's own origin — swap the file to update it.
- **When the site can't run**, a visitor still gets the opening line, the contact links and the resume link. The `<noscript>` in `index.html` covers JavaScript being off, and `components/ErrorBoundary.tsx` covers an error while React renders, or in the engine's setup or any of its paints. Both use the `.fallback` rules in `index.css`. An error while the modules load still leaves the page blank. `index.html` can't read `constants/content.ts`, so change the opening line and the links there by hand.
- **Deploy:** static Vite build → GitHub Pages (`gh-pages -d dist`) on the `wu-wilson.github.io` repo, custom domain `wilsonwu.io` via `public/CNAME`, DNS on Cloudflare. No CI, no Docker, no server.

## Key Decisions

- **One SVG, 7×18×12 points.** The entire visual is a fixed grid of strokes and points morphed by scroll — no per-shape components, no images. This makes the morph trivial (lerp point-by-point) and keeps the whole design in one typed data module. Coordinates are hand-placed design values and the source of truth — retune geometry in `constants/stages.ts`, never re-derive it in the engine.
- **Imperative animation by design.** Porting a pixel-and-motion-exact scroll morph to per-property React state would be slower and less faithful. The engine mutates the SVG paths and caption styles directly inside the rAF loop; React owns structure and content, the engine owns motion. This is the one place inline `style` and direct DOM writes are the right tool.
- **Responsive lives in the engine, not in CSS breakpoints.** Whenever the stage or its text changes size, the engine derives two screen bands (drawing on top, caption below) from the stage's measured box, caps the drawing at 500px (and shrinks it, to nothing if need be, so the caption keeps its room), and — for phone landscape (a stage under 480px tall and wider than it's tall, when the captions fit the side column) — splits to drawing-left / caption-right. There are no media queries for layout; the math is resolution-independent. Static fixtures (the resume link) stay put in every orientation and are kept clear of the bands by fluid `clamp()` insets plus a height-aware caption type scale — not by breakpoints.
- **Tokens, even in the engine.** The engine assigns no colours: every stroke and engine-set fill (the tie/eye/coffee, faded with `fill-opacity`) draws in `currentColor`, inherited from the page's `--ink` text colour — so the whole palette still lives in `index.css`, and a forced-colors theme recolours the drawing with the text. Inline `style` carries layout, transforms, JS-derived values, and one token colour (`rgb(var(--ink-soft))` on the work-history lines), never a hex.
- **Reduced motion is honored in JS, not just CSS.** The engine snaps progress (no easing) and skips the boil under `prefers-reduced-motion`; the scroll-scrubbed drawing still works (it is user-driven, not autonomous).

## Do NOT

- Add a backend, database, auth, analytics, or any server-side anything — the site is static and frontend-only. Contact stays a `mailto:` link.
- Add an animation library (Framer Motion, GSAP, anime.js, Lenis) or a scroll library — all motion is hand-rolled `requestAnimationFrame` + SVG + CSS.
- Add UI, charting, or drawing libraries — every doodle is generated SVG built from the stroke constructors.
- Add images or icon fonts — every mark on the page is generated SVG; keep it that way. Nothing in `public/` is ever painted on the page except the handwriting font (`fonts/`, with its OFL licence): `CNAME`, the favicon and its 180px home-screen copy (`apple-touch-icon.png`), `resume.pdf`, `og.png` (the link-preview card), `robots.txt`, `sitemap.xml`. Anything added there must clear the same bar.
- Write test files or install testing libraries (TypeScript `strict` is the only linter).
- Use `any`, `as` casts (unless genuinely unavoidable), or default exports.
- Hardcode hex colors — use the semantic tokens from `index.css` / `tailwind.config.js`; the engine and the SVGs assign no colours (they draw in `currentColor`). No dark mode, no theme toggle.
- Re-derive or "clean up" the stroke coordinates, easing constants, or layout math — they are hand-tuned design values. Change them only to intentionally retune the design, in the data/constants modules.
- Rename or drop a `data-*` marker (`data-s`, `data-ann`, `data-zoom`, `data-hint`) without updating the engine — it finds every animated element by that attribute.
- Change the stroke/point counts (`NP`, `NS`) or a stage's stroke *order* without updating every stage — morphing is slot-for-slot, so slot indices are a contract.

## Rules (path-scoped — loaded automatically when editing matching files)

- `.claude/rules/code-style.md` — TypeScript, comments, import ordering, naming, error handling. Loads for `src/**/*.{ts,tsx,css}`, `tailwind.config.js` and `vite.config.ts`.
- `.claude/rules/component-patterns.md` — React file structure, when the engine owns a value, the `data-*` contract. Loads for `src/**/*.{ts,tsx}`.
- `.claude/rules/styling.md` — Tokens, the graph-paper visual language, inline-style boundaries, animation. Loads for `src/**/*.{ts,tsx,css}` and `tailwind.config.js`.
- `.claude/rules/responsive.md` — The single-engine layout system: the two bands, the landscape split, the 500px cap, the height-aware type scale, the resume link, safe areas. Loads for `src/**/*.{ts,tsx,css}`.

## Skills (reference knowledge)

- `.claude/skills/design-tokens/` — Exact color tokens, the font, the type scale, the graph-paper grid, and animation timing.
- `.claude/skills/doodle-engine/` — How the rAF engine, the stage/stroke data model, the morph/boil/dwell, and the responsive layout fit together; the `data-*` catalog and the stroke-slot map.
