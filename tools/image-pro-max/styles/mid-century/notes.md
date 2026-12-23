# Mid-century

Images like 1950s book illustration and advertising: cut-paper shapes with slightly uneven edges, characters built from a few simple shapes, a single warm background color, rounded type, a few decorative stars and dots. Good for commitments, ways of working, posts that explain one idea to someone who knows nothing about AI, when the image should feel cheerful and approachable.

Knowledge drawn from overviews of mid-century design (sources at the end) and from the picture books and illustrations of Paul Rand, Charley Harper and Saul Bass.

## Why this look is likeable

- **Shapes reduced to simple forms** (circles, rectangles, triangles) and then assembled into people and objects. Detail is cut to the minimum that still reads.
- **Imperfect edges.** Shapes cut with scissors or torn from paper, so edges wobble a little and corners are uneven. That not-quite-straightness is what gives the image a human touch, quite unlike machine-drawn shapes.
- **One metaphor, one scene.** The image tells one small situation: a machine hands over a sheet, a person stamps it; a staircase with a door on each step. Characters are ordinary people, faces with just two dot eyes and a smile.
- **Flat color, few colors, a full-color background.** Colors sit side by side in strong contrast, no shadows, no gradients.
- **Asymmetric layout**, text aligned left, the scene running off the edge of the image.
- **Texture:** paper pre-printed with stripes, dots or checks, cut out and pasted in; a few patterned areas give the image the feel of real print, unlike the flat shapes of the web.
- **Small decoration:** four-pointed stars, boomerang shapes, scattered dots, used a few at a time to fill empty spots, not to cover everything.

## With the sample brand (TensorLab)

- Accent, primary or light background. The logo sits in a rounded white sticker big enough to read on a phone, because the brand rules allow the logo only on white.
- Characters' clothes white or primary; hair, eyes and smile in ink. Large black areas make the scene heavy.
- Type: Google Sans Flex with the rounded `ROND` axis at 100, medium weight (about 550).
- Wording taken from the brand's commitments and story.

## Toolkit

CSS in [`mid-century.js`](mid-century.js): `.mc-title`, `.mc-small`, `.mc-cut` (the drawing's frame), `.mc-sticker` (the white sticker holding the logo); change the background with `--bg-mc`.

[`mid-century.js`](mid-century.js): every shape with `data-cut="2"` inside `<svg class="mc-cut">` is redrawn with slightly uneven edges (the number is the amount of wobble). Small dots, eyes and smiles get no `data-cut`. Change `data-seed` on `main` for a different wobble. `data-pattern="stripes"` or `data-pattern="dots"` lays diagonal stripes or dots over a shape, `data-pattern-color` sets the pattern color.

## Mistakes made

- Drawing AI as a robot with eyes gives the generic illustration everyone uses; a specific machine (a ticket printer, a stamping machine) tells the actual job better.
- The logo in a small round sticker could not be read on a phone; a pill-shaped sticker gives the horizontal logo more size in the same area.
- Only flat, wobbly-edged shapes looked like a child's drawing; clear geometry and a few patterned areas are what bring out the mid-century feel.

- The "stepping stones across a river" metaphor with a plank to the bank: the plank standing under the stone looked like a mushroom. A shape must be recognized at once; a staircase with a door on each step is clearer.
- Filling a shape with a see-through color over a different background color gives an odd color (see-through yellow on blue turns grey-blue). Cut paper is solid color.
- Three keys rotated around the same point stacked into one blob; fan them out from three points on a circle.

## Examples

- [`examples/approve.html`](examples/approve.html): accent background, a primary-colored ticket printer putting out a sheet, a person in a white shirt holding a stamp, "AI suggests, people approve."

Other images made (description only):

- Primary background, an accent-colored staircase with a door on each step, a person climbing, a flag at the top, "Start small, win first. Every step has a way out."
- Landscape, light background, a bunch of three keys with a tag reading "Client's name", "Data and systems in the client's name."

## Sources

- Creative Bloq, "Mid-century modern graphic design: a designer's guide": simple geometry, bright or earthy colors, geometric sans-serif type, asymmetric layout, reduced illustration; Paul Rand, Saul Bass, Cipe Pineles.
