#!/usr/bin/env python3
"""Merge multiple image-pro-max PNG slides into a single multi-page PDF for LinkedIn Swipe Carousels."""
import argparse
from pathlib import Path
from PIL import Image


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", required=True, help="Output PDF path")
    parser.add_argument("images", nargs="+", help="Ordered PNG slide paths")
    args = parser.parse_args()

    pages = []
    for img_path in args.images:
        im = Image.open(img_path).convert("RGB")
        pages.append(im)

    if not pages:
        raise SystemExit("No input images provided")

    out_path = Path(args.out).resolve()
    out_path.parent.mkdir(parents=True, exist_ok=True)
    pages[0].save(out_path, "PDF", resolution=150.0, save_all=True, append_images=pages[1:])
    print(f"Merged {len(pages)} slides -> {out_path}")


if __name__ == "__main__":
    main()
