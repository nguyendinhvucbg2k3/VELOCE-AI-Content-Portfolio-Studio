# Blueprint

The image looks like a technical drawing printed on blueprint paper: primary-color background, lines and text in white (`--on-primary`). Suits images that explain a process or a mechanism, or compare before and after.

This file is knowledge about how to draw, taken from technical drawing conventions and from rounds of feedback while building. Use it to understand why a drawing looks good and makes sense, then decide for each image yourself.

## The hard part is the drawing

A drawing looks real not because of the blue background or the grid, but because of what is drawn and how it is annotated.

**Draw an object, not a diagram of text boxes.** Text boxes joined by arrows look like a slide diagram, however blue the background. Technical drawings draw objects: a length of pipe, a turntable, a gear, a valve, a conveyor, a section. To talk about a process, find a mechanism with the same structure: data flows through a pipe, the steps are stations on a turntable, the blockage is a section of pipe drawn only in hidden lines. The object is seen straight on (from the front, from above) or cut in half, as in a real drawing.

**Lines have a hierarchy, and each line type has a meaning.** Technical drawings under ISO 128 use thick and thin lines, the thick about twice the thin. A thick line is a visible edge of the object. A thin line is everything that annotates: dimension lines, extension lines, leaders, section hatching. A thin dashed line is a hidden edge, a part that can't be seen or isn't there yet. A thin dash-dot line is a center line, an axis of symmetry, a pitch circle. US patent drawing rules put it briefly: only vary line thickness when the thickness means something. Kittl's article also warns that randomly varying weights ruin the drawing quality. Two weights used consistently make a drawing.

**The thin-line layer is what makes it rich.** Real drawings have many small lines: center lines running through the object, a center mark on every circle, break lines where the object is cut short, 45° hatching on sections, chains of dimensions, balloons leading to a parts list. Without this layer the image looks empty. But every line has to mean something. Measurements are real information from the message (time, number of steps, number of people); illustrative numbers are labeled as such on the image.

**Balloons and a parts list instead of long labels.** An assembly drawing doesn't write names on the picture. Each part gets a number in a circle, a leader from the number to the part, and its name in the parts list. The picture stays clean and long text has a place to live.

## Annotating cleanly

Most of the mess comes from annotations running over each other. The conventions below have existed for a long time to avoid exactly that:

- **Dimensions go outside the object.** Extension lines leave a small gap where they meet the object and run a little past the dimension line. Small dimensions sit close to the object, large ones further out; several dimensions in a row line up as a chain on one line. Measurement text is horizontal, read from the bottom.
- **Leaders are short and slanted.** Not parallel to an edge of the object, so they aren't mistaken for extension lines. They don't cross other leaders. A leader ending on a surface ends in a dot, one ending on an edge ends in an arrow. A short horizontal shoulder comes before the text.
- **Text doesn't touch lines.** Don't put text over a line or over a hatched area.
- **A detail circle** is a thin circle around part of the object, with a letter, and the enlarged view of that part is drawn separately elsewhere. A dashed circle drawn around something for emphasis cuts across connectors and box edges and looks messy.
- **Connectors** in a diagram run at right angles and avoid objects and text; connectors that leave from the same place share one trunk before they split.

## Sheet, color, type

- **The sheet:** a faint grid, an inner border, crop marks at the corners and registration marks at the middle of each edge make a digital image look like a printed sheet.
- **Color:** blue and white are the core of the style. The brand rules forbid the color logo on blue, so the logo is the white version (`{{LOGO_WHITE}}`). Yellow (the accent) is the only color left, like the yellow dot in the logo; one yellow dot marking one place reads clearest.
- **Type:** drawings use monoline lettering. Google Sans Code is in the same family as Google Sans Flex; when the text is Vietnamese, it has been tested with diacritics at 28 and 96px without breaking.

## Drawing kit

[`blueprint.js`](blueprint.js) draws the sheet, applies stroke widths to hand-drawn lines by class (`thick`, `thin`, `hidden`, `center`, `hatch`), and generates annotation lines from attributes (balloons, leaders, dimensions, radius, center marks, detail circles, boxes with text, connectors placed by hand or self-routing, accent dot). The syntax is at the top of the file. The CSS in the same file sets the background, the type and the two stroke widths `--thick`, `--thin`; text sizes are `--size-m`, `--size-s` on the frame.

Draw objects directly in SVG (`path`, `rect`, `circle`) with the classes above, each object in its own `<g>`. For shapes with many repeated parts (stations around a ring, bolts), compute the coordinates with a short Python snippet.

## Checker

After drawing, `blueprint.js` checks itself (writing the result to `data-check` on the frame) and `check.py` reports:

- **FAIL:** text touching a line or other text; leaders or dimensions crossing each other, crossing connectors or detail circles; connectors crossing each other or crossing an object away from their two ends; a detail circle crossing a box with text; a line running past the border; a connector that found no path.
- **WARN:** the drawing covers less than 30% of the frame or has fewer than 3 annotations, so it may look empty.

## Examples

- [`examples/pipe.html`](examples/pipe.html): a pipe drawn in section, two real pipe sections bolted at flanges, the middle section only hidden lines and a yellow dot. A chain of dimensions measures time: seconds, 2 days, seconds. Balloons lead to a parts list.

Other images made (description only):

- An indexing disc with six slots seen from above, one slot per step of the sample brand's way of working with clients. Leaders run along the radius and drop into their slot, so they don't cross the rim; pitch circle, center marks, a hatched hub in section, an arrow for the direction of rotation, a parts list.
- Two identical calipers measuring one task. Today the jaws open to 2 days; with AI they close to 2 hours (true 1/24 scale); yellow dot on the slider.

## Learned from feedback

- First set: right direction. A dashed emphasis circle cut across connectors and box edges and looked messy; the six-step ring looked more like a slide diagram than a drawing; too few thin lines, so it looked empty. The challenge of this style is drawing so that it looks good and makes sense.
- Redrawn set: approved.

## Sources

- ISO 128 (the parts on lines and presentation); McGill Engineering Design, "Principles of Dimensioning": thick to thin at least 2:1, the extension-line gap, dimension lines that don't cross, text read in one direction.
- Pressbooks, "Lines, lettering, and dimensions": line types and their meanings, slanted leaders with a horizontal shoulder, a dot or an arrow at the end.
- 37 CFR 1.84 (US patent drawing rules): short leaders that don't cross; only vary line thickness when it carries meaning; reference numbers kept clear of lines and hatching.
- Kittl, "Blueprint graphic design trend"; GetIllustrations, "How to draw blueprint style illustrations": two colors, monoline lettering, two line weights.
- UX Pilot, Blueprint poster template: grid, crop marks, registration marks.
- Adaptagrams libavoid and ELK: right-angle routing of connectors between fixed objects; `blueprint.js` uses a reduced version (path-finding on a grid, with a penalty for every turn and every crossing).
