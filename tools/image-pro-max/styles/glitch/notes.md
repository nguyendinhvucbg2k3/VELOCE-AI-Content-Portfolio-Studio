# Glitch

Images that look like a digital signal deliberately broken: the shape is cut into horizontal bands that slide out of line, split into offset color copies, with smeared streaks and scan lines. Suits ideas about errors, risk, two things running at once, promises not to be trusted; the damage in the picture makes people stop.

## How glitch works

- **Slicing:** the shape is cut into horizontal bands and some of them slide left or right like a misaligned scan line. Bands of different heights look like a real error; bands of equal height become decorative stripes.
- **Channel split:** a copy filled with one color sits behind the shape, offset by a few dozen points. On a screen it is the red, green and blue channels pulling apart; for TensorLab it is an accent copy and a primary or dark copy, each in a solid color, stacked, never blended with transparency (transparent accent over blue turns murky).
- **Smear:** a few thin bands stretch out from the edge of the shape, hinting at pixel sorting.
- **Scan lines:** thin horizontal stripes in the background color over the shape, like a CRT screen.
- **Partial damage carries the meaning.** If the whole shape is broken, people can't tell what it is; leave part of it clean, or damage only one band, and the damage means something. Adobe's article on glitch art also advises keeping the effect moderate so it does not drown the message.

## With the sample brand (TensorLab)

- Dark or primary background, white shape, channel-split copies in accent and primary (on dark) or accent and dark (on primary). White logo (`{{LOGO_WHITE}}`).
- Keep the headline clean: slicing destroys Vietnamese diacritics when the text is Vietnamese. Only text without diacritics (like the style's name) can be glitched.
- The damaged object is a piece of real work UI (a chat bubble, an order slip, a chart), true to the sample brand's "real UI" spirit.
- Use `shape-rendering="crispEdges"` and whole-number cut coordinates so no blurry seams show between bands.

## Building blocks

CSS in [`glitch.js`](glitch.js): `.gl-art`, `.gl-title`, `.gl-small`, `.gl-logo`; change the background with `--bg-gl`; text sizes from `--size-m` and `--size-s` on `main`.

[`glitch.js`](glitch.js):
- `Glitch.split(g, [{color, dx, dy}])` inserts single-color offset copies behind `g` and returns the group holding them all.
- `Glitch.slice(g, {slices, shift, seed, only, ratio})` cuts `g` into horizontal bands and slides some of them; `only: [y0, y1]` limits the area that gets cut.
- `Glitch.smear(svg, g, {count, length, height, color, seed})` draws streaks out from the right edge of the shape.
- `Glitch.scan(svg, {from, to, gap, thick, color})` draws scan lines.

## Mistakes seen

- Cutting at fractional coordinates leaves faint lines between bands; round the cut coordinates and the offsets.
- The first version of the "We don't promise more sales" image was a rising bar chart with an arrow, lightly glitched: the picture said the opposite of the line, and anyone scrolling past only saw the promise of growth. It became an arrow that is clean only at the start, with its top half shattered into far-shifted bands. The damage has to sit exactly where the meaning is.
- Too many bands with large shifts across the whole shape and the object is no longer recognizable; leave a clean stretch for the viewer to hold on to.

## Example

- [`examples/wrong.html`](examples/wrong.html): a chat bubble with its top half glitched, a yellow bar in the middle, the bottom half clean. "What if the AI gets it wrong?"

Other images made (description only):

- Landscape image, a rising arrow shattered in its top half. "We don't promise more sales."
- An order slip shown as two offset copies, with a torn band and scan lines. "Run it alongside the old way."

## Sources

- Adobe Express, "What is glitch art": color shift, scan lines, pixelation, noise, two stacked layers; advises keeping the effect moderate, using simple bold type, checking legibility.
- It's Nice That, graphic design trends for 2026: a return to the early-2000s digital look and to rawness, against polish.
