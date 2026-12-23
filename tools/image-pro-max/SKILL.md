---
name: image-pro-max
description: Make still images in code for posting or presenting, in one of the named graphic styles in styles/, with colors, font and logo taken from a brand folder (or a neutral default when there is none). Use it for social posts, posters, banners, covers, thumbnails, one-page slides, to turn an idea into a picture, when a style is named, or to revise an image already made. Photos or photorealistic people, charts of real data, logo design and video are not part of this skill.
---

# Image Pro Max

Call the folder holding this file `S`. Every path below is relative to `S`.

- **Language:** answer in the language the user writes in, and write the text on the image in that language too.
- **Brand:** colors, font, logo and logo rules live in a brand folder (`brand.json`, optional logo files, optional `README.md`). `scripts/render.py` looks in this order: `--brand`, `$IMAGE_PRO_MAX_BRAND`, `./brand` in the working folder, `~/.image-pro-max/brand`, then the neutral default `S/brand/default` (no logo). If the brand folder has a `README.md`, read it before building. [`brand/README.md`](brand/README.md) explains the format; `S/brand/tensorlab` is a full sample.
  - A brand can be just one color: the other roles are mixed from it, and text on it turns ink or white, whichever reads.
  - A brand can have no logo: the logo spots in the styles and examples drop out together with any box that held only the logo.
  - **If `brand.json` names a logo file that can't be found, stop and say so. Never redraw a logo.**
  - The "With the sample brand (TensorLab)" section in each `notes.md` is written for the sample; with another brand, read it as an example of fitting a style to a brand.
- **General knowledge:** [design.md](design.md), including the craft floor and the look-before-you-deliver list.
- **Styles:** one folder per style, `styles/<style>/`, with `notes.md` (what the style is, learned from real work), `<style>.js` (its CSS and drawing code in one file), one example in `examples/` and a preview image `preview.png`. The list is below.

When the user comments on how an image looks, write it into the "Learned from feedback" section of that style's notes (or at the end of this file if it applies to every style) first, then make the change.

## Styles

Each style has a preview made in that style (`styles/<style>/preview.png`).

