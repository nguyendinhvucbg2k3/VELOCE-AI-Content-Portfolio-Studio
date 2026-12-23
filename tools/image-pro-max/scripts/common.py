"""Shared helpers for the image-pro-max skill: find the brand folder, read colors, font and logo files;
image formats; Chrome."""
import colorsys
import json
import os
import re
import sys
from pathlib import Path

NAME = "image-pro-max"
ENV = NAME.upper().replace("-", "_")          # IMAGE_PRO_MAX
HOME = Path.home() / f".{NAME}"               # ~/.image-pro-max

SKILL = Path(__file__).resolve().parent.parent
FRAME = SKILL / "frame"
STYLES = SKILL / "styles"
BRAND_DEFAULT = SKILL / "brand" / "default"

# Formats: (width, height, default export scale, use). Sizes are CSS px; the PNG is width × scale.
FORMATS = {
    "square":    (1080, 1080, 2, "Square post for Facebook, Instagram, LinkedIn"),
    "portrait":  (1080, 1350, 2, "4:5 portrait post, takes the most room in a phone feed"),
    "story":     (1080, 1920, 2, "Story, Reels, vertical video cover"),
    "landscape": (1200, 630, 2,  "Link preview, LinkedIn, blog post"),
    "cover":     (1600, 900, 2,  "Cover image, wide banner"),
    "slide":     (1920, 1080, 1, "16:9 slide"),
    "poster":    (1000, 1400, 3, "Poster, printed card"),
    "thumbnail": (1280, 720, 1.5, "YouTube or Facebook video thumbnail"),
}

# Smallest text size (CSS px) for any text in the image, so it reads at its real display size
# (social images show about 360–400px wide on a phone; a video thumbnail can be 160–320px).
# A craft floor, not taste. The word count is a suggestion.
MIN_TEXT = {"square": 28, "portrait": 28, "story": 30, "landscape": 26, "cover": 28, "slide": 28, "poster": 20, "thumbnail": 44}
MAX_WORDS = {"square": 25, "portrait": 30, "story": 30, "landscape": 20, "cover": 20, "slide": 40, "poster": 60, "thumbnail": 6}

# Fonts already rendered with stacked Vietnamese diacritics (Ỗ Ữ Ặ Ẳ) and seen complete and clear of the line
# above. A suggestion, not a rule: other fonts work once tested. Text in a logo is always the real logo file.
FONTS_CHECKED = {"Google Sans Flex", "Google Sans Code", "Noto Serif Display", "Fraunces"}

# Five color roles. The CSS variable names are the same for every brand.
ROLES = ("primary", "accent", "dark", "ink", "light")
WHITE = "#FFFFFF"
NEUTRAL_PRIMARY = "#2F3E46"


def fail(msg):
    print(f"ERROR: {msg}", file=sys.stderr)
    sys.exit(1)


def find_brand(given=None):
    """Folder holding brand.json. Order: --brand, $IMAGE_PRO_MAX_BRAND, ./brand in the working folder,
    ~/.image-pro-max/brand, then the neutral default that ships with the skill (no logo)."""
    if given:
        if not (Path(given) / "brand.json").exists():
            fail(f"No brand.json in {given}.")
        return Path(given).resolve()
    for d in [os.environ.get(f"{ENV}_BRAND"), Path.cwd() / "brand", HOME / "brand"]:
        if d and (Path(d) / "brand.json").exists():
            return Path(d).resolve()
    return BRAND_DEFAULT


# ---------- color ----------

def _rgb(hex_):
    return tuple(int(hex_[i:i + 2], 16) / 255 for i in (1, 3, 5))


def _hex(rgb):
    return "#" + "".join(f"{round(max(0, min(1, c)) * 255):02X}" for c in rgb)


