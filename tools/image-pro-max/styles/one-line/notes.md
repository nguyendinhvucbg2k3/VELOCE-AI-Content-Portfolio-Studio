# One line

A picture drawn in one continuous line without lifting the pen, over a few flat color shapes set off from the line, with plenty of empty space around it. Light, human, hand-drawn. Suits ideas about people, continuity, working alongside someone, things done together.

## Why one line has charm

- The continuous line runs through the objects like a single breath, going from one thing to the next without breaking; the viewer follows the line the way they read a sentence.
- Linearity's article on line art: a one-line drawing lives on flowing curves; empty space is part of the picture, so it has to be deliberate; a few spots of color give the line personality; skip shading and extra detail; it looks easy, but a few hasty lines do not make a picture.
- Color shapes set off from the line (an accent circle behind a cup, a primary rectangle behind a screen) make the image feel modern, like misregistered print.

## With the sample brand (TensorLab)

- An ink line on a light or white background; flat accent and primary color shapes, no outline, set off center, never filling the drawing.
- The objects must be recognizable at once: a chair has a backrest and a seat, a laptop has a hinge, an ear has a rim. One simple object reads better than a scene full of things. Between objects, the line may run along the edge of a desk, along the floor, or tie a knot.
- Light type (about 500), lots of empty space, in the spirit of the thin line.
- The logo sits in a white label on a light background; on a white background it sits directly.

## Kit

CSS in [`one-line.js`](one-line.js): `.ol-art`, `.ol-title` (`--size-m`), `.ol-small` (`--size-s`), `.ol-logo-box`; change the background with `--bg-ol`.

[`one-line.js`](one-line.js): `OneLine.draw(svg, points, {stroke, color, tension, wobble, seed})` joins the points into one continuous curve; a point written `[x, y, 'c']` is a sharp corner (a desk edge, the side of a screen); `wobble` gives the line a slight hand tremor. `OneLine.loop(x, y, r, dir)` returns a few points that make a knot.

## Mistakes we have hit

- Two cups drawn in one line looked like jigsaw pieces; switching to two chairs side by side, with a backrest frame and a seat, finally read as "sitting beside". Small objects with handles or steam easily turn into something else in one line.
- A midpoint on a straight edge made the edge curve; a straight edge gets only two sharp corners, one at each end.
- A star that started and ended at different points made the line cut across the star; have the line enter and leave at the same tip.

## Examples

- [`examples/beside.html`](examples/beside.html): two chairs side by side in front of a desk with a laptop. "Right beside your team."

Other images made before (description only):

- The line runs like a sound wave, then curls into an ear. "The first session is just listening."
- Landscape: a tracking line runs across three month blocks and ends in a check mark. "Quality checked every month."

## Sources

- Linearity, "Creative ways to utilize the line art design trend": flowing continuous line, line weight, spots of color, deliberate empty space, avoid shading and extra detail.
