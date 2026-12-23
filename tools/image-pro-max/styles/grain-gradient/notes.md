# Grain gradient

Contemporary poster images: soft color glows mixed from the brand colors, covered with a film-like layer of noise grain, plus one sharp detail (a cut line, a circle, a dot) as the anchor. Suits short, manifesto-like lines, covers, the opening image of a series, when the image needs mood more than information.

The gradient is the core of this style.

## Why grain gradients feel current

- **Grain is what's new about the gradient.** A smooth gradient looks machine-clean and went stale a few years ago; adding noise gives it texture, like film or printed paper, and makes it feel less digital.
- **Soft, large glows that bleed off the edge.** The color fields have no outline, are bigger than the image and get cut by its edges, so they read as light rather than as shapes.
- **One sharp detail.** Among all the soft fields, a straight line, a thin ring or a solid dot in crisp focus is where the eye stops and where the metaphor lives.
- **The color shift tells a story:** from one color to another as from one state to another (before and after, us and the client).
- **Simple type.** One sans-serif family, medium to large size, medium weight; no extra decoration, the background is strong enough.

## With the sample brand (TensorLab)

- Mix colors only from the five brand colors and white. A dark or primary background takes the white logo (`{{LOGO_WHITE}}`); a light background takes the color logo.
- Accent yellow fading out on a dark or primary background turns a murky olive. Put accent glows on a light background, or shift the accent to white at the center and let it die off fast at the rim.
- Add the grain with `grain-gradient.js`; it should be coarse and strong enough to show clearly at phone size. Grain that is too fine disappears as soon as the image is shrunk.
- White text does not sit on the bright yellow part; break the lines so the text stays inside the dark part.
- Use the brand's real wording; this style suits short lines with few words.

## Building blocks

CSS in [`grain-gradient.js`](grain-gradient.js): `.gg-blob` (soft, absolutely positioned blob; set its size and `background: radial-gradient(...)` yourself), `.gg-title`, `.gg-small`, `.gg-logo`. Text sizes come from `--size-m` and `--size-s` on `main`.

[`grain-gradient.js`](grain-gradient.js): lays monochrome noise grain over the whole image with an overlay blend; `data-grain` on `main` changes its strength.

## Mistakes seen

- Two spheres with highlights and sharp edges: they look like stock 3D icons. Soft glows bleeding off the edge are what give the poster feel.
- Yellow fading out on a dark blue background becomes a muddy band.
- Fine grain (high frequency, faint) is almost invisible at phone size.

## Example

- [`examples/between.html`](examples/between.html): dark background, a blue glow on the left and a yellow glow on the right cut straight down the middle, a white circle broken and offset at the cut, "The break is between them."

Other images made (description only):

- Light background, a small sharp blue dot inside a wide soft yellow glow, "Start small, win first."
- Landscape image on a dark background, a soft glow of data inside a white ring, a yellow dot on the ring, "The data and the systems are in the client's name."

## Sources

- Kittl, "The resurgence of gradient design: but with a twist": gradients return with grain, blur, mesh gradients, used as abstract shapes and overlays; the color shift tells a story.