def luminance(hex_):
    def lin(c):
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (lin(c) for c in _rgb(hex_))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast(a, b):
    la, lb = sorted((luminance(a), luminance(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


def _hls(hex_):
    return colorsys.rgb_to_hls(*_rgb(hex_))


def _from_hls(h, l, s):
    return _hex(colorsys.hls_to_rgb(h % 1, l, s))


def derive_colors(given):
    """Fill in the roles the brand did not give from the ones it did. Nothing given: the neutral default.
    Only a primary: the other roles are mixed from its hue."""
    c = dict(given)
    if "primary" not in c:
        c["primary"] = NEUTRAL_PRIMARY
    h, _, s = _hls(c["primary"])
    if "dark" not in c:
        c["dark"] = _from_hls(h, 0.12, min(s, 0.5))
    if "ink" not in c:
        c["ink"] = _from_hls(h, 0.08, min(s, 0.2))
    if "light" not in c:
        c["light"] = _from_hls(h, 0.955, min(s, 0.35))
    if "accent" not in c:
        # The opposite hue, at the other end of lightness from the primary, so the two never blur together.
        light_primary = contrast(c["primary"], WHITE) < 3
        for step in range(6):
            acc = (_from_hls(h + 0.5, 0.30 - 0.03 * step, 0.6) if light_primary
                   else _from_hls(h + 0.5, 0.62 + 0.04 * step, 0.9))
            if contrast(acc, c["primary"]) >= 1.8:
                break
        c["accent"] = acc
    return c


def text_on(bg, ink):
    """White or ink, whichever reads better on bg."""
    return WHITE if contrast(WHITE, bg) >= contrast(ink, bg) else ink


def read_brand(folder):
    folder = Path(folder)
    b = read_json(folder / "brand.json", {}) or {}
    given = {}
    for k, v in (b.get("colors") or {}).items():
        hex_ = v.get("hex") if isinstance(v, dict) else v
        if k not in ROLES:
            fail(f"brand.json: unknown color role \"{k}\". Use {', '.join(ROLES)}.")
        if not hex_ or not re.fullmatch(r"#[0-9A-Fa-f]{6}", hex_):
            fail(f"brand.json: color {k} must be written #RRGGBB.")
        given[k] = hex_.upper()
    colors = derive_colors(given)
    colors["on-primary"] = text_on(colors["primary"], colors["ink"])
    colors["on-accent"] = text_on(colors["accent"], colors["ink"])
    b["_colors"] = colors
    b["_folder"] = str(folder)
    return b


# ---------- logo ----------

LOGO = {"LOGO": "horizontal", "SYMBOL": "symbol"}


def has_logo(b):
    logo = b.get("logo") or {}
    return bool(logo.get("horizontal") or logo.get("symbol"))


def logo_file(b, key):
    """The brand's real logo file for LOGO or SYMBOL; if only one is given, it stands in for both.
    None when the brand has no logo. Stops when a logo is named but its file is missing: never redraw a logo."""
    logo = b.get("logo") or {}
    name = logo.get(LOGO[key]) or logo.get("symbol" if key == "LOGO" else "horizontal")
    if not name:
        return None
    p = Path(b["_folder"]) / name
    if not p.exists():
        fail(f"brand.json names the logo file {name}, but it is not in {b['_folder']}. "
             "Stop and say so; do not redraw the logo.")
    return p


def white_logo(path, b):
    """(bytes, suffix) of the white version for dark backgrounds. logo.white_file wins if given. Otherwise it is
    built from the SVG: colors in logo.white_version.to_white become white and strings in remove are dropped;
    with no rules, every fill and stroke becomes white. A PNG logo with no white file is used as it is."""
    logo = b.get("logo") or {}
    if logo.get("white_file"):
        p = Path(b["_folder"]) / logo["white_file"]
        if p.exists():
            return p.read_bytes(), p.suffix
    if path.suffix.lower() != ".svg":
        return path.read_bytes(), path.suffix
    t = path.read_text(encoding="utf-8")
    rules = logo.get("white_version")
    if rules:
        for role in rules.get("to_white", []):
            t = re.sub(re.escape(b["_colors"].get(role, role)), WHITE, t, flags=re.I)
        for s in rules.get("remove", []):
            t = t.replace(s, "")
    else:
        keep = ("none", "transparent", "currentColor")
        t = re.sub(r'((?:fill|stroke)\s*(?:=\s*"|:\s*))(#[0-9A-Fa-f]{3,8}|rgba?\([^)]*\)|[a-zA-Z]+)',
                   lambda m: m.group(0) if m.group(2) in keep else m.group(1) + WHITE, t)
    return t.encode("utf-8"), ".svg"


# ---------- Chrome, files, icons ----------

def find_chrome():
    if os.environ.get("CHROME"):
        return os.environ["CHROME"]
    for p in ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
              "/Applications/Chromium.app/Contents/MacOS/Chromium",
              "C:/Program Files/Google/Chrome/Application/chrome.exe",
              "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser"]:
        if Path(p).exists():
            return p
    return None


def read_json(p, default=None):
    p = Path(p)
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else default


# Solar icon set (480 Design, CC BY 4.0) as Iconify JSON. Fetch once:
#   mkdir -p ~/.image-pro-max/solar && cd ~/.image-pro-max/solar && npm pack @iconify-json/solar && tar -xzf iconify-json-solar-*.tgz
# or point $IMAGE_PRO_MAX_SOLAR at its icons.json.
def find_solar():
    for p in [os.environ.get(f"{ENV}_SOLAR"), HOME / "solar/package/icons.json", HOME / "solar/icons.json"]:
        if p and Path(p).exists():
            return Path(p)
    return None


def svg_icon(name):
    """Inline SVG at 1em, colored by the CSS color (currentColor)."""
    p = find_solar()
    if not p:
        fail(f"The Solar icon set is not on this machine. Fetch it once: mkdir -p ~/.{NAME}/solar && cd ~/.{NAME}/solar && "
             "npm pack @iconify-json/solar && tar -xzf iconify-json-solar-*.tgz")
    d = read_json(p)
    ic = d["icons"].get(name)
    if not ic:
        near = [k for k in d["icons"] if name.split("-")[0] in k][:8]
        fail(f"No Solar icon named {name}. Close matches: {', '.join(near)}")
    w, h = ic.get("width", d.get("width", 24)), ic.get("height", d.get("height", 24))
    return (f'<svg class="icon" xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 {w} {h}" '
            f'aria-hidden="true">{ic["body"]}</svg>')
