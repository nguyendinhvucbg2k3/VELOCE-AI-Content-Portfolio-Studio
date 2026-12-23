# Isometric 3D

Boxes drawn flat on the isometric angle (axes tilted 30°, no vanishing point), one shade per face (top light, left the base color, right dark), no soft shadows. Neat, clear, systematic. Suits processes, floor plans, departments and how they relate, scope, order.

## What isometric is for

- Craftwork (2026): isometric scenes work when the relationship between the parts is the point (the steps of a process, a workspace, stages). Start with the fewest blocks that show the relationship; leave the explaining to the text, since small labels in perspective are hard to read; keep the shading direction and scale consistent.
- Design Shack: keep exactly one viewing angle for every object (a different angle jars), avoid drawing so much detail that viewers look at the construction instead of the idea, avoid a cartoonish look and garish colors.

## With the sample brand (TensorLab)

- Primary blocks for departments and software; one accent block is the place that carries the meaning (where money leaks, the software chosen, the part already built). White or light floor; on a primary background the floor tiles are a pale shade of the primary.
- The three faces take their shades from the base color: the top mixed with white, the right mixed with the dark. The accent mixed with the dark turns a muddy brown, so the dark face of an accent block mixes in very little.
- Draw order is the easiest thing to get wrong: far blocks (small x + y) are drawn first. The floor slab and paths on the floor are always drawn before every block.
- No text labels inside the scene; sentences go on flat background areas.

## Building blocks

CSS in [`isometric.js`](isometric.js): `.is3-art`, `.is3-title`, `.is3-small`, `.is3-logo-box`; change the background with `--bg-iso`. Text sizes come from `--size-m` and `--size-s` on the frame.

[`isometric.js`](isometric.js): `const I = Iso.create(svg, {ox, oy, s})`; `I.box({x, y, z, w, d, h, color, k})`, `I.floor({x, y, w, d, color})`, `I.path([[x, y], …])`, `I.point(x, y, z)`; call `I.draw()` last to sort the draw order. `k` forces the order (floor slab `-1e5`).

## Mistakes already made

- A large floor slab sorted by its own center covered the blocks behind it; force the slab to be drawn first.
- Stairs sorted the wrong way: a tall far block drawn later covered the near step.
- A two-level shelf with no posts looked like two floating planks; cut it down to one shelf, one empty slot and a box pulled out.

## Examples

- [`examples/ops-map.html`](examples/ops-map.html): the company floor plan, department blocks joined by walkways, an accent block with a pin. "Operations map."

Other images built (description only):

- A shelf of boxed software, one accent box pulled out. "If an off-the-shelf tool fits, use it."
- Landscape on a primary background, a large floor plan, a small fenced-off patch with an accent block built on it. "Pilot on a narrow scope."

## Sources

- Craftwork, "Website Illustration Trends 2026: Explained".
- Design Shack, "Isometric Design & Illustration: An Eye-Catching Trend".
