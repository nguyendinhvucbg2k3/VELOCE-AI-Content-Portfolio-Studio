#!/usr/bin/env python3
"""Put a few images side by side in one sheet, to compare directions or to see if a series looks too alike.

Example: compare.py idea-1.png idea-2.png idea-3.png --out compare.png
"""
import argparse

from PIL import Image


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("images", nargs="+")
    ap.add_argument("--out", required=True)
    ap.add_argument("--height", type=int, default=900, help="height of each image in the sheet")
    a = ap.parse_args()
    ims = []
    for p in a.images:
        im = Image.open(p).convert("RGB")
        ims.append(im.resize((round(im.width * a.height / im.height), a.height), Image.LANCZOS))
    gap = 40
    out = Image.new("RGB", (sum(i.width for i in ims) + gap * (len(ims) + 1), a.height + 2 * gap), (228, 228, 231))
    x = gap
    for im in ims:
        out.paste(im, (x, gap))
        x += im.width + gap
    out.save(a.out)
    print(f"Sheet → {a.out}")


if __name__ == "__main__":
    main()