| Style | Preview | Good for |
| --- | --- | --- |
| [Swiss](styles/swiss/notes.md) | ![Swiss](styles/swiss/preview.png) | One clear point: an announcement, a cover, a slide, a thumbnail |
| [Risograph](styles/risograph/notes.md) | ![Risograph](styles/risograph/preview.png) | Warm, printed feel: event posters, courses, a single-idea post |
| [Blueprint](styles/blueprint/notes.md) | ![Blueprint](styles/blueprint/preview.png) | Explaining a process or a mechanism, before and after |
| [Neo-brutalism](styles/neo-brutalism/notes.md) | ![Neo-brutalism](styles/neo-brutalism/preview.png) | A simple idea that must stand out, a short list, two sides compared; bold and fun |
| [Grain gradient](styles/grain-gradient/notes.md) | ![Grain gradient](styles/grain-gradient/preview.png) | A short manifesto line, a cover, the opening of a series; mood over information |
| [Editorial](styles/editorial/notes.md) | ![Editorial](styles/editorial/preview.png) | Quotes, opinion pieces, contents pages, openers; when the type is the picture |
| [Glitch](styles/glitch/notes.md) | ![Glitch](styles/glitch/preview.png) | Errors, risk, two things running at once, promises you can't trust |
| [Collage](styles/collage/notes.md) | ![Collage](styles/collage/preview.png) | Joining what's already there, paperwork, files, measuring; hands-on and friendly |
| [Acid Y2K](styles/acid-y2k/notes.md) | ![Acid Y2K](styles/acid-y2k/preview.png) | AI, software, automation, platforms; futuristic but playful |
| [Isometric 3D](styles/isometric/notes.md) | ![Isometric 3D](styles/isometric/preview.png) | Processes, floor plans, the parts of a system and how they connect, scope |
| [Swiss-punk](styles/swiss-punk/notes.md) | ![Swiss-punk](styles/swiss-punk/preview.png) | A short strong line, a number, a milestone; energy from type alone |
| [Mid-century](styles/mid-century/notes.md) | ![Mid-century](styles/mid-century/preview.png) | Commitments, ways of working, one idea explained to a newcomer; cheerful and approachable |
| [Op-art](styles/op-art/notes.md) | ![Op-art](styles/op-art/preview.png) | A short idea with a clear picture: the odd one out, converging on a point, zooming into a detail |
| [Isotype](styles/isotype/notes.md) | ![Isotype](styles/isotype/preview.png) | Comparing one number with another by counting figures: time, hours, money, people |
| [Kinetic type](styles/kinetic-type/notes.md) | ![Kinetic type](styles/kinetic-type/preview.png) | Slogans, commitments, one number; when a short line is the whole message |
| [One line](styles/one-line/notes.md) | ![One line](styles/one-line/preview.png) | People, continuity, working side by side |
| [Pixel](styles/pixel/notes.md) | ![Pixel](styles/pixel/preview.png) | Machines, software, automation, time; playful, like an old game |
| [Newsprint](styles/newsprint/notes.md) | ![Newsprint](styles/newsprint/preview.png) | Newsletters, news roundups, figures laid out like a price table, covers with a big headline |
| [Liquid](styles/liquid/notes.md) | ![Liquid](styles/liquid/preview.png) | Flow, connecting, splitting off on your own, bottlenecks |
| [Code pattern](styles/code-pattern/notes.md) | ![Code pattern](styles/code-pattern/preview.png) | Data, process, order and chaos; a backdrop for a short line |
| [Paper layers](styles/paper-layers/notes.md) | ![Paper layers](styles/paper-layers/preview.png) | Layers, going deeper step by step, stages, the depth of a problem |
| [Screenshot](styles/screenshot/notes.md) | ![Screenshot](styles/screenshot/preview.png) | An opinion in a sentence or two, a question and its answer, a short note; reads like a person, not an ad |
| [Glass](styles/glass/notes.md) | ![Glass](styles/glass/preview.png) | "Look closer", seeing something clearly, one detail that matters; AI and software topics |

When you add a style, add a row here with its preview.

## Setup (once)

- Google Chrome, and Python 3 with Pillow (`python3 -m pip install --user pillow`).
- Internet access while rendering, since fonts load from Google Fonts.
- Images with icons need the Solar icon set, fetched once: `mkdir -p ~/.image-pro-max/solar && cd ~/.image-pro-max/solar && npm pack @iconify-json/solar && tar -xzf iconify-json-solar-*.tgz`.

Each image gets its own working folder `images/<YYYY-MM-DD>-<name>/` in the user's working folder, never inside `S`.

## Make an image

Let `L = images/<date>-<name>`.

1. **Understand what it's for:** where it goes, which format (`FORMATS` in `S/scripts/common.py`), the one thing it must say, the text that must appear, which numbers have a source. Ask if something important is missing.
2. **Read:** the brand folder's `README.md` if there is one; the style's `notes.md` (the one the user named, or pick a fitting style and say in one sentence why); the last few lines of `images/log.md` for the same style, if it exists.
3. **Find a visual metaphor** for what the image must say, and write it as one sentence before building. The picture must point the same way as the words: if the line is "we don't promise more sales" and the picture is a clean arrow going up, someone scrolling past only sees the promise. For an important image, build a few quick directions and put them side by side with `compare.py` for the user to choose.
4. **Build:** only now open the style's example. If the metaphor fits the example, edit from it; if not, build new and borrow only the style's code. Write `$L/image.html`. The frame, the style's code and the logo come in through placeholders: `{{FRAME_CSS}}`, `<script src="{{STYLES}}/<style>/<style>.js"></script>`, `{{LOGO}}` (light backgrounds) or `{{LOGO_WHITE}}` (dark backgrounds), `{{SYMBOL}}`, `{{ICON:name}}`. Colors use the variables (`var(--primary)`, `var(--accent)`, `var(--dark)`, `var(--ink)`, `var(--light)`, and `var(--on-primary)` / `var(--on-accent)` for text on those fills); the main font is `var(--font-main)`. Then `python3 S/scripts/render.py $L/image.html --format <format>` → `$L/image.png` (add `--pdf` for print).
5. **Look at it:** `python3 S/scripts/check.py $L/image.png`. Fix every FAIL; look at each WARN. Open the PNG and look; if you can't view images, say so when you deliver. Then put it next to the style's example with `compare.py` and go through "Look before you deliver" in [`design.md`](design.md).
6. **Deliver:** send the PNG (and PDF) with the style, the metaphor, and anything that is illustrative or uncertain. Don't post it yourself. When the user decides to use it, add a line to `images/log.md` (create it if needed) with: date, image, channel, style, layout, background, metaphor (one sentence), so the next image doesn't repeat it.

