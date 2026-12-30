---
paths:
  - "src/**/*.ts"
  - "src/**/*.tsx"
  - "src/**/*.css"
  - "vite.config.ts"
---

# Code style

- No comments or docstrings: nothing outside this repo calls this code. The exceptions are a quirk forced by a browser or library, checked and in as few words as it needs, and a link to the issue or spec behind a limit the code can't show. For anything else, change the code until it shows the reason. Only what it can't show goes in these docs.
- No logging. There's nowhere to send it.
- Pure functions and early returns over deep nesting.
- 2 spaces, semicolons, and single quotes, or double in JSX.

## TypeScript

- No `any`, and no `as` casts unless there's no other way. Give a generic its type instead, like `querySelectorAll<T>`, or use `unknown` and narrow it.
- `interface` for the shape of an object, `type` for everything else.
- Components are `const` arrow functions typed `FC`. `ErrorBoundary` is a class because React needs one to catch errors.
- `src/react-types.ts` stops an `FC` from returning `undefined`, so the type check catches one that forgets its `return`. `children` can be `undefined` too, so return `<>{children}</>`, not bare `children`. The file isn't a `.d.ts` because `skipLibCheck` would hide the error if React ever changed that type.
- Named exports only, except in config files, whose tools expect a default one.

## Files

- A component or hook file exports one thing. It goes in this order: imports, constants and helpers, props, then the component or hook. Files in `constants/`, `lib/` and `types/` have many small exports instead.
- Group imports with a blank line between them: packages, components, hooks, lib, constants, types. Sort each group by path. A CSS import goes last.
- Imports are relative, with no path aliases.

## Names

- `handle{Event}` for event handlers, `on{Event}` for callbacks passed in, `use{Name}` for hooks and `{Component}Props` for props.
- Booleans are plain words, like `dirty` or `sideBySide`. Use `is`, `has` or `should` only when the word alone would be unclear.
- Components have PascalCase files, and everything else is camelCase.
- Module constants are `SCREAMING_SNAKE_CASE`, except style objects, like `hintStyle`.
