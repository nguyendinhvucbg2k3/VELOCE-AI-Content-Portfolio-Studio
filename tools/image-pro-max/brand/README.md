# Brand

A brand folder holds what is yours: colors, font, logo, and how the logo may be used. Every style takes its colors from it through CSS variables, so changing the brand changes every style.

You don't need one to start. With no brand folder, images use the neutral palette in `default/` and carry no logo.

## Where it goes

`render.py` takes the first of these that has a `brand.json`:

1. `--brand <folder>`
2. the folder in `$IMAGE_PRO_MAX_BRAND`
3. `./brand` in the folder you work in
4. `~/.image-pro-max/brand` (good for one brand on your machine)
5. `default/` here: neutral colors, no logo

`tensorlab/` is a full sample with a logo. It is only used when you point at it.

## The smallest brand

One color is enough:

```json
{ "colors": { "primary": "#E4572E" } }
```

The other colors are mixed from it, and text on it turns white or ink, whichever reads better.

## All of brand.json

```json
{
  "name": "Acme",
  "colors": {
    "primary": "#036AE5",
    "accent":  "#FFC53D",
    "dark":    "#0A1A3A",
    "ink":     "#121317",
    "light":   "#F4F1EA"
  },
  "font": { "main": "Google Sans Flex", "css": "" },
  "logo": {
    "horizontal": "logo.svg",
    "symbol": "symbol.svg",
    "white_file": "",
    "white_version": { "to_white": ["primary", "ink"], "remove": [] },
    "white_only_on": ["primary"],
    "not_directly_on": ["dark", "ink"]
  },
  "avoid_words": []
}
```

Every key is optional.

### Five color roles

The variable names are the same for every brand; only the values change. Styles use colors by role, not by name.

| Key | CSS variable | Role |
| --- | --- | --- |
| `primary` | `--primary` | Main color, can cover large areas |
| `accent` | `--accent` | Accent, used sparingly |
| `dark` | `--dark` | Dark background |
| `ink` | `--ink` | Text |
| `light` | `--light` | Light background |

Two more are worked out for you: `--on-primary` and `--on-accent`, the text color (white or ink) that reads on those fills. White is always allowed. Other shades are mixed from these (`color-mix`), not added as new codes; `check.py` flags stray colors.

### Font

`font.main` is the main typeface (`--font-main`). For a font that isn't on Google Fonts, put the path or URL of its CSS in `font.css`. Some styles bring their own type as part of the style (the serif of Editorial, the typewriter face of Blueprint), and Kinetic type needs a variable font with a width axis, such as Google Sans Flex.

If your images are in Vietnamese, render "ỖỮẶẲ ỗữặẳ" large in a new font before using it, check the marks are complete and clear of the line above, then add the name to `FONTS_CHECKED` in `scripts/common.py`.

### Logo

- `horizontal` and `symbol`: your logo files (SVG best, PNG works), next to `brand.json`, color version, transparent background, trimmed to the edges. One is enough; it stands in for the other.
- No logo is fine: leave `logo` out and the logo spots in the styles drop out.
- If a file is named but missing, rendering stops. The logo is never redrawn.
- For dark backgrounds a white version is made from the SVG: by default every fill and stroke becomes white. `white_version` changes that (which colors turn white, which strings are removed), or give a ready-made file in `white_file`.
- `white_only_on`: backgrounds where only the white version may be used.
- `not_directly_on`: backgrounds where the logo goes inside a white box or label, not straight on the color.
- Don't rotate, stretch, recolor, fade, or set the logo over a shape.

### Words

`avoid_words`: words `check.py` points out when they appear in an image. Leave it empty if you don't need it.

### Your rules

Anything else about your brand (where the logo goes, tone, what never to show) can go in a `README.md` next to `brand.json`. The skill reads it before building.

## Sample brand (TensorLab)

`tensorlab/` is TensorLab's brand, used for the examples and previews. Its logo is recommended on white or a transparent background; on the blue it uses the white version; on navy or ink it sits inside a white box. The TensorLab name and logo are not covered by the MIT license: use them only to try the skill, then switch to your own brand.
