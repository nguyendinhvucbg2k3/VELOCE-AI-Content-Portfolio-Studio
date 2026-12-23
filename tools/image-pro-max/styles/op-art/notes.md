# Op-art

Images built on optical illusion: high-contrast stripes and rings whose width and position vary along a function, so the flat surface seems to bulge, sink, vibrate or get pulled in. It has come back in posters and brand identities over the last few years, especially in images made with code. Suits one short idea with a clear picture: one spot that is out of the ordinary, everything converging on one point, zooming in on one small place.

## Why op-art grabs the eye

- **Even repetition, then distortion.** A perfectly even field of stripes gets the eye used to the rhythm; let one zone of stripes thicken, spread or shift out of step and the eye sees a bulge, a dip or a vibration. The metaphor lives in the distorted zone.
- **High contrast, two colors.** Bridget Riley and Victor Vasarely used black and white or two flat colors; the contrast is what creates the sense of movement.
- **A smooth function.** Distortion that follows a continuous function (a bump, a sine, a sphere) reads as form; random distortion reads as noise.
- **Text stays outside.** Text sits on a plain area, not over the stripes, because the stripes make text vibrate until it can't be read.

## With the sample brand (TensorLab)

- Primary (blue) stripes on white, or white on primary; the accent (yellow) for one highlight dot. No black and white, to keep the image from feeling heavy.
- Logo and text sit on a plain area (a band of solid background), not on the stripes.
- Real lines from the brand's own content.

## Kit

CSS in [`op-art.js`](op-art.js): `.op-canvas`, `.op-title`, `.op-small`, `.op-logo`; change the background with `--bg-op`. Text sizes: `--size-m`, `--size-s` on the frame.

[`op-art.js`](op-art.js): `OpArt.stripes(svg, {dir, period, fill, shift})` parallel stripes whose width `fill(u,v)` and offset `shift(u,v)` depend on position; `OpArt.rings(svg, {cx, cy, period, fill, shift})` concentric rings; `OpArt.bump(t)` a soft bump for making a bulge.

## Mistakes we've made

- A logo placed over the striped rings disappears; text and logo need a plain band of background.
- Weak distortion (small shifts) only gives oddly bent stripes, not a bulge; a magnifying-glass effect needs strong enough shifts and stripes that thicken at the center.

## Examples

- [`examples/gap.html`](examples/gap.html): seamless blue-and-white horizontal stripes on both sides, a middle band where the stripes shift and vibrate, "The break is in between."

Other images made (description only):

- Blue background, white rings tightening toward a yellow center, "All your customer data in one place."
- Landscape, vertical blue stripes with one zone bulging as if under a magnifying glass, "Start small, win first."

## Sources

- Domus, "What is optical art" (Apr 2025): op-art uses geometry and color relationships to create the illusion of movement; the viewer is an active participant, "nothing stands still"; Bridget Riley's patterns look simple yet the eye can't hold them still; Vasarely, Le Parc; MoMA's "The Responsive Eye" turns 60, and Le Parc has a show at Tate Modern 2026–2027.
- Creative Boom, on Counter-Print's book "Optic": optical effects in today's brand identities (repeated structures, interrupted systems, relief, stripes like Martini's blue and white); dropping colors to push light-dark contrast; suits brands that want to step off the beaten path.
