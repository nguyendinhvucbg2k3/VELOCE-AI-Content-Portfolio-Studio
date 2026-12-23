# Glass

Thick, clear glass laid over a flat, bold picture: a lens, a few bubbles, a rounded bar. The glass is only interesting because of what it does to what lies under it: it magnifies the middle, bends and squeezes things at its rim, splits a thin fringe of color there and catches a bright edge. Good for "look closer", seeing something clearly, a detail that matters, AI and software topics; a short line or one word with the glass as the picture.

Learned from liquid-glass posters and type work on Behance (a lens over a line of type, glass rings over big type, bubbles over a bold glyph, glass bars over stripes) and from how Apple describes Liquid Glass (a material that reflects and refracts what is around it, with specular highlights that follow the light).

## Why it looks good

- **Something to bend.** The best pieces put the glass over something flat, bold and regular: big type, stripes, a grid, a single shape. Lines that run straight outside and curve inside are what tell the eye "glass". Over an empty background the glass disappears.
- **The rim does the work.** The middle stays calm; toward the edge the picture squeezes, stretches and finally turns over, and red and blue separate there by a hair. That edge is where it looks real.
- **Light on the edge.** A thin bright line along the rim, a soft highlight on the side facing the light, a slightly darker edge opposite, and a soft shadow under the glass on light grounds.
- **Few pieces.** One big lens, one bar, or a small family of bubbles in different sizes. Lots of identical glass panels is the frosted "glassmorphism" look, which has become a cliché.
- **Clear, not frosted.** The glass stays sharp and transparent. A blurred, milky panel on a purple gradient is a different and tired look.
- **Calm ground.** Off-white or one dark color, with the picture under the glass in the brand colors.

## What stays and what changes

Stays: clear glass, a flat bold picture under it, bending strongest at the rim, a bright edge.

Changes: the shape of the glass (a dome, bubbles, a pill or a rounded slab), what lies under it (type, stripes, a brand shape), light or dark ground, how thick it is and how wide its curved rim is.

Text that must be read sits outside the glass, or under the flat middle of a pill or slab; reading through a dome or a rim is hard.

## With the sample brand (TensorLab)

- Stripes, tiles or a big word in the primary blue under the glass; yellow for one small detail; light paper or the dark navy ground.
- Metaphors that fit what TensorLab says: looking closer at the gaps between tools, seeing the same data more clearly.

## Building blocks

[`glass.js`](glass.js):

- `.gl-under` the flat picture under the glass (fills the frame). Draw everything that should be bent in here.
- `.gl-lens` a piece of glass, placed with `left`, `top`, `width`, `height`; a dome by default, give it a `border-radius` for a pill or a slab (flat top, curved rim, like Apple's Liquid Glass). `--gl-depth`, `--gl-bezel`, `--gl-ior`, `--gl-disp` tune it; `--gl-zoom` adds a magnifier.
- `.gl-top` the layer above the glass for text and the logo, which stay sharp. `.gl-title`, `.gl-small`.
- Set `--gl-bg` on the frame for the ground color.

How it works, as in kube.io's write-up on Liquid Glass in the browser: the glass surface is a squircle profile across its rim; for each point a ray straight down is bent by Snell's law (index about 1.5) and lands on the picture shifted toward the inside. That shift becomes an SVG displacement map, one each for red, green and blue with slightly different indices (the color fringe), and a rim light is drawn where the edge faces the light. Each lens shows a copy of `.gl-under` through that filter. It needs Chrome, which the render script uses; no library is loaded.

## Examples

- [`examples/lens.html`](examples/lens.html): a long pill of glass over the line "Look closer."; the flat middle keeps the words readable, the round ends bend the letters under them.

Other images made while building the style (description only):

- A glass dome on a three-line headline: striking, but the words under the dome get hard to read.
- Four bubbles of different sizes over a blue disc crossed by a yellow bar, on navy; "Same data, a clearer look."
- A pill of glass across blue stripes, flat in the middle, bending the stripes at its round ends, with a Vietnamese line, "Nhìn rõ chỗ hở giữa các công cụ".

## Learned from feedback

- The first version drew the bend by hand (magnify the middle, push the rim outward) and looked broken: jagged corners, sharp folds, little sense of thickness. Working out the bend from a real surface profile with Snell's law fixed it.

## Sources

- Behance: Cuong Nguyen, "OCT_2X26 | Motion Posters" (a lens over a line of type); "Liquid Glass Texture Pack" cover (glass rings over big type); Ben Fearnley, "Type & Distortion" (bubbles over a bold glyph); Sandy X, "Liquid Glass" (rings over a gradient).
- Apple Newsroom, June 2025, "Apple introduces a delightful and elegant new software design": Liquid Glass reflects and refracts its surroundings, reacts to movement with specular highlights.
- kube.io, "Liquid Glass in the Browser: Refraction with CSS and SVG": surface profiles (convex circle, squircle), Snell's law, displacement and specular maps.
- ekino, "Liquid glass in CSS and SVG" (Medium): building refraction with an SVG displacement map.
- Codrops, "Creating the Effect of Transparent Glass and Plastic in Three.js": the 3D route (transmission, thickness, IOR, environment map); not used here because it would need a library and a 3D scene for text.
