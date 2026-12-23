#!/usr/bin/env python3
"""Check a rendered image: logo, brand colors, readable text that stays inside the frame.
What a machine cannot judge is in "Look before you deliver" in design.md and in the style's notes.

Example: check.py images/2026-12-21-invoices/image.png
Prints FAIL (must fix), WARN (look again), PASS. Exits 1 if anything fails.
"""
import re
import sys
from pathlib import Path

from PIL import Image

import common as C

BANNED = [
    (r"<img[^>]*(stock|unsplash|pexels|pixabay|shutterstock)", "stock photo"),
]
ALWAYS_OK = {"#FFFFFF", "#FFF"}


def hexes(text):
    return {h.upper() for h in re.findall(r"#[0-9A-Fa-f]{6}\b|#[0-9A-Fa-f]{3}\b", text)}


def main():
    if len(sys.argv) != 2:
        print(__doc__)
        sys.exit(2)
    png = Path(sys.argv[1]).resolve()
    meta = C.read_json(png.with_suffix(".render.json"))
    if not meta:
        C.fail("No .render.json next to the image: render it with render.py first.")
    src = Path(meta["html"]).read_text(encoding="utf-8")
    colors = meta["colors"]
    b = C.read_brand(Path(meta["brand"]))
    logo_rules = b.get("logo") or {}
    fails, warns = [], []

    # 1. Things the code must not do
    clean = re.sub(r"<!--.*?-->", "", src, flags=re.S)
    m_st = re.search(r'data-style="([a-z0-9-]+)"', clean)
    style = m_st.group(1) if m_st else None
    for pattern, what in BANNED:
        if re.search(pattern, clean, re.I):
            fails.append(f"Uses a {what}: this skill does not use stock photos.")
    if re.search(r"class=\"[^\"]*logo[^\"]*\"[^>]*style=\"[^\"]*(transform|rotate|filter|opacity)", clean):
        fails.append("The logo is rotated, flipped, recolored or faded.")
    if meta.get("has_logo") and "{{LOGO" not in src and "{{SYMBOL" not in src:
        warns.append("No logo in the image. Images posted publicly usually carry the logo or symbol (unless on purpose).")

    text = re.sub(r"<[^>]+>", " ", re.sub(r"<(style|script)[^>]*>.*?</\1>", " ", clean, flags=re.S | re.I)).lower()
    for w in b.get("avoid_words", []):
        if w.lower() in text:
            warns.append(f"\"{w}\" is on the brand's list of words to avoid (avoid_words).")

    # 2. Colors outside the palette
    allowed = {v.upper() for v in colors.values()} | ALWAYS_OK
    stray = sorted(hexes(clean) - allowed)
    if stray:
        fails.append("Colors outside the brand palette: " + ", ".join(stray)
                     + ". Use the variables --primary, --accent, --dark, --ink, --light, --on-primary, --on-accent, or mix them.")
    for role in logo_rules.get("white_only_on", []):
        if re.search(r"--bg(-[a-z0-9]+)?\s*:\s*var\(--" + role + r"\)", clean) and re.search(r"\{\{(LOGO|SYMBOL)\}\}", clean):
            fails.append(f"Color logo on a {role} background: the brand allows only the white version there; use {{{{LOGO_WHITE}}}} or {{{{SYMBOL_WHITE}}}}.")
    for role in logo_rules.get("not_directly_on", []):
        if re.search(r"--bg(-sw)?\s*:\s*var\(--" + role + r"\)", clean):
            fails.append(f"{role} background: the brand does not place the logo straight on it; put the logo in a white box or label.")

    # 3. Type
    for f in set(re.findall(r"font-family\s*:\s*([^;\"}]+)", clean)):
        name = f.split(",")[0].strip().strip("'\"")
        if name not in C.FONTS_CHECKED and name not in ("inherit", "sans-serif", "serif", "cursive", "monospace") and not name.startswith("var("):
            warns.append(f"Font {name} has not been tested with Vietnamese diacritics. If the text is Vietnamese, render "
                         "\"ỖỮẶẲ ỗữặẳ\" large, check the marks are complete and clear, then add it to FONTS_CHECKED.")

    # 4. Measured in the browser by render.py: text size, word count, overflow
    m = meta.get("measured")
    fmt = meta["format"]
    if not m:
        warns.append("Could not measure text in the browser: check the text size by eye, see design.md.")
    else:
        floor = C.MIN_TEXT[fmt]
        if m["smallest_text_px"] < floor:
            fails.append(f"Smallest text is {m['smallest_text_px']:.0f}px (\"{m['smallest_text']}\"); the {fmt} format needs {floor}px or more to read on a phone.")
        if m["words"] > C.MAX_WORDS[fmt]:
            warns.append(f"{m['words']} words: a {fmt} image reads best under {C.MAX_WORDS[fmt]}; keep the rest for the post text.")
        if m.get("tight_diacritics"):
            fails.append("Capitals with stacked diacritics on lines set too tight (the marks can touch the line above): "
                         + "; ".join(m["tight_diacritics"]) + ". Raise line-height to 1.05 or more.")
        d = m.get("drawing")
        if d:
            for x in d.get("errors", []):
                fails.append("Drawing: " + x + ".")
            if d.get("coverage", 1) < 0.3 or d.get("labels", 9) < 3:
                warns.append(f"The drawing covers {d.get('coverage', 0):.0%} of the frame with {d.get('labels', 0)} labels: it may look empty. "
                             "Look at the size of the object and the thin-line layer (dimensions, callouts, center lines).")
        if m.get("largest_icon", 0) > 1.6 * m["smallest_text_px"]:
            fails.append(f"An icon is {m['largest_icon']}px tall, more than 1.6× the smallest text: icons stay small next to a label or list item, never the main picture.")
        if m.get("heavy_large"):
            warns.append("Large text at weight 700 or more tends to look heavy and smudgy: " + "; ".join(m["heavy_large"])
                         + ". The bigger the text, the lighter it can be (about 400–600).")
        if m["overflow"]:
            fails.append("Text runs outside the frame: " + "; ".join(m["overflow"]) + ". If it bleeds on purpose, wrap it in class bleed.")

    # 5. The file itself
    im = Image.open(png).convert("RGB")
    want = (round(meta["width"] * meta["scale"]), round(meta["height"] * meta["scale"]))
    if im.size != want:
        fails.append(f"Size is {im.size[0]}×{im.size[1]}, should be {want[0]}×{want[1]}.")
    # The logo must show against what is right around it (the source alone can't tell what ends up behind it)
    k = im.size[0] / meta["width"]
    lin = lambda v: v / 12.92 if v <= .03928 else ((v + .055) / 1.055) ** 2.4
    for lg in (m or {}).get("logos", []):
        pad = 8
        x0, y0 = max(0, lg["x"] - pad), max(0, lg["y"] - pad)
        x1, y1 = min(meta["width"], lg["x"] + lg["w"] + pad), min(meta["height"], lg["y"] + lg["h"] + pad)
        ring = []
        for (a, b2, c, d) in [(x0, y0, x1, lg["y"]), (x0, lg["y"] + lg["h"], x1, y1), (x0, y0, lg["x"], y1), (lg["x"] + lg["w"], y0, x1, y1)]:
            if c - a >= 1 and d - b2 >= 1:
                tile = im.crop((round(a * k), round(b2 * k), round(c * k), round(d * k))).resize((8, 8))
                ring += [tile.getpixel((i, j)) for i in range(8) for j in range(8)]
        if not ring:
            continue
        lums = sorted(.2126 * lin(r / 255) + .7152 * lin(g / 255) + .0722 * lin(b / 255) for r, g, b in ring)
        bg = lums[len(lums) // 2]
        if lg["white"] and 1.05 / (bg + .05) < 1.5:
            fails.append("The white logo sits on a light area and hardly shows: use {{LOGO}} or {{SYMBOL}} there, or move it onto a dark or primary area.")
        if not lg["white"] and bg < .03:
            warns.append("The color logo sits on a very dark area: check that it shows, or use the white version.")

    lines = [f"# Check {png.name}", "", f"Style {style} · {fmt} · {im.size[0]}×{im.size[1]}", ""]
    lines += [f"- FAIL: {x}" for x in fails] + [f"- WARN: {x}" for x in warns]
    if not fails and not warns:
        lines.append("- PASS on everything a machine can check.")
    lines += ["", "Still look at it yourself, as in \"Look before you deliver\" in design.md, next to the style's preview and example."]
    report = "\n".join(lines)
    png.with_suffix(".check.md").write_text(report + "\n", encoding="utf-8")
    print(report)
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
