# Collage

The image is a scrapbook page: scraps of paper and pieces of interface cut out and glued over each other, tilted a few degrees, torn edges, tape, white-bordered stickers, letters cut one by one from many sources. Playful, handmade. Suits ideas about putting together things that already exist, about paperwork, records, measuring, and images meant to feel close and familiar rather than glossy.

## Why collage feels current

- The 2025–2026 trend goes back to handmade and scrapbook textures to push against the slick look of machine-made images: torn paper edges, washi tape, thick white-bordered stickers, tickets, stamps, receipts, ruled paper, letters cut from magazines mixed with typewriter type.
- It's Nice That names it "pick and mix": lettering pieced together from many sources like a ransom note, personality over evenness.
- How the pieces sit: they overlap as if real, tilted a few degrees off ("nothing too straight"), the edge of the piece underneath peeks out, many materials mixed, a bold background color.

## With the sample brand (TensorLab)

- The glued pieces are real work UI or paperwork (a spreadsheet, an order form, a chat bubble, a file folder, a banknote, a ruler, a stopwatch). This is the sample brand's "real UI" spirit, only cut out and glued.
- No drop shadows: pieces overlap only through layer order and different colors. A piece the same color as the background disappears (a primary header on a primary background), so change the piece's color.
- The tape is where the idea goes: over the seam between two pieces, holding a label.
- Letters cut one by one suit a short phrase or a name. When the text is Vietnamese, each character keeps all its diacritics in one scrap; in any language a whole word never breaks across lines. A long sentence is set cleanly on one torn paper scrap.
- The logo sits in a white box glued on at a tilt.

## Kit

CSS in [`collage.js`](collage.js): `.cl-piece` (absolutely placed piece, `--tilt`), `.cl-sticker` (sticker border), `.cl-tape`, `.cl-staple`, `.cl-cut`, `.cl-logo`, text sizes `.cl-title` (`--size-m`) and `.cl-small` (`--size-s`); change the background with `--bg-cl`.

[`collage.js`](collage.js): `data-tear="t r b l"` tears the named edges (`data-tear-depth` sets the depth); `.cl-tape` gets jagged ends; `.cl-cut[data-text]` cuts the text into single-character scraps (`data-colors` picks color pairs by index, `data-seed` on the frame changes the cut); `data-lines` makes ruled paper (`data-lines-color` for the line color). A shaped sticker is an SVG with a thick white stroke and `paint-order="stroke"`.

## Mistakes we have hit

- Cut-out letters wrapped in the middle of a word ("đ / o" in a Vietnamese word); the characters of one word have to be grouped so they never wrap.
- A chat bubble drawn as a rounded box looked like a card; adding a tail made it a bubble.

## Examples

- [`examples/seams.html`](examples/seams.html): a spreadsheet, an order form and a chat bubble glued close together, accent tape over the seams. "Keep the tools you already use."

Other images made before (description only):

- A cut-letter headline, a paper ruler, a sticker stopwatch, a scrap of a banknote. "Measure before, measure after."
- Landscape: a dark file folder, a label "Your company" held on with tape. "The data is in the client's name."

## Sources

- Pixlr, "Handmade, Scrapbooked, and Dopamine-Bright": torn edges, washi tape, white-bordered stickers, tickets, stamps, ruled paper, magazine cut-out letters, tilted pieces, layering, bold backgrounds.
- It's Nice That, graphic design trends 2026: "pick and mix" lettering, cut-out pieces laid out like specimens, scrapbook and collage against the smooth digital look.
