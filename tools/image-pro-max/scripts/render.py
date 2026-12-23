#!/usr/bin/env python3
"""Render an HTML file to PNG (and PDF if asked) with the brand, using headless Chrome.

Before rendering: read brand.json and put its colors and font in CSS variables; replace {{FRAME_CSS}},
{{STYLES}}, {{LOGO}}, {{SYMBOL}} (and their _WHITE versions) and {{ICON:name}} with the real files.
A brand with no logo is fine: logo spots are removed together with the box that only held them.

Example: render.py images/2026-12-21-invoices/image.html --format portrait
         render.py image.html --format poster --pdf
"""
import argparse
import base64
import html as H
import json
import os
import re
import shlex
import subprocess
from pathlib import Path

import common as C

NO_LOGO = "data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'/%3E#no-logo"
# Without a logo: drop each logo image, and the box around it when that box held nothing else.
# Registered in <head>, so it runs before the styles' own DOMContentLoaded code.
NO_LOGO_JS = """<style>img[src$="#no-logo"]{display:none!important}</style><script>
document.addEventListener('DOMContentLoaded',()=>{for(const im of document.querySelectorAll('img[src$="#no-logo"]')){let n=im;
while(n.parentElement&&n.parentElement!==document.body&&!n.parentElement.matches('.frame,[data-style]')&&n.parentElement.children.length===1&&!n.parentElement.textContent.trim())n=n.parentElement;
n.remove();}});</script>"""


