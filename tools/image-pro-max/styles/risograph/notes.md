# Risograph

The image looks printed on a Risograph: light paper, two inks (primary and accent), grainy ink, layers slightly out of register, and a third color where the two inks overlap. Good for images that should feel warmer and more hand-made than Swiss: single-idea posts, covers, event posters, course images.

Knowledge drawn from Riso print shops' guides and articles about this kind of printing (sources at the end). The sample brand has only two main colors, which suits a two-ink print.

## How a Riso machine prints, and why it looks this way

- **One layer per ink.** The machine prints one color at a time, like screen printing. The file is split into grayscale layers, one per ink. One ink is easiest, two is still simple; the more inks, the harder it gets.
- **The ink is slightly transparent, so overprints make new colors.** Blue over yellow gives green, pink over blue gives purple. Much of Riso's appeal sits in these overlaps: two inks already give three colors. UX Pilot advises choosing an ink pair that overprints into a nice color; two dark inks over each other easily turn muddy.
- **1–2 mm of misregistration between layers.** Layers are printed one after another, so they never line up perfectly. A slight offset looks crafted; an offset where things need to fit tightly (a thin outline in one color around a shape in another, text in one color right against a frame in another) looks like a mistake. Oxford Green Print advises leaving about 5 mm between two differently colored things that need to sit close, or making them the same color.
- **Ink lies unevenly and is grainy.** Large solid areas print blotchy; print shops advise keeping coverage under about 70% for large areas. Halftone (a dot screen) is the way to get light areas, each ink at its own screen angle.
- **Text:** dark inks (black, dark blue) suit small text; light inks (orange, pink, yellow) do not. Thin white text on an ink area gets lost; large or bold white text is fine. Here text is printed in the primary ink; text on a primary area is left as bare paper (the light color).
- **The paper is part of the image:** uncoated, slightly off-white, the ink soaks in.

## With the sample brand (TensorLab)

- Light paper (`--light`), primary (blue) and accent (yellow) inks. Primary over accent gives a green that is not in the palette. `risograph.js` blends the primary layer with "darken" instead of "multiply" so the overprint is brighter and less muddy.
- The color logo reads clearly on the light paper, and its yellow dot still shows.
- Riso suits simple shapes, large areas, easy-to-read metaphors: a row of stamps, a stack of paper printed in many copies, a highlighter stroke across a ledger. The spot where the two inks overlap is the place to put the meaning.

## The printer

[`risograph.js`](risograph.js) fakes the print: it fills each layer `<svg class="ri-layer" data-ink="primary|accent">` with its ink color, punches fine grain and makes the ink heavier in some places and lighter in others, shifts the accent layer a few px out of register, blends the layers as an overprint (multiply), and prints a halftone when a shape has `data-halftone`. HTML text with class `ri-text` gets the same grain; if the primary is too light to read on the paper, the text is printed in the accent (or ink) instead. Syntax at the top of the file. The CSS in the same file sets up the paper, the text and the layers.

To keep part of a later layer from printing over a shape in front of it (like a stack of paper where the top sheet hides the rest), clip that part with a `clipPath` inside the same layer.

## Examples

- [`examples/stamps.html`](examples/stamps.html): eleven identical stamps in the primary ink, one spot printed in the accent with its stamp knocked off it. "AI stamps the routine. People check the odd one."

Other images made before (description only):

- A stack of forms in a primary halftone, staggered like many printed copies, the top sheet in solid accent, ruled lines in primary printed over it. "One form, retyped thirty times."
- Two ledgers printed in primary side by side, a yellow highlighter stroke across the line that doesn't match. "Month-end reconciliation of receivables."

## Sources

- Dribbble, "An Intro to Risograph Printing": one layer per ink, overprints make new colors, misregistration and blotchiness are part of the character.
- Oxford Green Print, "Design for Riso": 1–2 mm misregistration, leave 5 mm between two colors that sit close, large areas under 70%, light inks are poor for small text, thin white text gets lost.
- UX Pilot, "Riso Duo" poster template: off-white paper, two inks, the later layer shifted off the earlier one, overlaps multiply.
- Riso file-prep guides from MICA, MCAD, SAIC: separating grayscale layers, screen angles.

## Learned from feedback

- Approved in the first round.
