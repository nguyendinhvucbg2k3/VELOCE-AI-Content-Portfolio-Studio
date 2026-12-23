# Acid Y2K

Early-2000s tech aesthetics, remade: chrome surfaces like metal with light and dark bands, wireframe floors and globes, HUD frames, four-point stars, wide type, uppercase machine-type labels. Suits ideas about AI, software, automation, platforms, when the image should look "future" and still be fun.

## How Y2K looks in 2026

- Studio 2AM (2026): today's Y2K treats chrome as a material with weight, not a finishing filter; it pairs chrome with halftone dots, hard-edged HUD frames, bubble type or type warped like a compression glitch. Their advice: use the toolkit as a grammar, combine things that share a logic instead of piling on props (hologram stickers, lens flares); maximalism only when it does a job.
- AIGA Eye on Design on "acid graphics": type like dripping liquid metal, organic shapes, op-art-like patterns, science fiction, 90s rave graphics.
- Monocle: Swiss posters today also use metallic inks and neon, recalling the 80s and 90s.

## With the sample brand (TensorLab)

- Chrome mixed from the brand colors: white, primary and dark bands alternating, with one place that turns sharply from dark to light (that is what makes the metal shine; an even soft blend is just an ordinary gradient). The accent version: dark, accent, white. This is the style's exception to the gradient rule.
- Primary wireframe on the dark background, or white on the primary. Four-point stars in the accent or white; one large star is enough.
- The central object is a thing from the work (a chat bubble, a spreadsheet, a platform globe), made of chrome or wireframe.
- Title in Google Sans Flex stretched to 140% and bold; small labels in Google Sans Code, uppercase. Long sentences stay in lowercase so they read easily.
- Text stands on flat areas: cover the wireframe floor in the text band at the bottom.

## Building blocks

CSS in [`acid-y2k.js`](acid-y2k.js): `.ac-art`, `.ac-title`, `.ac-small`, `.ac-code`, `.ac-logo`; change the background with `--bg-ac`. Text sizes come from `--size-m` and `--size-s` on the frame.

[`acid-y2k.js`](acid-y2k.js): `Acid.chrome(svg, id, {angle, base})`, `Acid.grid(svg, {horizon, …})`, `Acid.globe(svg, {cx, cy, r, …})`, `Acid.star(svg, {x, y, r, color})`, `Acid.hud(svg, {x, y, w, h})`. A chrome ring around a globe: draw the back half before the globe and the front half after it.

## Mistakes already made

- The small label on top repeated the title word for word; the label should name the area of work ("AI in operations"), not echo the sentence.
- A title stretched to 140% takes far more room than normal type; a landscape image needs the sentence broken into two short lines so a single word does not drop to a third line.

## Examples

- [`examples/assistant.html`](examples/assistant.html): a chrome chat bubble above a wireframe floor. "An assistant that knows your data."

Other images built (description only):

- Primary background, a tilted wireframe spreadsheet, auto-filled cells in the accent, an accent chrome star. "Data entry on autopilot."
- Landscape, a wireframe globe with a chrome ring. "The platform changes, you stay current."

## Sources

- Studio 2AM, "Y2K Graphic Design in 2026: What It Actually Looks Like Now".
- AIGA Eye on Design, "Acid Graphics Are the New Psychedelia, With a Heady Dose of Cynicism".
- Monocle, "In Switzerland, the poster refuses to become a relic".
