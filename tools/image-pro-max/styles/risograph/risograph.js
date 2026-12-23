/* Style risograph: CSS and drawing code in one file. Load with <script src="{{STYLES}}/risograph/risograph.js"></script>. */
(function () {
  const s = document.createElement('style');
  s.textContent = `
/* Risograph style (knowledge: styles/risograph/notes.md). Light paper, two inks (primary and accent) printed over
   each other, grainy, slightly off-register.
   Use: <main class="frame" data-style="risograph" style="--size-m:…px; --size-s:…px"> and load risograph.js at the end of body. */
[data-style="risograph"] {
  --m: calc(min(var(--width), var(--height)) / 12);
  background: var(--light);
  color: var(--ri-text-ink, var(--primary));
  padding: var(--m);
  font-family: var(--font-main), sans-serif;
}
/* Each ink layer is an SVG covering the whole frame; risograph.js colors it with its ink, adds grain, shifts it, overprints it */
.ri-layer { position: absolute; left: 0; top: 0; mix-blend-mode: multiply; }
/* Primary ink printed over the accent: take the darker of each channel instead of multiplying, for a brighter, cleaner overprint */
.ri-layer[data-ink="primary"] { mix-blend-mode: darken; }
.ri-paper { position: absolute; left: 0; top: 0; pointer-events: none; }
/* Text printed in the primary ink, grainy like every other layer (risograph.js switches to the accent or ink
   when the primary is too light to read on the paper) */
.ri-text { color: var(--ri-text-ink, var(--primary)); filter: url(#ri-grain-text); }
.ri-title { font-size: var(--size-m); font-weight: 500; line-height: 1.08; letter-spacing: -0.015em; }
.ri-small { font-size: var(--size-s); font-weight: 400; line-height: 1.3; }
`;
  const l = [...document.querySelectorAll('link[rel=stylesheet]')].pop();
  if (l) l.after(s); else document.head.prepend(s);
})();

/* Printer for the Risograph style. Fakes a two-ink print on paper: one layer per ink, overprinted layers mix
   (primary over accent gives a deep third color), ink lies unevenly so it is grainy, layers sit a few px apart.

   INK LAYER: <svg class="ri-layer" data-ink="primary|accent" [data-offset="x,y"]> holding unfilled shapes.
     risograph.js fills every shape with the ink, adds grain, shifts the layer by data-offset (default: primary 0,0;
     accent 3,-2 at the 1080 size).
     On a shape: data-halftone="30" prints a 30% halftone (dot screen) instead of solid; data-angle="45" changes the screen angle.
     Outline-only shapes: add class "outline" (stroke width from --ri-stroke).
   PAPER: <svg class="ri-paper"></svg> (optional) sprinkles a few tiny ink specks like real printed paper.
   TEXT: class "ri-text" for HTML text printed in the primary ink, with grain. Light inks are poor for text, so when the
     primary is too light to read on the paper the text is printed in the accent instead (or in ink if both are light). */
