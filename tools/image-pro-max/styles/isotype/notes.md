# Isotype

Pictures that count: each figure stands for a fixed amount, and more means more figures. A full-color background, large flat counting figures repeated into a rhythm, one big number, few words. Good for showing one number against another: time, hours of work, money, people, tasks.

Knowledge drawn from Isotype by Otto Neurath, Marie Neurath and Gerd Arntz (Vienna, from 1925) (sources at the end).

## Why counting pictures are easy to read

- **Add figures, don't enlarge them.** This is Isotype's first rule. The eye counts figures and compares row lengths far more accurately than it compares the areas of a big and a small shape.
- **Each figure has one fixed value across the whole image**, stated in a key ("1 calendar = 1 week"), so anyone can check it. A fraction cuts the last figure to the fraction.
- **Simple figures, front view, no perspective.** Arntz cut his figures in wood, so they are solid silhouettes with little detail, recognizable at once at a small size. "Better to remember a simple picture than to forget an exact number."
- **Words go with the pictures.** Isotype is a helper language: there is always a title, row labels and a key. Labels sit on the left, figures run to the right, rows align on the left edge so their lengths can be compared.
- **The transformer.** Marie Neurath read the raw data and chose one question for the chart to answer. One image answers one question; it does not lay out all the data.
- **Few colors, each with a meaning:** color sorts (before and after, this group and that), it does not decorate. A part that is a range (may be added) uses the same figure in a lighter color.

## With the sample brand (TensorLab)

- The modern take: a full-color background (primary or accent), large counting figures filling most of the image, few words, one big number. The figures repeat into a rhythm like a pattern; an intro image, or one that does not really count, can let the figures bleed off the edge.
- On the primary background: white figures, the faded part in see-through white. On the accent background: primary figures, the faded part in solid white (`--faded-color: #fff; --faded-opacity: 1`). A see-through color on a different color background (see-through accent on primary, see-through primary on accent) turns muddy.
- White logo on the primary background; on the accent background put the logo in a rounded white box (`.is-logo-box`).
- The counting figures are drawn in `isotype.js`, flat and solid like Arntz's; Solar icons are not used as counting figures because Solar icons are outline interface icons.
- Numbers must be real (price, time, headcount) or marked "Illustrative numbers". Whether prices go on a public image is the brand owner's call.

## Toolkit

CSS in [`isotype.js`](isotype.js): `.is-number` (the big number), `.is-title`, `.is-small`, `.is-label`, `.is-table`, `.is-row`, `.is-legend`, `.is-logo-box`; change the background with `--bg-is`.

[`isotype.js`](isotype.js): `<div class="is-row" data-figure="calendar" data-count="4" data-extra="4" data-color="accent" style="--fig:120px">` makes 4 solid calendars and 4 faded ones. `data-total="14"` draws 14 boxes, the first `data-count` solid, the rest faded (how many are left out of the total). `<span class="is-single" data-figure="calendar">` makes one figure for a key. Figures: `person`, `calendar`, `clock`, `money`, `paper`, `computer`.

## Mistakes made

- The first version had white paper, small black figures, labels on the left: it looked old and dry, like an infographic slide. A full-color background, large figures and few words is what gives it a graphic feel.
- A fraction that is too small (half a day on a weekly unit) leaves only a sliver, which looks like a missing figure.
- The clock hand drawn as two overlapping shapes, with evenodd holes, filled the overlap back in; draw the hand as one continuous shape.
- A banknote drawn in a square box had empty space above and below; flat figures use the middle band of the box.

## Examples

- [`examples/weeks.html`](examples/weeks.html): landscape, primary background, "5–10 weeks", diagnosis 1 solid calendar and 1 faded, pilot 4 solid and 4 faded. The sample brand's numbers.

Other images made (description only):

- Accent background, "70 → 16 hours", 14 clocks of which 3.2 primary clocks are the hours still spent and the white part is the hours given back. Illustrative numbers.
- Primary background, price of a diagnosis, one department 4 accent banknotes, the whole company 8. The sample brand's numbers.

## Sources

- Wikipedia, "Isotype (picture language)": the add-don't-enlarge rule, fixed values, no perspective, words alongside, the role of the transformer.
- isotyperevisited.org (University of Reading), "Introduction": Arntz's role, woodcuts, Marie Neurath as the transformer.
