---
paths:
  - "src/**/*.ts"
  - "src/**/*.tsx"
  - "src/**/*.css"
  - "tailwind.config.js"
  - "vite.config.ts"
---

# Code Style

## TypeScript

- Strict mode enabled. No `any` — use `unknown` with narrowing. No `as` casts unless genuinely unavoidable (the engine's `querySelectorAll<T>` generics and annotated map callbacks carry types instead). Prefer `interface` for object shapes, `type` for unions.
- Functional components: `const` arrow functions typed `FC`. `ErrorBoundary` is the one class, because React needs one to catch errors. Only components that take props declare a `{ComponentName}Props` interface, directly above the component — most here take none.
- Named exports only — no default exports, except in the config files, whose tools expect one.

## Comments

- No comments or docstrings: nothing outside this repo calls this code. The exceptions are a quirk forced by a browser or library, checked and in as few words as it needs, and a link to the issue or spec behind a limit the code can't show. For anything else, change the code until it shows the reason; only what it can't show goes in these docs.

## Imports

- Group with blank lines: third-party → Components → Hooks → Lib/utils → Constants → Types (via `import type`). A side-effect CSS import goes last, after every value import.
- All imports relative (`../../constants/...`). No path aliases.
- Alphabetical within groups.

## Naming

- Event handlers: `handle{Event}` (or `on{Event}` for passed-in callbacks). Hooks: `use{Name}`. Booleans read as plain words (`dirty`, `sideBySide`, `reducedMotion`), with `is`/`has`/`should` only where the bare word would be unclear.
- PascalCase component files (`Notebook.tsx`); camelCase for hooks, lib, and util files (`useNotebookFilm.ts`, `doodle.ts`).
- SCREAMING_SNAKE_CASE module constants (`DWELL_HOLD`, `BOIL_AMP`), except camelCase style objects (`hintStyle`); PascalCase types.
- Animation markers use `data-*` attributes; keep them short and stable (`data-s`, `data-ann`, `data-zoom`, `data-hint`).

## Patterns

- Pure functions, early returns, no deep nesting. 2-space indent, semicolons always, single quotes in code / double in JSX.
- Try/catch async operations meaningfully; `finally` for cleanup; no silent swallowing. There is currently exactly one promise in `src/` — `document.fonts.ready` in the engine — and it is spec'd never to reject, so it deliberately has no `.catch`. Don't add an empty one; that would be the silent swallowing this rule forbids.
- The engine's rAF loop must clean up on unmount — cancel the frame, remove listeners, clear the timers. Never leak a loop or a `resize` handler. React never gets the cleanup of an effect that throws, so finish all other setup before the first observer, timer or listener. Only the loop's first run comes after them, and it catches its own paint errors.
- No dead code, unused imports, unused exports, or speculative abstractions.
- No `console.log`. There is no operational logging surface here — the site is a static frontend.
