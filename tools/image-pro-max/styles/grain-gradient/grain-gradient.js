/* Style grain-gradient: CSS and drawing code in one file. Load with <script src="{{STYLES}}/grain-gradient/grain-gradient.js"></script>. */
(function () {
  const s = document.createElement('style');
  s.textContent = `
/* Grain gradient style (knowledge: styles/grain-gradient/notes.md). Soft color fields mixed from the brand colors,
   covered with noise grain, soft round abstract shapes. The gradient is the core of the style.
   Use: <main class="frame" data-style="grain-gradient" style="--size-m:…; --size-s:…">, and at the end of the page
   <script src="{{STYLES}}/grain-gradient/grain-gradient.js"></script> to add the grain. */
[data-style="grain-gradient"] {
  --m: calc(min(var(--width), var(--height)) / 13);
  background: var(--primary);
  color: var(--on-primary);
  padding: var(--m);
  position: relative;
  overflow: hidden;
}
/* Soft blob: set position, size and background (radial-gradient mixed from --primary, --accent, --dark, --light) in the image */
.gg-blob { position: absolute; border-radius: 50%; }
.gg-title { position: relative; font-size: var(--size-m); font-weight: 480; line-height: 1.04; letter-spacing: -0.025em; }
.gg-small { position: relative; font-size: var(--size-s); font-weight: 420; line-height: 1.3; }
.gg-logo { position: relative; height: 46px; display: block; }
`;
  const l = [...document.querySelectorAll('link[rel=stylesheet]')].pop();
  if (l) l.after(s); else document.head.prepend(s);
})();

/* Noise grain over the whole image: one SVG layer of monochrome fractal noise, blended as overlay, so light areas get
   lighter and dark areas darker, like a print or film. data-grain="0.5" on main changes the strength of the grain
   (default 0.8; the grain has to show clearly at phone size). data-grain-seed changes the noise pattern. */
document.fonts.ready.then(function () {
  const main = document.querySelector('[data-style="grain-gradient"]');
  if (!main) return;
  const NS = 'http://www.w3.org/2000/svg', W = main.clientWidth, H = main.clientHeight, k = Math.min(W, H) / 1080;
  const el = (t, a, c) => { const e = document.createElementNS(NS, t); for (const x in a) e.setAttribute(x, a[x]); if (c) c.appendChild(e); return e; };
  const svg = el('svg', { width: W, height: H, style: 'position:absolute;left:0;top:0;pointer-events:none;mix-blend-mode:overlay' }, main);
  const f = el('filter', { id: 'gg-grain', x: 0, y: 0, width: '100%', height: '100%', 'color-interpolation-filters': 'sRGB' }, el('defs', {}, svg));
  el('feTurbulence', { type: 'fractalNoise', baseFrequency: 0.38 / k, numOctaves: 2, seed: +(main.dataset.grainSeed || 3), stitchTiles: 'stitch' }, f);
  el('feColorMatrix', { type: 'saturate', values: 0 }, f);
  // Raise the contrast of the noise so the grain becomes clear light and dark specks that still show when the image is shrunk on a phone
  const ct = el('feComponentTransfer', {}, f);
  for (const c of ['feFuncR', 'feFuncG', 'feFuncB']) el(c, { type: 'linear', slope: 3.2, intercept: -1.1 }, ct);
  el('rect', { width: W, height: H, filter: 'url(#gg-grain)', opacity: +(main.dataset.grain || .8) }, svg);
});
