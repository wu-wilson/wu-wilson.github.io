---
paths:
  - "src/**/*.ts"
  - "src/**/*.tsx"
---

# Code Style

## TypeScript

- Strict mode enabled. No `any` — use `unknown` with narrowing. No `as` casts unless genuinely unavoidable (the engine's `querySelector<T>` generics and annotated map callbacks carry types instead). Prefer `interface` for object shapes, `type` for unions.
- Functional components: `const` arrow functions typed `FC`. `ErrorBoundary` is the one class, because React needs one to catch errors. Only components that take props declare a `{ComponentName}Props` interface, directly above the component — most here take none.
- Named exports only — no default exports.

## Docstrings

- Every exported function, hook, component, and type has a JSDoc docstring.
- **Every docstring opens with a one-line overview.** Functions, hooks, and components then take `@param name - description` for each parameter and `@returns description` (omitted only on void functions). Both tags are mandatory when applicable — never "as appropriate". Anything more goes in a tag's description or in a comment at the code it explains, and a tag description that wraps continues three spaces in.
- **Types/interfaces:** add inline `/** … */` on individual fields that need explanation, leave self-evident fields untagged.
- `@param`/`@returns` are prose only — don't restate the TypeScript type. Add semantic info the signature doesn't carry (units, normalized 0..1 progress, px, coordinate space, null-vs-empty).
- Don't use `@throws`; describe failure semantics in prose or a result shape.
- Internal helpers get a docstring, in the same format, only when the name doesn't carry the whole meaning.

## Imports

- Group with blank lines: third-party → Components → Hooks → Lib/utils → Constants → Types (via `import type`). A side-effect CSS import goes last, after every value import.
- All imports relative (`../../constants/...`). No path aliases.
- Alphabetical within groups.

## Naming

- Event handlers: `handle{Event}` (or `on{Event}` for passed-in callbacks). Hooks: `use{Name}`. Booleans read as plain words (`dirty`, `landscape`, `reducedMotion`), with `is`/`has`/`should` only where the bare word would be unclear.
- PascalCase component files (`Notebook.tsx`); camelCase for hooks, lib, and util files (`useNotebookFilm.ts`, `doodle.ts`).
- SCREAMING_SNAKE_CASE module constants (`SCROLL_LENGTH_VH`, `BOIL_AMP`), except camelCase style objects (`hintStyle`); PascalCase types.
- Animation markers use `data-*` attributes; keep them short and stable (`data-s`, `data-ann`, `data-zoom`, `data-hint`).

## Patterns

- Pure functions, early returns, no deep nesting. 2-space indent, semicolons always, single quotes in code / double in JSX.
- Try/catch async operations meaningfully; `finally` for cleanup; no silent swallowing. There is currently exactly one promise in `src/` — `document.fonts.ready` in the engine — and it is spec'd never to reject, so it deliberately has no `.catch`. Don't add an empty one; that would be the silent swallowing this rule forbids.
- The engine's rAF loop must clean up on unmount — cancel the frame, remove listeners, clear the boil interval. Never leak a loop or a `resize` handler.
- No dead code, unused imports, unused exports, or speculative abstractions.
- No `console.log`. There is no operational logging surface here — the site is a static frontend.