def data_uri(data, suffix):
    mime = "image/svg+xml" if suffix.lower() == ".svg" else "image/png" if suffix.lower() == ".png" else "image/jpeg"
    return f"data:{mime};base64," + base64.b64encode(data).decode()


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("html")
    ap.add_argument("--format", required=True, choices=C.FORMATS)
    ap.add_argument("--scale", type=float, help="multiply the size when exporting the PNG (default depends on the format)")
    ap.add_argument("--out", help="PNG to write (default: next to the HTML, same name)")
    ap.add_argument("--pdf", action="store_true", help="also export a PDF of the same size (for print)")
    ap.add_argument("--brand", help=f"folder holding brand.json (default: see find_brand in common.py)")
    a = ap.parse_args()

    src = Path(a.html).resolve()
    width, height, default_scale, _ = C.FORMATS[a.format]
    scale = a.scale or default_scale
    b = C.read_brand(C.find_brand(a.brand))
    colors = b["_colors"]
    margin = round(min(width, height) * 0.06)

    page = src.read_text(encoding="utf-8")
    page = page.replace("{{FRAME_CSS}}", (C.FRAME / "frame.css").as_uri())
    page = page.replace("{{FRAME_JS}}", (C.FRAME / "frame.js").as_uri())
    page = page.replace("{{FRAME}}", C.FRAME.as_uri())
    page = page.replace("{{STYLES}}", C.STYLES.as_uri())  # e.g. {{STYLES}}/swiss/swiss.js
    logo_spots = re.findall(r"\{\{(LOGO|SYMBOL)(_WHITE)?\}\}", page)
    if logo_spots and not C.has_logo(b):
        page = re.sub(r"\{\{(LOGO|SYMBOL)(_WHITE)?\}\}", NO_LOGO, page)
        page = page.replace("</head>", NO_LOGO_JS + "\n</head>", 1)
    for key, white in set(logo_spots):
        f = C.logo_file(b, key)
        if not f:
            continue
        if white:
            uri = data_uri(*C.white_logo(f, b)) + "#logo-white"
        else:
            uri = f.resolve().as_uri() + "#logo"
        page = page.replace("{{" + key + white + "}}", uri)
    page = re.sub(r"\{\{ICON:([a-z0-9-]+)\}\}", lambda m: C.svg_icon(m.group(1)), page)
    left = re.findall(r"\{\{[A-Z_]+\}\}", page)
    if left:
        C.fail("Placeholders left in the HTML: " + ", ".join(sorted(set(left))))

    font = b.get("font") or {}
    tokens = (":root{" + "".join(f"--{k}:{v};" for k, v in colors.items())
              + (f"--font-main:'{font['main']}';" if font.get("main") else "")
              + f"--width:{width}px;--height:{height}px;--margin:{margin}px;}}"
              + f"@page{{size:{width}px {height}px;margin:0}}")
    # Put the tokens after every <link>/<style> of the page so they win.
    extra = f'<link rel="stylesheet" href="{font["css"]}">\n' if font.get("css") else ""
    page = page.replace("</head>", f"{extra}<style id=\"brand-tokens\">{tokens}</style>\n</head>", 1)
    tmp = src.with_name("_render-" + src.name)
    tmp.write_text(page, encoding="utf-8")

    png = Path(a.out).resolve() if a.out else src.with_suffix(".png")
    outs = [(png, None)]
    if a.pdf:
        outs.append((png.with_suffix(".pdf"), "pdf"))
    try:
        for out, kind in outs:
            if out.exists():
                out.unlink()
            shoot(tmp, out, width, height, scale, kind)
            if not out.exists():
                C.fail(f"Chrome did not produce {out.name}")
        measured = measure(page, tmp, width, height)
    finally:
        tmp.unlink()
    (png.with_suffix(".render.json")).write_text(json.dumps({
        "html": str(src), "format": a.format, "width": width, "height": height, "scale": scale, "margin": margin,
        "colors": colors, "brand": b["_folder"], "has_logo": C.has_logo(b), "measured": measured},
        ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Image → {png} ({int(width * scale)}×{int(height * scale)})" + (f", PDF → {png.with_suffix('.pdf')}" if a.pdf else ""))
    print("Next: check.py", png)


MEASURE_JS = """<script>document.fonts.ready.then(()=>{const W=__W__,H=__H__;let min=1e9,minText='',over=[],words=[],tight=[],heavy=[];
for(const el of document.body.querySelectorAll('*')){const t=[...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();
if(!t||el.closest('[data-copy]'))continue;const cs=getComputedStyle(el);if(cs.visibility==='hidden'||cs.display==='none'||+cs.opacity===0)continue;
const f=parseFloat(cs.fontSize);if(f<min){min=f;minText=t.slice(0,40);}
const r=el.getBoundingClientRect();if(!el.closest('.bleed')&&(r.left<-1||r.top<-1||r.right>W+1||r.bottom>H+1))over.push(t.slice(0,40));
words.push(t);
if(f>=80&&+cs.fontWeight>=700)heavy.push(t.slice(0,30)+' ('+Math.round(f)+'px, '+cs.fontWeight+')');
if(/[ẤẦẨẪẬẮẰẲẴẶẾỀỂỄỆỐỒỔỖỘỚỜỞỠỢỨỪỬỮỰÃẼĨÕŨỸ]/.test(t.toUpperCase()===t?t:'')||(/[ẤẦẨẪẬẮẰẲẴẶẾỀỂỄỆỐỒỔỖỘỚỜỞỠỢỨỪỬỮỰ]/.test(t.toUpperCase())&&cs.textTransform==='uppercase')){const lh=parseFloat(cs.lineHeight)/f;if(lh&&lh<1.03&&r.height>f*1.6)tight.push(t.slice(0,30)+' ('+lh.toFixed(2)+')');}}
let icon=0;for(const ic of document.querySelectorAll('svg.icon'))icon=Math.max(icon,ic.getBoundingClientRect().height);
const logos=[];for(const im of document.querySelectorAll('img[src*="#logo"]')){const r=im.getBoundingClientRect();if(r.width>2&&r.height>2&&getComputedStyle(im).visibility!=='hidden')logos.push({white:/#logo-white$/.test(im.getAttribute('src')),x:r.left,y:r.top,w:r.width,h:r.height});}
const res={logos:logos,largest_icon:Math.round(icon),smallest_text_px:min,smallest_text:minText,words:words.join(' ').split(/\\s+/).filter(Boolean).length,overflow:over.slice(0,5),tight_diacritics:tight.slice(0,5),heavy_large:heavy.slice(0,5)};
const sw=document.querySelector('[data-style]');if(sw){const cs=getComputedStyle(sw),r0=sw.getBoundingClientRect(),pl=parseFloat(cs.paddingLeft),g=parseFloat(cs.columnGap)||0;
const tr=cs.gridTemplateColumns.split(' ').map(parseFloat);let x=r0.left+pl,starts=[],ends=[];for(const w of tr){starts.push(x);ends.push(x+w);x+=w+g;}
const sizes=new Set(),weights=new Set(),centered=[],offgrid=[];
for(const el of sw.querySelectorAll('*')){if(el.closest("svg")||el.closest('[data-copy]'))continue;const t=[...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();if(!t)continue;let o=el;while(o.parentElement&&o.parentElement!==sw)o=o.parentElement;
const c=getComputedStyle(el);sizes.add(Math.round(parseFloat(c.fontSize)));weights.add(c.fontWeight);if(el.closest('.bleed,.rotated'))continue;
if(c.textAlign==='center'||c.textAlign==='justify')centered.push(t.slice(0,30));
if(c.display!=='inline'){const r=o.getBoundingClientRect();if(!starts.some(v=>Math.abs(v-r.left)<=2)&&!ends.some(v=>Math.abs(v-r.right)<=2))offgrid.push(t.slice(0,30)+' (x='+Math.round(r.left)+')');}}
if(sw.dataset.check)res.drawing=JSON.parse(sw.dataset.check);
res.style={name:sw.dataset.style,lead:sw.dataset.lead||'text',sizes:[...sizes].sort((a,b)=>a-b),weights:[...weights],centered:centered.slice(0,5),off_grid:offgrid.slice(0,5),columns:tr.length};}
document.documentElement.setAttribute('data-measured',JSON.stringify(res));});</script>"""


def measure(page, tmp, width, height):
    """Second pass: open the page in Chrome and measure the smallest text, the word count, text outside the frame."""
    import tempfile
    probe = tmp.with_name("_measure-" + tmp.name)
    # Measure against the image size, not innerWidth/innerHeight: new Chrome in --headless=new has a viewport
    # shorter than --window-size, which would flag text near the bottom as overflowing.
    js = MEASURE_JS.replace("__W__", str(width)).replace("__H__", str(height))
    probe.write_text(page.replace("</body>", js + "</body>", 1), encoding="utf-8")
    out = Path(tempfile.mkdtemp()) / "dom.html"
    try:
        shoot(probe, out, width, height, 1, "dom")
        m = re.search(r"data-measured=\"([^\"]*)\"", out.read_text(encoding="utf-8")) if out.exists() else None
        return json.loads(H.unescape(m.group(1))) if m else None
    finally:
        probe.unlink()


def shoot(page, out, width, height, scale, kind):
    # CHROME_SHOT: a command to use instead of the Chrome CLI, e.g. "node shot.mjs {url} {out} {w} {h} {s}"
    template = os.environ.get("CHROME_SHOT")
    if template:
        cmd = template.format(url=page.as_uri(), out=out, w=width, h=height, s=scale)
        subprocess.run(shlex.split(cmd), capture_output=True, timeout=180)
        return
    chrome = C.find_chrome()
    if not chrome:
        C.fail("Google Chrome not found. Install Chrome or set CHROME to its executable.")
    flags = ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
             f"--window-size={width},{height}", "--virtual-time-budget=8000", "--run-all-compositor-stages-before-draw"]
    flags += shlex.split(os.environ.get("CHROME_FLAGS", ""))   # extra flags, e.g. --no-sandbox when running as root
    if kind == "dom":
        r = subprocess.run([chrome, *flags, "--dump-dom", page.as_uri()], capture_output=True, text=True, timeout=180)
        out.write_text(r.stdout, encoding="utf-8")
        return
    if kind == "pdf":
        flags += ["--no-pdf-header-footer", f"--print-to-pdf={out}"]
    else:
        flags += [f"--force-device-scale-factor={scale}", f"--screenshot={out}"]
    subprocess.run([chrome, *flags, page.as_uri()], capture_output=True, timeout=180)


if __name__ == "__main__":
    main()
