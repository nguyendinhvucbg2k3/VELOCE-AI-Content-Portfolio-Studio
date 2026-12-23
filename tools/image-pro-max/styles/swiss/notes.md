# Swiss

Simple geometric shapes combined on a grid to make a metaphor for the message, with little, tight text. Good for posts that make one point, announcements, covers, slides, thumbnails.

This file is knowledge drawn from a set of 20 Swiss posters, the classic posters of Müller-Brockmann, Hofmann and Gerstner, and the rounds of feedback while building.

## Learned from real posters

- The lead is the shape, or type blown up to an extreme size, not a title just big enough to read.
- The shapes form a system with relationships (concentric, same rhythm, repeated, fitting together), not one object set in the middle of the frame.
- Simple shapes: circle, half circle, arch, quarter circle, triangle, square, concentric rings, stripes, dot grid. Combine them by repeating one primitive and letting one cell differ, rotating the same primitive to create direction, fitting them tightly and leaving one deliberate gap, or overlapping solid colors.
- Real posters dare to use a full-bleed colored background and large colored shapes. Few colors, each with one role.
- Small text is split into several short blocks standing in columns, which makes a rhythm; not one paragraph. Text is sometimes rotated vertical or diagonal to break the upright stance.
- The grid is the filter: when everything stands on the column lines, the image looks intentional. The Weingart branch (offset type, layering) breaks the grid on purpose, when the image needs to be expressive.

## With the sample brand (TensorLab)

- Background: primary (blue), light (cream) or white. On the primary, text in white (`.sw-on-primary`) and the white logo (`{{LOGO_WHITE}}`); on white or light, ink text and the color logo. On dark or ink backgrounds the brand rules do not allow the logo.
- The accent dot is borrowed from the logo and marks the spot where AI comes in; it reads best when there is only one. The accent also works as a large block.
- The hollow rounded square is borrowed from the logo's Orbit ring; keep it closed, with no dot, so it does not become a copy of the logo.

## Toolkit

[`swiss.js`](swiss.js) builds shape primitives on a square module grid (`data-grid`, `data-cell`, `data-span`, `data-shape`, `data-rotate`, `data-color`); the syntax is at the top of the file. The CSS in the same file builds the column grid (`--cols`), margin, gutter and the text classes (`.sw-large`, `.sw-mid`, `.sw-small`, sizes `--size-l`, `--size-m`, `--size-s`; background `--bg-sw`).

## Examples

Three images with the same placement: shapes in roughly the top 2/3, text in roughly the bottom 1/3.

- Two systems of arches fit together, with a gap in the middle holding the accent dot: "the gap is in the middle" ([`examples/gap.html`](examples/gap.html)).

Other images built (description only):

- Rows of identical quarter circles, one cell is an accent dot: "it starts with the repetition".
- Concentric rings like a target, accent center: "diagnose first".

## Learned from feedback

- First Swiss set: type that was too bold looked dirty; many images were all black; real posters dare to use colored backgrounds, colored shapes, rotated text.
- Icons overused; large icons do not work.
- After the set of 20 posters: this style combines simple shapes with each other. The shape direction was approved.

## Sources

- A collected set of 20 Swiss posters (not included in the repo).
- Poster House, "Swiss Grid": Citroën, Giselle, Weniger Lärm, Musica Viva, Schützenfest.
- ColorMe, "Swiss Design phần 1" (in Vietnamese); We and the Color, "Swiss style graphic design…".
