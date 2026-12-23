/* Style swiss: CSS and drawing code in one file. Load with <script src="{{STYLES}}/swiss/swiss.js"></script>. */
(function () {
  const s = document.createElement('style');
  s.textContent = `
/* Style Swiss (notes: styles/swiss/notes.md). Use: <main class="frame" data-style="swiss" style="--cols:6; --size-m:…px; --size-s:…px">
   Grid: margin --m = 1/12 of the short side, --cols columns (6 for square/portrait, 12 for landscape), gutter --gap = --m/3.
   Place blocks with grid-column / grid-row; no free positioning except for edge-bleeding blocks (.bleed). */
[data-style="swiss"] {
  --m: calc(min(var(--width), var(--height)) / 12);
  --gap: calc(var(--m) / 3);
  display: grid;
  grid-template-columns: repeat(var(--cols, 6), minmax(0, 1fr));
  column-gap: var(--gap);
  padding: var(--m);
  background: var(--bg-sw, #FFFFFF);
  color: var(--ink);
  font-family: var(--font-main), sans-serif;
  font-variation-settings: 'wdth' 100, 'ROND' 0;
}
[data-style="swiss"] * { text-align: left; margin: 0; }

/* Three text sizes, two weights (500 and 400: the bigger the text, the less weight it needs). Large ≥ 4× small; small = the format's MIN_TEXT. */
.sw-large { font-size: var(--size-l); font-weight: 500; line-height: 1.08; letter-spacing: -0.02em; }
.sw-mid { font-size: var(--size-m); font-weight: 500; line-height: 1.2; letter-spacing: -0.01em; }
.sw-small { font-size: var(--size-s); font-weight: 400; line-height: 1.35; }
.sw-small b { font-weight: 500; }

/* Secondary text: same color, lighter */
.sw-muted { color: var(--ink-70); }

/* Rules, blocks, dots */
.sw-rule { border-top: 2px solid var(--ink); padding-top: calc(var(--gap) * .8); }
.sw-primary { color: var(--primary); }
.sw-block-primary { background: var(--primary); }
.sw-dot { display: inline-block; width: .2em; height: .2em; border-radius: 50%; background: var(--accent); vertical-align: baseline; }
.sw-logo { height: calc(var(--size-s) * 1.5); width: auto; display: block; }

/* Background: set --bg-sw on main, e.g. style="--bg-sw: var(--primary)"; text on the primary uses .sw-on-primary and the logo {{LOGO_WHITE}}. */
.sw-on-primary { color: var(--on-primary); }
.sw-white { color: #FFFFFF; }
.sw-ink { color: var(--ink); }
.sw-block-accent { background: var(--accent); }
.sw-block-light { background: var(--light); }

/* Rotated text: only 90° (reading bottom to top) along a column line, or one diagonal angle set with --angle for the whole block.
   Wrap in .rotated so the checker skips the column alignment test. */
.vertical-text { writing-mode: vertical-rl; transform: rotate(180deg); }
.diagonal-text { transform: rotate(var(--angle, -12deg)); transform-origin: left bottom; }

/* Solar icons at the small text size only, next to a list item: <span class="sw-icon">{{ICON:name-linear}}</span> */
.sw-icon { font-size: calc(var(--size-s) * 1.3); line-height: 1; }
`;
  const l = [...document.querySelectorAll('link[rel=stylesheet]')].pop();
  if (l) l.after(s); else document.head.prepend(s);
})();

/* Shape primitives for the Swiss style (styles/swiss/swiss.js). Load at the end of body: <script src="{{STYLES}}/swiss/swiss.js"></script>.
   Build the picture on a module grid; do not hand-draw each path.
   Use:
   <svg class="swiss-art" data-grid="4x4" viewBox="0 0 900 900" width="900" height="900">
     <g data-cell="0,0" data-shape="quarter" data-rotate="90" data-color="white"></g>
     <g data-cell="1,2" data-span="2" data-shape="circle" data-color="accent"></g>
   </svg>
   data-grid    "columns x rows" of the module grid; every cell is the same square.
   data-cell    "column,row" (from 0) of the top-left corner.
   data-span    cells per side (default 1); the shape is always square.
   data-shape   square | circle | half-circle | arch | quarter | triangle | rings | arcs | stripes | dots | rounded-square
   data-rotate  0 | 90 | 180 | 270, around the center of the cell.
   data-color   primary | accent | ink | light | dark | white | on-primary | on-accent
   data-count   number of rings, arcs, stripes or dots per side (rings, arcs, stripes, dots); default 5.
   Solid colors, no transparency, no gradients. Overlap by order in the SVG (later covers earlier). */
