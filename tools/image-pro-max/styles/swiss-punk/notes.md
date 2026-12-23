# Swiss-punk

The Swiss grid broken on purpose: a sentence set in steps that cut across the grid, very widely spaced letters, thick and thin solid bars alternating, a giant character or number cut off at the edge as a background layer, small vertical text, layers overlapping. The type is the picture. Good for short strong lines, numbers, milestones, when you want an image with energy while still using only type.

## What Swiss-punk is

- Wolfgang Weingart in Basel, from the 1970s, broke the order of the Swiss Style from inside it; Letterform Archive calls this body of work "Swiss Punk". Traits: blocks of type stepped across the grid, thick geometric blocks laid over the type and ignoring the grid, alternating thick and thin rules, off-balance layouts that look unresolved, widely spaced type, heavy black type boxes, misplaced images, many layers.
- Swiss posters today (according to Monocle): the type is still simple but the spirit is more playful and free, colors are saturated, and the poster stands as an object in its own right, not only as an announcement.
- Versus Swiss: Swiss keeps the grid and a clear hierarchy; Swiss-punk keeps the same sans-serif type but lets the grid show and then breaks it. Versus Kinetic type: kinetic type stretches and transforms the letters; Swiss-punk keeps the letters intact and only arranges and layers them.

## With the sample brand (TensorLab)

- Background accent (yellow), primary (blue) or white; text ink or white; plus one accent color (a primary block on the accent, an accent number on the primary, an accent background for one word).
- The giant character carries meaning (step number, number of weeks, an initial), not decoration. If it is cut at the edge, give it the class `bleed`.
- The main line has to read in one glance: it can be stepped and laid over a color block, but not cut, and nothing covers its diacritics when the text is Vietnamese. Wide letter-spacing only for short uppercase labels.
- The logo sits directly on white, in a white box on the accent (`.sp-logo-box`), and as the white version (`{{LOGO_WHITE}}`) on the primary.

## Toolkit

CSS in [`swiss-punk.js`](swiss-punk.js): every direct child is positioned absolutely; `.sp-main` main line, `.sp-giant` giant character, `.sp-wide` widely spaced label, `.sp-small` small text, `.sp-vertical` vertical text, `.sp-bar` solid bar, `.sp-logo-box`; sizes `--size-m`, `--size-s`. Change the background with `--bg-sp` and the text and bar color with `--fg-sp` (default `var(--on-accent)`); `--giant-sp` sets the giant character's color (by default white behind dark text, black behind white text).

[`swiss-punk.js`](swiss-punk.js): `[data-step="n"]` sets the child lines as a staircase, each line shifted n more pixels (`data-step-reverse="1"` steps the other way).

## Mistakes we ran into

- Vertical text placed in the middle of the right edge ran into the top horizontal bar; move the vertical text down to the bottom corner and put the logo on the left.
- The first version had only the stepped sentence and one blue block, and it looked like ordinary Swiss; adding a giant cut-off character as a background layer is what brought out the punk spirit.

- A color block covering the very last word of the main line made it hard to read; a color block over secondary text or over the giant character is fine, over the main line it is not.

## Examples

- [`examples/pay-per-stage.html`](examples/pay-per-stage.html): a giant white 5, a stepped sentence, a primary block. "Pay as the work gets done." Bar, small text and logo are stacked from the bottom, so the layout still holds without a logo.

Other images built (description only):

- Primary background, a giant "4–8" in the accent, cut off at the edge. "4–8 weeks of pilot."
- Landscape image, the word "person" repeated in steps. "Coaching each person on site."

## Sources

- Letterform Archive, "Legacies of Swiss Style, Part 2: Wolfgang Weingart".
- Monocle, "In Switzerland, the poster refuses to become a relic": Swiss posters today are more playful, with saturated color, and stand as objects in their own right.
