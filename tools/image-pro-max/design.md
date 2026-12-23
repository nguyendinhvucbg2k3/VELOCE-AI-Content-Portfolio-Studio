# Design principles

Knowledge that applies to every style. What belongs to one style lives in `styles/<style>/notes.md`. The "Craft floor" section below holds the hard rules.

## Why AI images often look bad

An AI draws what it has seen most, so it drifts to the defaults: a headline, a paragraph and a footer like a corporate post, rounded cards like a web page, blown-up icons, a little of every color. What pulls an image away from the defaults is understanding one style deeply from real images, finding a visual metaphor for each image, and putting the image next to the style's references to compare.

## What we have learned

- **The hero is a visual metaphor.** Cover the text and the picture still tells the message. An image with only big text or a big icon tells nothing.
- **Images differ through their metaphors.** Within one style, a different picture for each message keeps a set consistent without looking samey.
- **A grid makes an image look intentional.** Set the margins, columns and gutters first, then place everything on them; where something breaks the grid, it breaks it for a reason.
- **The bigger the text, the lighter it can be.** Text from about 80px at weight 700 or more looks heavy and smudgy. Hierarchy comes from size, position, spacing and opacity.
- **Brand colors need a clear role.** An image left with only black text on white looks flat; a colored background, a block of color, a single accent gives it life.
- **Icons are only a companion to text.** Solar icons (`{{ICON:name}}`, 480 Design, CC BY 4.0) read well at the size of small text, next to the items of a list. An icon blown up as the main picture looks cheap.
- **Real words, few words.** Real information (tasks, money, time, places). Keep the long part for the post text.
- **Empty space gathered into blocks** looks good; scattered into stray gaps it looks unfinished.
- **Hand-drawn strokes, handwritten notes and curved arrows faked in code** look unfinished.
- **A thumbnail** is read at 160–320px wide: a few words, strong contrast.

## Craft floor (hard rules, every style)

- **Real logo:** use only the logo files in the brand folder, through `{{LOGO…}}` / `{{SYMBOL…}}`. If the brand names a logo file that can't be found, stop and say so; never redraw it. A brand with no logo is fine. On dark backgrounds use the white version that `render.py` builds from the original file. Don't rotate, stretch or recolor the logo, or place it on top of a shape.
- **Colors:** the five roles in `brand.json` (`--primary`, `--accent`, `--dark`, `--ink`, `--light`) plus white, or mixes of them.
- **Vietnamese diacritics** (when the text is Vietnamese): complete, and never touching the line above. Capitals with stacked marks need a line height of 1.05 or more. Very large text that bleeds off the edge must not crop the marks. Render "ỖỮẶẲ ỗữặẳ" at real size in a new font before using it.
- **Text size:** no text smaller than the format's `MIN_TEXT` (in `scripts/common.py`; 28px for the 1080 formats), so it reads on a phone.
- **No unintended overflow:** text stays inside the frame, except parts wrapped in `.bleed`.

## Sources

- frontend-design, canvas-design (Anthropic): fight the defaults, write the direction first, look again afterwards.
- Impeccable (pbakaus), design-anti-patterns: the signs of "looks like a template".
- The rounds of feedback while building this set of styles.

## Look before you deliver

`scripts/check.py` checks what a machine can: colors outside the palette, the logo, the size, the smallest text, overflowing text, diacritics touching the line above, large text that is too heavy, large icons, and Blueprint's own checks (labels touching lines, lines crossing). For everything below, open the image and look.

### Look like a stranger

- Put the image next to the style's preview and example (`scripts/compare.py`). Is the new image in the same class, or does it give itself away as amateur? Name the weakest spot and fix it.
- Shrink it to about 380px wide: within a second you know what it says.
- Cover the text: the picture still tells the message.
- All text reads, diacritics are complete, and no word sits alone on a line.
- Nothing looks unfinished or like a web page.
- Try removing one thing; if the image is no worse without it, remove it for good.

### Say it right

- Speak in tasks, money and time; nothing from the brand's `avoid_words` list.
- Numbers have a source, or are clearly marked as illustrative. No client names, no internal figures, no one's phone number, email or social media link.

### Not a copy of the last one

- Compare with the last few images of the same style in the log (`images/log.md`): the metaphor is clearly different.
