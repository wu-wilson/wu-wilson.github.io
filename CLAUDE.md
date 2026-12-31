# wilsonwu.io

## What This Is

Wilson Wu's personal site. It's one static page that plays like a short story on graph paper: as you scroll, one hand-drawn doodle morphs into the next, each with a short caption. The seven of them are hello, krawly, typurr, parrot, work, coffee and mail.

Scrolling is the only way through the story. There's no nav, button or footer, just links in the captions and a resume link that stays in the top-right corner.

## Architecture

React 19, TypeScript, Vite and Tailwind 4, with no router, store or server. The `body` is a tall, empty page to scroll through, and everything you see is on a fixed, full-screen stage in front of it.

| Where | What's there |
| --- | --- |
| `src/components/` | `ErrorBoundary`, and the stage inside it: one SVG for all the doodles, the captions, the scroll cue and the resume link |
| `src/hooks/`, `src/lib/` | the engine, which places everything and redraws the SVG as you scroll |
| `src/constants/` | the doodles in `doodles.ts`, timing and layout numbers in `animations.ts`, and links, the work history and repeated copy in `content.ts` |
| `src/index.css` | colours, the font and the rest of the styles |
| `public/` | `resume.pdf`, which you swap to update the resume, plus the font, the icons, the link preview image, `robots.txt`, `sitemap.xml` and `CNAME` |

One-off caption text is in `Captions.tsx`. The reasons behind the code are in `.claude/rules/`, and each file there loads with the code it covers.

If the site can't run, visitors still get the opening line, the contact links and the resume:

- A `<noscript>` in `index.html` covers JavaScript being off. It can't read `content.ts`, so change the opening line and links there by hand. The opening line is also in `og:image:alt`, and drawn into `public/og.png`.
- `ErrorBoundary` covers an error while React renders, or in the engine's setup or paints.
- Nothing covers a script that doesn't load, or an error while the modules load, so the page is blank. That's why every file but `main.tsx` calls browser APIs inside functions, never at the top of the module. `useReducedMotion` calls `matchMedia` twice on purpose, because `ErrorBoundary` couldn't catch an error from a shared constant. If only the stylesheet doesn't load, the first scene shows, but visitors can't scroll or click a link.

## Commands

- `npm run dev` starts the site at `http://localhost:5173`.
- `npm run build` checks the types and builds to `dist/`. It's the only check there is.
- `npm run preview` serves that build at `http://localhost:4173`. Use it to test reloads, because the dev server adds the CSS with JavaScript and WebKit loses your place.
- `npm run deploy` builds the site and pushes `dist/` to the `gh-pages` branch, which GitHub Pages serves at wilsonwu.io. **It changes the live site, so only run it when Wilson asks.**

`public/CNAME` sets the domain, and the DNS is on Cloudflare. The site is at the root of its domain, so Vite needs no `base`.

## Key Decisions

- **Every doodle has the same number of strokes and points,** so a morph only has to move each point to its place in the next one.
- **React renders the page and the engine moves it.** The engine writes to the SVG and the styles directly, because putting every frame through React state would be slower and less exact.
- **The engine works out the layout,** from a phone to an ultrawide, so there are no CSS breakpoints to keep in step with it.
- **Reduced motion turns off the easing and the idle wobble, but not the drawing,** because the visitor's own scrolling is what moves it.

## Do NOT

- Write test files or install testing libraries.
- Add GitHub CI.
- Add a backend, a database, sign in, analytics or anything else that needs a server. Contact stays plain links.
- Add a library for animation, scrolling, UI, charts or drawing. The motion is all written by hand, and every doodle is built with the functions in `lib/doodle.ts`.
- Add images or icon fonts. The page is only text, SVG and CSS, and the font is the one file in `public/` that shows up on it.
- Re-derive or tidy up the stroke coordinates, easing or layout math. They were tuned by hand, so only change them to change the design.
- Rename or drop a `data-*` marker without updating the engine, which finds everything it animates by one.
- Change `NP`, `NS` or the order of a doodle's strokes without updating every doodle. Strokes morph by their place in the list.