## Backgrounds

- Code-drawn backgrounds any style can use, in [`frame/backgrounds.js`](frame/backgrounds.js): window light, light through blinds, leaf shadows, paper, linen, rough plaster. They take the brand's colors.
- When the user gives a photo, it can be the background: `<img class="bg-layer bg-photo" src="…">` crops it to the frame, `bg-soft` blurs it, a `bg-veil` layer keeps text readable.

## Changes after delivery

| Request | Change |
| --- | --- |
| Different words or numbers | `image.html`, render and check again |
| "Looks like the last one", "boring" | find another metaphor |
| "Ugly", "looks like a web page" | put it next to the style's example and name the weak spot before changing anything |
| Another format | copy `image.html` to `image-<format>.html`, rearrange for that format, `render.py --format <format>` |

## Adding a style

Collect real images of the style (other people's images are for learning and comparing only), work out why they are good, set them against the brand, write it up as a folder in `styles/`, build a few test images next to the references, and revise until the user approves. Put the new style's preview next to the existing previews: if it looks like one of them, it isn't distinct enough yet.

## Extending

- **Fonts tested with Vietnamese diacritics:** add to `FONTS_CHECKED` in `scripts/common.py`.
- **New format:** add to `FORMATS`, `MIN_TEXT` and `MAX_WORDS` in `scripts/common.py`.
- **New check:** add to `scripts/check.py`.

## When the scripts can't run

For example in a web chat, or on a machine without Chrome.

- Write the HTML as above and fill the placeholders yourself: `{{FRAME_CSS}}` with the contents of `frame/frame.css` in a style block; the tag `<script src="{{STYLES}}/<style>/<style>.js">` with that file's contents in a script tag (the file inserts the style's CSS itself), and `{{FRAME}}/backgrounds.js` the same way if a background is used; add `:root{}` with the colors from `brand.json` (fill missing roles as `derive_colors` in `scripts/common.py` does, or use `brand/default`), `--on-primary`, `--on-accent`, `--font-main`, `--width`, `--height`, `--margin` (6% of the short side).
- Logo: if you can read the logo file, embed the SVG as it is. On a dark background, embed it with the colors in `logo.white_version.to_white` changed to white and the strings in `remove` dropped. If you can't read it, say where the logo goes; don't redraw it. No logo in the brand: leave the logo out.
- Icons: leave them out, or write the Solar icon name where one belongs.
- If you have a way to show HTML (an artifact), show it; otherwise deliver the HTML file.
- Check it yourself against `design.md` (craft floor and the look-before-you-deliver list). Write right under the result: "not run through the scripts, needs checking".

## Learned from feedback (every style)

- The first sets (white paper, real UI, handwritten notes) looked a bit like web pages; every image was a two-line title plus a UI block; text was too small on a phone; some parts looked unfinished. That's what led to packaging many named styles, one style per image.
- Some classic styles looked dated; prefer modern, graphic, creative styles. Grain gradient and Neo-brutalism are allowed gradients and hard shadows because that is what they are.