(function () {
  const COLOR = { primary: 'var(--primary)', accent: 'var(--accent)', ink: 'var(--ink)', light: 'var(--light)', dark: 'var(--dark)',
    white: '#FFFFFF', 'on-primary': 'var(--on-primary)', 'on-accent': 'var(--on-accent)' };
  const NS = 'http://www.w3.org/2000/svg';
  function el(tag, at) { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); return e; }
  // Each shape is drawn in a unit cell 0..1, then scaled to the cell size.
  function draw(shape, count, color) {
    const f = { fill: color };
    const s = { fill: 'none', stroke: color };
    switch (shape) {
      case 'square': return [el('rect', { x: 0, y: 0, width: 1, height: 1, ...f })];
      case 'circle': return [el('circle', { cx: .5, cy: .5, r: .5, ...f })];
      case 'half-circle': return [el('path', { d: 'M0 1 A.5 .5 0 0 1 1 1 Z', ...f })];          // half circle, diameter at the bottom
      case 'arch': return [el('path', { d: 'M0 1 L0 .5 A.5 .5 0 0 1 1 .5 L1 1 Z', ...f })];     // arch: half circle on top of half a square
      case 'quarter': return [el('path', { d: 'M0 1 L0 0 A1 1 0 0 1 1 1 Z', ...f })];           // quarter circle, center at bottom left
      case 'triangle': return [el('path', { d: 'M0 1 L0 0 L1 1 Z', ...f })];
      case 'rings': {   // concentric rings
        const w = .5 / (2 * count), out = [];
        for (let i = 0; i < count; i++) out.push(el('circle', { cx: .5, cy: .5, r: .5 - w / 2 - i * 2 * w, 'stroke-width': w, ...s }));
        return out;
      }
      case 'arcs': {    // concentric quarter arcs, center at bottom left
        const w = 1 / (2 * count), out = [];
        for (let i = 0; i < count; i++) { const r = 1 - w / 2 - i * 2 * w; out.push(el('path', { d: `M0 ${1 - r} A${r} ${r} 0 0 1 ${r} 1`, 'stroke-width': w, ...s })); }
        return out;
      }
      case 'stripes': { // horizontal stripes
        const h = 1 / (2 * count), out = [];
        for (let i = 0; i < count; i++) out.push(el('rect', { x: 0, y: i * 2 * h, width: 1, height: h, ...f }));
        return out;
      }
      case 'dots': {    // grid of dots
        const c = 1 / count, out = [];
        for (let i = 0; i < count; i++) for (let j = 0; j < count; j++) out.push(el('circle', { cx: c * (i + .5), cy: c * (j + .5), r: c * .32, ...f }));
        return out;
      }
      case 'rounded-square': {   // hollow rounded square, borrowed from the logo's Orbit ring (closed, no gap, no dot)
        const w = .14;
        return [el('rect', { x: w / 2, y: w / 2, width: 1 - w, height: 1 - w, rx: .3, 'stroke-width': w, ...s })];
      }
    }
    return [];
  }
  for (const svg of document.querySelectorAll('svg[data-grid]')) {
    const [cols, rows] = svg.dataset.grid.split('x').map(Number);
    const vb = svg.viewBox.baseVal, cell = vb.width / cols;
    for (const g of svg.querySelectorAll('g[data-shape]')) {
      const [c, r] = g.dataset.cell.split(',').map(Number), span = +(g.dataset.span || 1), rot = +(g.dataset.rotate || 0);
      const size = cell * span, x = c * cell, y = r * cell;
      g.setAttribute('transform', `translate(${x} ${y}) rotate(${rot} ${size / 2} ${size / 2}) scale(${size})`);
      for (const e of draw(g.dataset.shape, +(g.dataset.count || 5), COLOR[g.dataset.color] || COLOR.ink)) g.appendChild(e);
    }
  }
})();
