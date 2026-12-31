---
paths:
  - "index.html"
  - "src/**/*.ts"
  - "src/**/*.tsx"
  - "src/**/*.css"
---

# Styling

Cream graph paper, ink lines, one handwriting font and one teal accent for links. Prefer bare paper and thin lines to shadows and borders.

## Colours

- Colours are tokens in `index.css`, so never write a hex in a component or the engine. `theme-color` in `index.html` and the icons in `public/` have their own copies, so change those by hand.
- Colour tokens are space-separated RGB channels, so any of them can take an alpha, like `rgb(var(--link) / 0.18)`.
- The drawing and the scroll cue use `currentColor` and never set a `color`, so a forced-colors theme recolours them with the text. The focus ring is an `outline`, because those themes drop a `box-shadow`. Keep its `outline-offset: 0`, because Chromium gives focused links 1px of its own.
- There's one light theme, with no dark mode or toggle.
- Colour never says something on its own. Links are underlined too, and the work history is also smaller and on its own lines.

## Tailwind

Tailwind only gives us its reset and the few utilities that `html` and `body` `@apply`.

- `@apply` only knows the colours named in `@theme`, because `--color-*: initial` turns off Tailwind's own. Name a new one there first, or the build fails.
- **Keep the colour values in `:root`.** Tailwind drops a `@theme` variable that no CSS uses, and `source(none)` means it can't see `--ink-soft` in `Captions.tsx`. If it moved there, the work history would lose its colour and the build would still pass.
- No markup uses a utility class, so `source(none)` stops Tailwind looking for them. Don't add a `@source` path for one class, or words in the code like `fixed` and `resize` turn into CSS too.
- Put new rules in `@layer base` or `@layer components`. Without `!important`, a rule outside them beats every rule inside, whatever their specificity.
- The reset is what makes the `h1` look like any other caption.

## Font, paper and pen

- The font is self-hosted and preloaded, so it arrives with the page. The file is a Latin subset, so a character outside it would show in another font. Keep its licence beside it.
- `.graph-paper` goes on the root of the page once, never on anything inside it.
- The drawing is `aria-hidden`, because the captions already say what it means.
- **The scroll arrow is as thick as the drawing's strokes,** which get thinner as the drawing shrinks. The engine passes the width on as `--hint-stroke`, because it depends on the captions' measured heights. It never goes under 1px, so the arrow is still there when a zoomed page shrinks the drawing away.
- Link underlines aren't part of the drawing, so they stay at 1.6px.

## CSS or inline styles

Inline `style` is for what the engine sets and for one-off layout in a component. Everything else goes in `index.css`, and anything with a media query or a pseudo-class has to.

On paper, `index.css` overrides the stage's inline `fixed`, because WebKit would move a fixed stage off the page by however far you'd scrolled, and `contain: size` stops Chromium adding a blank page for a caption that runs past the end.

## Motion

- **The engine does all the motion except the scroll cue's.** Its fade is a CSS transition, and its arrow bobs on a keyframe.
- **An idle loop belongs in CSS.** The engine rests between repaints, so running one there would mean redrawing every stroke 60 times a second.
- Don't animate a property in CSS that the engine writes, like the cue's `opacity`, or the `transform` that centres it. A CSS animation beats inline styles.
- Reduced motion uses `transition: none`, not a very short duration. That would put a transition on every property, and the engine would measure sizes before they settle.
