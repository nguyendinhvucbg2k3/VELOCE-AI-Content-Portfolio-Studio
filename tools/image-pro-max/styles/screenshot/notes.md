# Screenshot

The image looks like a phone screenshot someone shared: a post card, a few chat bubbles or a note, sitting on a wall in window light, on a flat color or on a dark screen. It reads as a person talking rather than as an ad. Good for an opinion in one or two sentences, a question and its answer, a short list written down, a line from a founder.

Learned from native-format ads in the Motion ad library (formats Social Media Mockup, Text Message, Notes App and Comment Response, 13 ads) and from a post card someone shared that had a serif quote with highlighter strokes on a sunlit wall.

## Why these images work

- **They look native.** People scroll past ads but stop for what looks like a friend's screenshot. The familiar pieces do the work: a round avatar, a bold name with a lighter line under it, bubbles with a tail corner, a note with a bold first line. Real proportions, but text far bigger than a real phone, so it reads in the feed.
- **One voice, plain words.** First person, short sentences, as if typed. A question then an answer is the most common shape; so is a hot take with no reply.
- **The background is a place.** Light from a window falling on a wall, blinds, a shelf, a sky, or simply the brand color. Window light was the most liked: warm, calm, a little personal. The card floats off it with a soft wide shadow.
- **Emphasis the way people mark screenshots:** a highlighter swiped over a phrase, two pastel colors for two ideas, an italic word. In the serif version this looks like a magazine quote set on a phone.
- **Little else.** No headline above the card, no badges, no list of benefits around it. The logo, when there is one, is small: as the avatar or a short line under the card.

## What stays the same and what can change

Same: one container that looks like a phone UI, one speaker, few words, a background that feels like a real place or a plain color.

Changes freely: the container (post card, chat bubbles, a note, a question box from a story), the type (the brand sans, or a serif for a quieter, editorial voice), the background (window light, blinds, flat brand color, dark), light or dark screen, the angle of the light, a slight tilt of the card.

We kept post cards, chats and notes in one style: they share the same parts (phone shapes, one voice, a wall behind), and a separate style for each would look almost the same next to each other.

## Keeping it honest

- The speaker is the brand itself or a real person saying their own words. Don't make up a customer, a review or a testimonial in a bubble. When a bubble holds a question nobody actually sent, label it as such ("You might be wondering").
- Likes, comments and shares only with real numbers from a real post; otherwise leave the icons without numbers or leave them out.
- Don't copy a real app's interface or logo (the X, Threads or Instagram marks, a verified badge, the iOS Notes header). The shapes are generic enough to read as "a phone" without naming one.

## With the sample brand (TensorLab)

- The wall is tinted with the lighter of the two brand colors (yellow for TensorLab, so a warm cream wall); the outgoing bubble is the primary blue; the two highlighter colors are pale yellow and pale blue.
- The avatar is the TensorLab symbol in a thin blue ring; the name line can say what TensorLab does.
- The words come from the brand's positioning and promises, the same lines used in posts.

## Building blocks

[`screenshot.js`](screenshot.js):

- The wall in window light comes from the shared backgrounds, [`frame/backgrounds.js`](../../frame/backgrounds.js): `<div class="bg-layer bg-sun"></div>` or `bg-blinds`, `bg-leaves`, `bg-plaster`. Set `--sc-wall` for another wall color.
- `.sc-card` the post card; `.sc-head`, `.sc-avatar` (holds `{{SYMBOL}}` and a letter that shows when there is no logo), `.sc-name` (with a lighter `span`), `.sc-meta`.
- `.sc-text` the words in the brand sans; add `.sc-serif` for a serif voice. `.sc-mark` and `.sc-mark.alt` highlighter strokes.
- `.sc-actions` a row of quiet icons.
- `.sc-chat`, `.sc-bubble.in`, `.sc-bubble.out`, `.sc-label` (a small line above the chat).
- `.sc-note`, `.sc-note-top`, `.sc-note-title`, `.sc-note-body`.
- `.sc-dark` on a card or the frame for a dark screen.

## Examples

- [`examples/post.html`](examples/post.html): TensorLab's own post as a card on a sunlit wall, "We don't ask you to switch software. We keep the tools you already use and fix the gaps between them." in a serif, with two highlighter strokes.

Other images made while building the style (description only):

- Four chat bubbles on a wall with blinds light: two questions labeled "You might be wondering", answered in brand lines.
- A note on a flat primary background, slightly tilted: "Three questions before any AI" and a numbered list.
- A dark post card on a sunlit wall, one sans line with a highlighter word.
- A story: a question box at the top, three bubbles answering below.

## Sources

- Motion ad library, formats Social Media Mockup, Text Message, Notes App, Comment Response (runneth.com/library/formats): real ads by Everlywell, SoFi, Magic Mind, Cozy Earth, Superside, AG1, Fyxer, Our Place, Calm, ClickUp, Vegamour, Olive & June, Arrae.
