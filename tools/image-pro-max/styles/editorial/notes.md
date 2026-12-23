# Editorial

The image looks like a magazine page: a large serif is the main picture, italics stress exactly one word, thin rules, plenty of white space. Good for quotes, opinion pieces, contents pages, opening spreads, when the words are strong enough on their own.

Knowledge drawn from articles on magazine design (sources at the end).

## Why magazine pages look good

- **Type is the picture.** With no photo, a very large serif headline with high contrast between thick and thin strokes makes the layout by itself. A wide gap in sizes (the headline five or six times the small text) gives the page a clear entry point.
- **Few typefaces.** Usually one serif for headlines and one sans for small text; more families make the page messy.
- **Italics for emphasis.** One italic word or phrase in a headline changes the tone of the sentence without adding a color.
- **White space is deliberate.** Upmarket magazines often leave about a quarter of the page empty; the empty space lifts the headline.
- **Entry points:** a drop cap (three lines tall), a large quotation mark, Roman numerals for sections lead the eye into the page. Ernest Journal uses the same color for drop caps, pull quotes and headlines, repeated across pages for consistency.
- **Rules:** a heavy rule under the page head (section name, logo), thin rules between sections, like the frame of a newspaper page.
- **Column grid:** two or three columns; three feel more like a magazine. Break the grid now and then for an opening spread.

## With the sample brand (TensorLab)

- White or light paper, text in `--ink`, the primary color for the quotation mark, drop cap or section numbers. An accent highlighter stroke under one phrase, following the existing brand rules.
- Serif: Fraunces (when the text is Vietnamese: tested with its diacritics at 28–120px, no broken marks); keep the `opsz` axis high for headlines, weight around 340–380, since the bigger the type the lighter it should be. Small text: Google Sans Flex.
- The words have to be real: take them from the positioning, the promises, the brand story or published posts; when quoting someone, credit the source correctly.

## Building blocks

[`editorial.js`](editorial.js): `.ed-title` (serif headline), `.ed-serif`, `.ed-label` (spaced uppercase label), `.ed-small`, `.ed-body` (serif body text), `.ed-rule` (rule; `.ed-rule.thin` for a thin one), `.ed-dropcap` (drop cap), `.ed-highlight` (highlighter stroke; it takes the lighter of the accent and the primary, so the text on it stays readable).

## Mistakes we have hit

- A drop cap splits the first letter from the rest of the word, so a paragraph that opens with a proper noun or brand name breaks the name ("T" apart from "ensorLab"). A paragraph with a drop cap opens with an ordinary word.

## Examples

- [`examples/quote.html`](examples/quote.html): a large primary-colored quotation mark, the line "The software works. The gaps between don't.", the word "between" in italics with a highlighter stroke.

Other images made before (description only):

- A contents page of the four promises, primary Roman numerals, each item one serif line and one line of small text.
- An opening spread with "Start small, win early." very large on the left and a narrow text column with a drop cap on the right.

## Sources

- Creative Bloq, "10 rules for better editorial design": a grid with exceptions, few typefaces, white space, entry points.
- Smashing Magazine, "Inspired Design Decisions: Ernest Journal": high-contrast serifs, about a quarter of the page left empty, two or three columns, drop caps and pull quotes in the same color.
