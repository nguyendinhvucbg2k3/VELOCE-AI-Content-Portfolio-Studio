# Paper layers

The image looks like a cut-paper model stacked in layers: each layer is a sheet cut along a curve or as a frame, the layers go from light to dark, and each one casts a shadow on the layer behind it, which gives depth. Calm, deep, carefully made. Suits ideas about layers, going deeper step by step, steps that follow each other, the depth of a problem.

## Why it reads as paper

- Owen Gildersleeve stacks layer after layer of card; the shadows between the layers matter as much as the paper. Eiko Ojala makes digital images that look like cut-and-assembled paper, with saturated color and a clear focal point.
- Depth comes from three things: far layers get darker or lighter evenly along one scale, the cut edges curve softly, and the shadows fall on the same side for every layer (light from one direction).

## With the sample brand (TensorLab)

- A shade scale of the primary color, from almost white to the dark color (`--s1` to `--s7`). The accent is for one small point that carries the idea (a door, a coin, a flag), not a whole layer.
- No blurred shadows. A shadow is a solid copy of the layer, offset a few points, colored as a darker shade of **the surface it falls on** (the layer below mixed with `--dark`). A solid dark shadow on a light layer looks like an outline, not a shadow.
- Draw in the order the object needs: for a tunnel, draw the deep layers first and the near frames last, so the shadow falls inside the hole along its top edge. For mountains, hills, layers of soil, draw the far layers first and the near ones last, with the shadow offset upward above the near layer's edge.
- Text sits on a flat area of the first or the last layer, not over a curved edge.
- The logo sits in a white label; on a dark layer use the white version (`{{LOGO_WHITE}}`).

## Kit

CSS in [`paper-layers.js`](paper-layers.js): the scale `--s1`…`--s7`, `.pl-art`, `.pl-title` (`--size-m`), `.pl-small` (`--size-s`), `.pl-logo-box`; change the background with `--bg-pl`.

[`paper-layers.js`](paper-layers.js): `Paper.stack(svg, [{d, color, shadow}], {dx, dy})` draws the layers with their shadows; `Paper.wave({y, amp, period, phase, bottom, extra})` makes one layer of hills or waves (`extra(x)` adds height, for example a mountain); `Paper.frame(x, y, w, h, r, hole)` makes a frame with a hole; `Paper.rect` a rounded rectangle.

## Mistakes we have hit

- The same solid dark shadow on every layer turned into a black outline around each layer; switched to a darker shade of the surface underneath.
- Drawing the near frame first and the deep frame last gave a stack of raised trays, not a tunnel.

## Examples

- [`examples/exits.html`](examples/exits.html): six frames nested into a tunnel, an accent door on each frame. "Every step has an exit."

Other images made before (description only):

- A cross-section of soil layers, a probe line going down to a coin in a deep layer. "Find where the money is leaking."
- Landscape: a big mountain behind, a small hill in front with a flag already planted. "The first project needs to win more than it needs to be big."

## Sources

- The Inspiration Grid, "Handcrafted worlds: layered papercut art by Owen Gildersleeve": stacked layers of card, shadows between layers.
- Colossal, "Eiko Ojala: Current Affairs" (2024): digital images that look like cut-and-assembled paper, strong color, clear focal point.
