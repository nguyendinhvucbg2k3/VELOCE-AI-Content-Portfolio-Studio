# Newsprint

The image looks like a cheap, quickly printed newspaper: grey, slightly yellowed, grainy paper, a colored nameplate band, condensed bold sans headlines, coarse halftone pictures, ruled text columns, a horizontal fold. Good for newsletters, weekly news roundups, figures laid out like a market price table, covers with a big headline and teasers.

Knowledge drawn from newspaper layout handbooks and real newspaper pages (sources at the end).

## Why a newspaper page is easy to read

- **The nameplate** sits at the top of the page, large and steady; right under it is the dateline (issue, date, price) between a thin rule and a double rule. These two tell the viewer "this is a newspaper page" before they read a word.
- **Headlines sized by importance.** The lead story has the biggest headline and spans the most columns; secondary stories get smaller headlines. Readers know the reading order from headline size alone.
- **The deck** sits between headline and body, medium size, often italic, summing up the story in a line or two.
- **Narrow columns, column rules.** A clear gutter between columns with a thin rule in the middle. Horizontal cutoff rules separate one story from the next.
- **Pictures with a cutline** right underneath, in small text. Newspaper photos are halftones: dots of varying size instead of grey areas.
- **Ears**: two small boxes on either side of the nameplate, holding a weather forecast, a slogan or a figure. A teaser strip above or below the nameplate points to the inside pages.
- **Market-price tables**: item name on the left, number right-aligned, leader dots or a rule in between; up/down arrows and the change beside it.

## With the sample brand (TensorLab)

- The newsprint is mixed from the brand colors: the light color pushed a little toward the accent, then greyed with ink (the style sets `--paper`). Ink is `--ink`. The nameplate band is primary with text in `--on-primary` (white for this brand), like tabloids that use a colored nameplate band.
- Headlines: Google Sans Flex condensed (`font-stretch` about 45–70%), weight 650–800. Condensed type lets a long headline sit neatly on two lines, true to newspapers. Body text and deck: Fraunces.
- Halftone pictures: build a simple picture from solid shapes and let `newsprint.js` turn it into a coarse dot screen; big dots where it is dark, small dots where it is light. Only coarse dots (spacing 13–17 on a frame 1000 wide) give the newspaper feel; fine dots look like a pattern.
- The logo sits in a white box with a border (like an ad box on a newspaper page), because the brand rules allow the logo only on white.
- The content has to be real news or real brand lines. A page built like a news article whose content is an illustration is clearly labeled "Sample issue" or "Illustration", because text printed like a newspaper is easily taken for real news.
- The paper's name does not impersonate a real newspaper.
- Text on a phone: few, large text columns (from about 30px on the 1080 size) read better than many columns of small text; the dense feel comes from rules, the page index and page numbers, not from tiny text.

## Building blocks

CSS in [`newsprint.js`](newsprint.js): `.np-band` (primary nameplate band), `.np-name` (condensed paper name), `.np-dateline`, `.np-headline` (condensed headline), `.np-deck`, `.np-label` (condensed uppercase label), `.np-small`, `.np-columns` (ruled text columns), `.np-rule` (`.np-rule.thick` for a heavy one), `.np-primary` (text in the primary color; turns to ink when the primary is too light to read on the paper), `.np-box` (white box for the logo), `.np-halftone` (halftone picture).

[`newsprint.js`](newsprint.js): turns the shapes in `<g class="source">` into a halftone dot screen (`data-tone` for darkness, `data-ink="primary"` for a primary-colored area, `data-pitch` for dot spacing on the svg), and adds paper grain and a horizontal fold (`data-fold="none"` to remove it, `data-fold-y=".47"` to move it).

## Mistakes we have hit

- The first version used light paper, a serif paper name and headline, thin rules: next to the Editorial style the two looked alike. What sets a newspaper apart from a magazine is the cheap paper, condensed bold headlines, coarse halftones and a colored nameplate band.
- Paper that is too dark grey looks dirty; newsprint should lean warm and light, only a little grey.
- A halftone of an abstract blob is not recognized as a picture; halftone a recognizable object (a person, a clock, a form), large and with thick strokes, since coarse dots lose small details.
- The first version had three 28px text columns on the 1080 size: unreadable on a phone.

- When the text is Vietnamese, justifying it in a narrow column opens white "rivers" running down the column, because the words are short and the spaces many. Narrow columns are set ragged right.
- A long headline left to wrap on its own can leave one word alone on the last line; break headlines by hand.

## Examples

- [`examples/front-page.html`](examples/front-page.html): a portrait front page, nameplate band, condensed headline, a halftone of two apps with a broken link between them, two text columns, a page index.

Other images made before (description only):

- A market-price style table "Staff hours per month", halftone bars before and after, a down arrow, sample figures.
- A landscape cover with ears inside the nameplate band, the headline "Measure before, measure after.", a halftone stopwatch, a three-item teaser strip.

## Sources

- Tim Harrower, *The Newspaper Designer's Handbook*: nameplate, deck, cutline, cutoff rules, gutters, headline size by importance.
- Society for News Design, award-winning front pages: ears, teaser strips, halftone pictures.
