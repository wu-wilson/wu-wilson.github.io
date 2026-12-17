/**
 * Tailwind's reset plus the two colour tokens and the font the base styles `@apply`.
 * @type {import('tailwindcss').Config}
 */
export default {
  // Scanned only to keep the `@layer components` rules whose classes `src/` uses; no markup uses a
  // utility class, so `index.css` has no `@tailwind utilities` layer.
  content: ['./src/**/*.{ts,tsx}'],
  // Only the reset and the plugins behind the four `@apply`ed utilities, so the build ships none of
  // Tailwind's `--tw-*` defaults; `@apply` another utility and its plugin joins this list.
  corePlugins: ['preflight', 'backgroundColor', 'textColor', 'fontFamily', 'fontSmoothing'],
  theme: {
    extend: {
      // Only the tokens `index.css` applies as utilities; the rest are read as `rgb(var(--token))`.
      colors: {
        paper: 'rgb(var(--paper))',
        ink: 'rgb(var(--ink))',
      },
      fontFamily: {
        hand: ['"Gloria Hallelujah"', 'cursive'],
      },
    },
  },
};
