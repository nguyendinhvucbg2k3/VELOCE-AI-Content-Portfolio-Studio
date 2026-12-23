# Kinetic type

Type is the main picture: one word stretched taut, repeated over many lines, its width and weight shifting step by step, sliced into offset strips, running off the edge of the image. The experimental type poster that has thrived on Behance, Are.na and studio posters for a few years. Good when the line is short and is itself the message: a slogan, a promise, a number.

## Why kinetic type catches the eye

- **One word, many states.** A variable font lets the same word go from narrow and thin to wide and heavy. Set the states one after another and a still image seems to move, and the change itself tells the idea ("small" growing into "win").
- **The grid holds, the type breaks.** The type is stretched, warped, offset, but the left edge, rows and spacing stay even. With that order, the breaking reads as intent, not as a mistake.
- **Stretched to the full width.** Type pulled to touch both edges becomes one block, like type pulled on a photocopier; the eye reads the word as a shape before reading its meaning.
- **Repetition makes rhythm.** Repeat a word many times into a pattern, then break it once (change the color, change the word, slice it) so that spot becomes the focal point.
- **Bleeding off the edge.** Type cut at the edge of the image makes the frame feel too small for it, which creates tension.
- **Few colors, strong contrast.** Usually two colors: one for the background and one for the type, plus an accent for the break.

## With the sample brand (TensorLab)

- Google Sans Flex has the axes needed: width `font-stretch` 25–151%, weight 1–1000, roundness `ROND`. No other font is needed.
- Background primary (Blue, white logo `{{LOGO_WHITE}}`), accent (Sun) or white (color logo; on the accent, put the logo in a white box). Accent Sun on the primary background, Blue on the accent or white.
- However far the type is stretched, squeezed, cut or offset, it still has to read, and when the text is Vietnamese its diacritics have to stay whole. The cut goes through the body of the letters, not through the marks. Add the full sentence as a line of small text.
- The words come from the brand's real content; for figures, write "Illustrative figures" if they are not real numbers.

## Toolkit

CSS in [`kinetic-type.js`](kinetic-type.js): `.kt-small`, `.kt-label`, `.kt-logo`, size `--size-s`; change the background with `--bg-kt` (text color defaults to `var(--on-primary)`).

[`kinetic-type.js`](kinetic-type.js):
- `.kt-repeat` makes many lines of the same word, with width, weight and size shifting step by step (`data-wdth`, `data-wght`, `data-size` as "first,last"); `data-word` is the word, `data-times` the number of lines, `data-last` changes the word on the last line, `data-last-color` colors it.
- `.kt-stretch` scales the word in both directions to fill `data-width` × `data-height`.

Type that bleeds off the edge on purpose gets the class `bleed` so the checker does not report it as overflowing.

## Mistakes we ran into

- Repeating the word from large to small made the most important word (the last line) the smallest; where the eye stops has to be the biggest word.
- Slicing the Vietnamese word "giữa" ("middle") into strongly offset strips, with a cut running through the tilde: the mark was lost and the word could not be read. Two strips in the lower part of the letters, slightly offset, still read and still give the broken feel.
- The checker flagged a color logo on a blue background when the style's notes declared a blue background, while this style also uses accent and white backgrounds; each image picks the right logo version for its own background.

## Examples

- [`examples/small.html`](examples/small.html): primary background, "small" repeated on seven lines, growing bigger and heavier, the last line "win" in the accent.

Other images built (description only):

- Accent background, two lines of "software" stretched taut, "middle" squeezed narrow and sliced into two offset strips like a broken joint.
- Landscape image on white, five "hours" getting lighter along a ruler, 70 hours before, 16 hours after. Illustrative figures.

## Sources

- The Inspiration Grid, "Typographic tension: the experimental kinetic posters of Xtian Miller": twisted, warped, overlapping type; a moving grid keeps order; strong color contrast.
