# Pixel

Images built from square cells on a grid, like an old computer screen: enlarged bitmaps, light and dark made by dithering with solid colors only, hard edges with no anti-aliasing. Suits ideas about machines, software, automation, time of day, when you want the image playful and close to old video games.

## Why pixel feels current

- **Deliberately rough.** The 2025 trend pieces talk a lot about a "handmade" quality, visible imperfection, lo-fi, as the opposite of glossy machine-made imagery. Big square cells and dithering are the computer's own roughness.
- **Dithering instead of gradients.** A Bayer dither turns each cell on or off against a repeating 4×4 threshold, so it moves from solid to sparse while using only solid colors. That is how screens with few colors used to fake light and shade.
- **An absolute grid.** Every shape sits exactly on the cells, no rotation, no curves; that limit keeps shapes simple and instantly recognizable.
- **Familiar computer objects:** progress bars, cursors, chat bubbles, stars, moons and suns made of pixels.

## With the sample brand (TensorLab)

- Primary (blue) background (white logo) or accent (yellow) background (logo in a white box). Pixels in the accent, white, dark (navy) and ink. A dark dither on blue makes a night sky.
- Text stays in Google Sans Flex: pixel fonts often lack or break Vietnamese diacritics, which matters when the text is Vietnamese.
- The metaphor is a familiar computer object tied to one of the brand's ideas (a progress bar for "no promise of 100% automation", a night sky for "answering customers after hours").
- Draw with `shape-rendering="crispEdges"` so the cell edges stay sharp.

## Kit

CSS in [`pixel.js`](pixel.js): `.px-canvas`, `.px-title`, `.px-small`, `.px-logo`; change the background with `--bg-px`. Text sizes: `--size-m`, `--size-s` on the frame.

[`pixel.js`](pixel.js): `Pixel.dither(svg, {cell, density, color})` fills with a Bayer dither following the density `density(x,y)`; `Pixel.bitmap(svg, {rows, x, y, cell, palette})` draws a bitmap from an array of character strings.

## Mistakes we've made

- The first version reused the line "Data in one place" with shapes converging on a yellow block, the same metaphor as Code pattern and Op-art. Each style is better off finding content and a metaphor that suit it.

## Examples

- [`examples/progress.html`](examples/progress.html): blue background, a progress bar with 7 yellow cells and 2 empty ones, a hand cursor pointing at the empty cell, "No promise of 100% automation."

Other images made (description only):

- A night sky dithered in navy, a yellow moon, stars, a chat bubble with three dots, "Answering customers after hours. A person approves before it's sent."
- Landscape on a yellow background, a pixel sun rising behind a report with blue columns, "A report every morning."

## Sources

- Creative Bloq, "10 graphic design trends to watch in 2025 (plus 4 to avoid)": handmade and lo-fi qualities, visible imperfection, steering away from soulless machine gradients.
- Bayer dithering (ordered dithering) is a well-known computer graphics technique; described here from general knowledge.
