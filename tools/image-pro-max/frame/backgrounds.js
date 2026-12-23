/* Backgrounds drawn in code, for any style. Load with <script src="{{FRAME}}/backgrounds.js"></script> and put one
   or two layers first inside the frame: <div class="bg-layer bg-sun"></div>. Layers sit under everything else.
   Colors follow the brand: the wall is tinted with the lighter of --primary and --accent (set --wall to change it).
   Kinds: bg-sun (window light), bg-blinds (light through blinds), bg-leaves (leaf shadows), bg-paper, bg-linen,
   bg-plaster (rough wall). A user's photo: <img class="bg-layer bg-photo" src="their-photo.jpg">, add bg-soft to blur
   it, and a <div class="bg-layer bg-veil"></div> after it to darken (or bg-veil light to lighten) where text sits. */
(function () {
  const noise = (freq, oct, alpha) => "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='" + freq + "' numOctaves='" + oct + "' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .45 0 0 0 0 .4 0 0 0 0 .35 0 0 0 " + alpha + " 0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E\")";
  const s = document.createElement('style');
  s.textContent = `
:root { --bg-tint: var(--accent); }
.frame:has(> .bg-layer) { isolation: isolate; }
.bg-layer { position: absolute; inset: 0; z-index: -1; pointer-events: none; overflow: hidden;
  --u: calc(var(--width) / 1080);
  --bg-wall: var(--wall, color-mix(in oklab, var(--light) 60%, var(--bg-tint) 40%));
  --bg-lit: oklch(from var(--bg-wall) calc(l + .05) calc(c * 1.05 + .005) calc(h - 6));
  --bg-shade: oklch(from var(--bg-wall) calc(l - .1) calc(c * 1.2 + .015) calc(h - 12)); }

/* Light through a window: wall in shade, the window's light with its frame bars, blurred and slanted, some grain.
   Move it with --sun-x, --sun-y, --sun-angle. */
.bg-sun, .bg-blinds, .bg-leaves { background: radial-gradient(120% 90% at 20% 10%, color-mix(in oklab, var(--bg-shade) 55%, var(--bg-lit)), var(--bg-shade) 75%); }
.bg-sun::before, .bg-blinds::before { content: ''; position: absolute;
  left: var(--sun-x, -14%); top: var(--sun-y, -8%); width: 96%; height: 104%;
  transform: rotate(var(--sun-angle, -9deg)) skewX(-16deg);
  background:
    linear-gradient(90deg, transparent 48%, var(--bg-shade) 48%, var(--bg-shade) 52%, transparent 52%),
    linear-gradient(180deg, transparent 31%, var(--bg-shade) 31%, var(--bg-shade) 35%, transparent 35%, transparent 64%, var(--bg-shade) 64%, var(--bg-shade) 68%, transparent 68%),
    var(--bg-lit);
  filter: blur(calc(16 * var(--u))); }
.bg-blinds::before { width: 120%; height: 120%; left: -20%; top: -18%;
  background: repeating-linear-gradient(180deg, var(--bg-lit) 0 calc(46 * var(--u)), transparent calc(46 * var(--u)) calc(92 * var(--u)));
  filter: blur(calc(9 * var(--u))); opacity: .9; }
.bg-sun::after, .bg-blinds::after, .bg-leaves::after, .bg-paper::after, .bg-linen::after { content: ''; position: absolute; inset: 0;
  mix-blend-mode: multiply; opacity: .22; background-image: ${noise('.9', 2, '.55')}; }

/* Leaf shadows: a few branches drawn by backgrounds.js, soft, on a sunlit wall. */
.bg-leaves { background: radial-gradient(110% 90% at 30% 20%, var(--bg-lit), color-mix(in oklab, var(--bg-lit) 60%, var(--bg-shade)) 80%); }
.bg-leaves svg { position: absolute; inset: 0; width: 100%; height: 100%; filter: blur(calc(7 * var(--u))); opacity: .5; }

/* Paper: an even sheet with fine grain and a few long fibres. */
.bg-paper { background: color-mix(in oklab, var(--light) 85%, var(--bg-tint) 15%); }
.bg-paper::before { content: ''; position: absolute; inset: 0; mix-blend-mode: multiply; opacity: .5; background-image: ${noise('.012 .35', 3, '.25')}; }

/* Linen: a fine weave. */
.bg-linen { background: color-mix(in oklab, var(--light) 70%, var(--bg-tint) 30%); }
.bg-linen::before { content: ''; position: absolute; inset: 0; opacity: .55; background:
  repeating-linear-gradient(0deg, color-mix(in oklab, var(--dark) 7%, transparent) 0 1px, transparent 1px calc(4 * var(--u))),
  repeating-linear-gradient(90deg, color-mix(in oklab, white 30%, transparent) 0 1px, transparent 1px calc(3.5 * var(--u))),
  repeating-linear-gradient(90deg, color-mix(in oklab, var(--dark) 6%, transparent) 0 2px, transparent 2px calc(11 * var(--u))); }

/* Rough plaster wall, lit from the top left. */
.bg-plaster { background: var(--bg-wall); }
.bg-plaster svg { position: absolute; inset: 0; width: 100%; height: 100%; mix-blend-mode: multiply; }

/* A user's photo, cropped to fill; bg-soft blurs it so text reads; bg-veil darkens (or lightens) under the text. */
img.bg-photo { width: 100%; height: 100%; object-fit: cover; object-position: var(--photo-pos, 50% 50%); }
img.bg-photo.bg-soft { filter: blur(calc(14 * var(--u))); transform: scale(1.06); }
.bg-veil { background: linear-gradient(var(--veil-angle, 180deg), color-mix(in oklab, var(--dark) 10%, transparent), color-mix(in oklab, var(--dark) 72%, transparent)); }
.bg-veil.light { background: linear-gradient(var(--veil-angle, 180deg), color-mix(in oklab, var(--light) 15%, transparent), color-mix(in oklab, var(--light) 85%, transparent)); }
`;
  const l = [...document.querySelectorAll('link[rel=stylesheet]')].pop();
  if (l) l.after(s); else document.head.prepend(s);

  const lum = c => { let h = c.trim().replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&');
    const v = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255 || 0).map(x => x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4);
    return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const ready = () => {
    const cs = getComputedStyle(document.documentElement);
    if (lum(cs.getPropertyValue('--primary')) > lum(cs.getPropertyValue('--accent'))) document.documentElement.style.setProperty('--bg-tint', 'var(--primary)');
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const NS = 'http://www.w3.org/2000/svg';
    for (const el of document.querySelectorAll('.bg-leaves')) {
      const W = el.clientWidth, H = el.clientHeight, svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('preserveAspectRatio', 'none');
      let out = '';
      const shade = 'color-mix(in oklab, var(--dark) 55%, var(--bg-tint))';
      for (let b = 0; b < 4; b++) {                       /* branches coming in from the top and the right */
        let x = W * (.15 + .7 * rnd()), y = -20, a = Math.PI * (.35 + .3 * rnd());
        if (b % 2) { x = W + 20; y = H * (.1 + .5 * rnd()); a = Math.PI * (.8 + .25 * rnd()); }
        const steps = 9 + Math.floor(rnd() * 5);
        for (let i = 0; i < steps; i++) {
          const nx = x + Math.cos(a) * W * .07, ny = y + Math.sin(a) * W * .07;
          out += `<line x1="${x}" y1="${y}" x2="${nx}" y2="${ny}" stroke="${shade}" stroke-width="${W * .006}" stroke-linecap="round"/>`;
          for (const side of [-1, 1]) {
            const la = a + side * (.9 + .4 * rnd()), len = W * (.06 + .05 * rnd()), wd = len * .38;
            const cx = x + Math.cos(la) * len * .55, cy = y + Math.sin(la) * len * .55;
            out += `<ellipse cx="${cx}" cy="${cy}" rx="${len / 2}" ry="${wd / 2}" transform="rotate(${la * 180 / Math.PI} ${cx} ${cy})" fill="${shade}"/>`;
          }
          x = nx; y = ny; a += (rnd() - .5) * .5;
        }
      }
      svg.innerHTML = out; el.appendChild(svg);
    }
    for (const el of document.querySelectorAll('.bg-plaster')) {
      const svg = document.createElementNS(NS, 'svg');
      svg.innerHTML = `<filter id="bg-pl"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="5" seed="3" result="t"/>`
        + `<feDiffuseLighting in="t" surfaceScale="3.2" lighting-color="white" result="d"><feDistantLight azimuth="225" elevation="48"/></feDiffuseLighting>`
        + `<feComponentTransfer in="d"><feFuncR type="linear" slope=".55" intercept=".5"/><feFuncG type="linear" slope=".55" intercept=".5"/><feFuncB type="linear" slope=".55" intercept=".5"/></feComponentTransfer></filter>`
        + `<rect width="100%" height="100%" filter="url(#bg-pl)"/>`;
      el.appendChild(svg);
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