document.fonts.ready.then(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const main = document.querySelector('[data-style="risograph"]');
  if (!main) return;
  const W = main.clientWidth, H = main.clientHeight, k = Math.min(W, H) / 1080;
  const cs = getComputedStyle(document.documentElement);
  const INKS = { primary: cs.getPropertyValue('--primary').trim() || '#036AE5', accent: cs.getPropertyValue('--accent').trim() || '#FFC53D' };
  const OFFSET = { primary: [0, 0], accent: [3 * k, -2 * k] };
  // Text ink: the primary, unless it is too light to read on the paper
  const lum = c => { let h = c.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&');
    const v = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255 || 0).map(x => x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4);
    return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const paper = cs.getPropertyValue('--light').trim();
  if (paper && contrast(INKS.primary, paper) < 3)
    main.style.setProperty('--ri-text-ink', contrast(INKS.accent, paper) >= 3 ? 'var(--accent)' : 'var(--ink)');
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const a in attrs) e.setAttribute(a, attrs[a]); if (parent) parent.appendChild(e); return e; };

  // Grain filter: fine noise punches tiny holes in the ink, coarse noise makes the ink heavier in places and lighter in others
  const holder = el('svg', { width: 0, height: 0, style: 'position:absolute' }, document.body);
  const defs = el('defs', {}, holder);
  const grain = (id, strength, seed, coarse) => {
    const f = el('filter', { id, x: 0, y: 0, width: '100%', height: '100%', 'color-interpolation-filters': 'sRGB' }, defs);
    el('feTurbulence', { type: 'fractalNoise', baseFrequency: 0.9 / k, numOctaves: 2, seed, result: 'fine' }, f);
    el('feColorMatrix', { in: 'fine', type: 'matrix', values: `0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${-strength} 0 0 0 ${strength * .5 + 1}`, result: 'holes' }, f);
    el('feTurbulence', { type: 'fractalNoise', baseFrequency: 0.006 / k, numOctaves: 2, seed: seed + 7, result: 'coarse' }, f);
    el('feColorMatrix', { in: 'coarse', type: 'matrix', values: `0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${-coarse} 0 0 0 ${1 + coarse * .45}`, result: 'uneven' }, f);
    el('feComposite', { in: 'holes', in2: 'uneven', operator: 'arithmetic', k1: 1, k2: 0, k3: 0, k4: 0, result: 'mask' }, f);
    el('feComposite', { in: 'SourceGraphic', in2: 'mask', operator: 'in' }, f);
  };
  grain('ri-grain-primary', 3, 3, .45); grain('ri-grain-accent', 2.6, 11, .4); grain('ri-grain-text', 1.6, 5, 0);

  // Halftone: a dot screen, coverage in percent, each ink at its own angle like a real press
  const halftone = (svg, color, pct, angle) => {
    const id = `ri-halftone-${color.slice(1)}-${pct}-${angle}`;
    if (!svg.querySelector('#' + id)) {
      const g = 9 * k, r = g * Math.sqrt(pct / 100 / Math.PI);
      const p = el('pattern', { id, width: g, height: g, patternUnits: 'userSpaceOnUse', patternTransform: `rotate(${angle})` }, svg.querySelector('defs') || el('defs', {}, svg));
      el('circle', { cx: g / 2, cy: g / 2, r: Math.min(r, g * .72), fill: color }, p);
    }
    return `url(#${id})`;
  };

  for (const svg of document.querySelectorAll('svg.ri-layer')) {
    const ink = svg.dataset.ink || 'primary', color = INKS[ink] || INKS.primary;
    const [dx, dy] = svg.dataset.offset ? svg.dataset.offset.split(',').map(Number) : OFFSET[ink] || [0, 0];
    svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.style.transform = `translate(${dx}px, ${dy}px)`;
    const g = el('g', { filter: `url(#ri-grain-${ink === 'accent' ? 'accent' : 'primary'})` });
    while (svg.firstChild) g.appendChild(svg.firstChild);
    svg.appendChild(g);
    for (const h of g.querySelectorAll('path,rect,circle,ellipse,polygon,polyline,text')) {
      if (h.closest('clipPath,mask,pattern')) continue;
      if (h.classList.contains('outline')) {
        h.setAttribute('fill', 'none'); h.setAttribute('stroke', color);
        if (!h.getAttribute('stroke-width')) h.setAttribute('stroke-width', parseFloat(getComputedStyle(main).getPropertyValue('--ri-stroke')) || 10 * k);
      } else h.setAttribute('fill', h.dataset.halftone ? halftone(svg, color, +h.dataset.halftone, +(h.dataset.angle || (ink === 'accent' ? 15 : 45))) : color);
    }
  }

  // Paper: a few tiny specks of the primary ink
  const hex = INKS.primary.replace('#', ''), full = hex.length === 3 ? hex.replace(/./g, '$&$&') : hex;
  const [sr, sg, sb] = [0, 2, 4].map(i => (parseInt(full.slice(i, i + 2), 16) / 255 || 0).toFixed(3));
  for (const svg of document.querySelectorAll('svg.ri-paper')) {
    svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const f = el('filter', { id: 'ri-specks', x: 0, y: 0, width: '100%', height: '100%' }, el('defs', {}, svg));
    el('feTurbulence', { type: 'fractalNoise', baseFrequency: 0.7 / k, numOctaves: 1, seed: 21 }, f);
    el('feColorMatrix', { type: 'matrix', values: `0 0 0 0 ${sr}  0 0 0 0 ${sg}  0 0 0 0 ${sb}  12 0 0 0 -8.4` }, f);
    el('rect', { width: W, height: H, filter: 'url(#ri-specks)', opacity: .35 }, svg);
  }
});
