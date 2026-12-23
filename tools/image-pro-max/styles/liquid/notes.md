# Liquid

Shapes behave like a liquid: drops pull into each other, stretch into thin bridges, pinch at the neck and split, seep through narrow gaps. Soft but crisp edges, flat color. Suits ideas about flow, connecting things, splitting off to stand alone, bottlenecks, things in motion.

## Liquid shapes today, and their trap

- It's Nice That names "Blotch" among its 2026 trends: logos that drip, melt and spread like ink, looking as if they are moving.
- Creative Bloq's 2025 trends piece puts "soulless blobs" on its list to avoid: a lumpy round shape that means nothing is just decoration. Liquid shapes are worth using only when the liquid's behavior is itself the idea: two things joined by a liquid bridge, a drop pinching off and leaving, a mass squeezing through a narrow neck.
- It is built with metaballs: each drop adds a field, and wherever the summed field passes the threshold is liquid, so two drops brought close stretch into a bridge on their own, like the real thing.

## With the sample brand (TensorLab)

- The liquid is one flat color (primary on white, primary on the accent, primary on the dark); the accent for one drop or one ring that carries the meaning.
- Give the object a cue that makes it recognizable (a title bar and text lines on an app window) so the liquid mass reads as a thing and not as a stain.
- No "gooey" blur filter: the field is built in code, so edges stay crisp and the no-blur rule is kept.
- Text sits on flat background areas, not over the liquid.

## Building blocks

CSS in [`liquid.js`](liquid.js): `.lq-canvas` (a canvas or svg covering the frame), `.lq-title`, `.lq-small`, `.lq-logo`; change the background with `--bg-lq`. Text sizes come from `--size-m` and `--size-s` on the frame.

[`liquid.js`](liquid.js): `Liquid.draw(canvas, [{color, threshold, drops}])`, with `data-width` and `data-height` on the canvas. A drop is `{x, y, r}` or a bar `{x, y, x2, y2, r}` (long bars make near-square blocks, thin bars make bridges). Each layer computes its own field, so to keep two groups of drops from pulling into each other, put them in two layers.

## Mistakes already made

- The first version was two round blobs joined together: a meaningless blue bone, exactly the "soulless blob". Changed to two liquid app windows joined by a liquid bridge.
- Smoothing the edge by a constant blurred the places where the field is shallow; dividing the distance from the threshold by the slope of the field gives an even one-pixel edge.
- A hanging drop and a falling drop lined up vertically into an exclamation mark; shift the falling drop sideways and give it a teardrop shape.
- Three stacked pairs of drops pulled into each other and looked like a face; split them into layers and lay them out horizontally.

## Examples

- [`examples/copy-paste.html`](examples/copy-paste.html): two liquid app windows joined by a bridge, an accent drop flowing across. "Stop copying data between your apps."

Other images built (description only):

- Accent background, a liquid mass flowing down from the top, one drop pinching off, one already gone. "Handed over to run on its own."
- Landscape on the dark background, a liquid mass squeezing through a narrow neck circled by an accent ring. "Where is the time going?"

## Sources

- It's Nice That, 2026 graphic design trends: "Blotch", logos that drip and spread.
- Creative Bloq, "10 graphic design trends to watch in 2025 (plus 4 to avoid)": avoid blobs that mean nothing.
