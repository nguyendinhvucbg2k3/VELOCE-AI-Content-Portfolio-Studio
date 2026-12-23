/* Style glass: CSS and drawing code in one file. Load with <script src="{{STYLES}}/glass/glass.js"></script>. */
(function () {
  const s = document.createElement('style');
  s.textContent = `
/* Glass style (knowledge: styles/glass/notes.md). Clear, thick glass laid over a flat, bold picture: the glass bends
   what is under it, hardest at the rim, with thin colored fringes and a bright edge.
   Use: <main class="frame" data-style="glass" style="--size-m:…; --size-s:…">
          <div class="gl-under">…the flat picture: big type, shapes…</div>
          <div class="gl-lens" style="left:…; top:…; width:…; height:…"></div>   (one or more)
          <div class="gl-top">…text that must stay sharp…</div>
        </main> */
[data-style="glass"] { --gl-bg: var(--light); background: var(--gl-bg); color: var(--ink); overflow: hidden; }
.gl-under, .gl-top { position: absolute; inset: 0; }
.gl-under { background: var(--gl-bg); }
.gl-top { padding: var(--margin); pointer-events: none; z-index: 3; }
.gl-title { font-size: var(--size-m); font-weight: 500; line-height: 1.02; letter-spacing: -0.03em; }
.gl-small { font-size: var(--size-s); line-height: 1.35; }

/* The glass: a circle by default (a dome lens); give it a border-radius for a slab or a pill (flat top, curved rim).
   Tune with --gl-ior (1.5), --gl-depth (how thick, default .3 of the short side for a dome, .25 for a slab),
   --gl-bezel (how wide the curved rim is), --gl-disp (color split, default .02), --gl-zoom (extra magnifier, default 1).
   The refraction, the color fringe and the rim light are computed in glass.js; only the soft shadow is CSS. */
.gl-lens { position: absolute; z-index: 2; border-radius: 50%; overflow: hidden; isolation: isolate;
  box-shadow: 0 calc(var(--height) * .025) calc(var(--height) * .05) color-mix(in oklab, var(--dark) 20%, transparent); }
.gl-lens > .gl-view { position: absolute; inset: 0; overflow: hidden; background: var(--gl-bg); }
.gl-lens > .gl-view > .gl-under { inset: auto; }
.gl-lens::after { content: ''; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
  box-shadow: inset 0 0 0 1px color-mix(in oklab, white 45%, transparent); }
`;
  const l = [...document.querySelectorAll('link[rel=stylesheet]')].pop();
  if (l) l.after(s); else document.head.prepend(s);
})();

/* Refraction: each lens gets a copy of .gl-under lined up with the original, seen through an SVG displacement map
   drawn for its shape. Red, green and blue are bent by slightly different amounts, which gives the colored fringe. */
document.fonts.ready.then(function () {
  const main = document.querySelector('[data-style="glass"]');
  const under = main && main.querySelector(':scope > .gl-under');
  if (!main || !under) return;
  const NS = 'http://www.w3.org/2000/svg';
  const defs = document.createElementNS(NS, 'svg');
  defs.setAttribute('width', 0); defs.setAttribute('height', 0); defs.style.position = 'absolute';
  main.appendChild(defs);
  const box = main.getBoundingClientRect();
  [...main.querySelectorAll('.gl-lens')].forEach(function (lens, i) {
    const r = lens.getBoundingClientRect();
    const W = Math.round(r.width), H = Math.round(r.height), S0 = Math.min(W, H);
    const cs = getComputedStyle(lens), num = (k, d) => { const v = parseFloat(cs.getPropertyValue(k)); return isNaN(v) ? d : v; };
    const br = cs.borderTopLeftRadius.trim().split(' ')[0];
    const rad = Math.min(br.endsWith('%') ? parseFloat(br) / 100 * S0 : (parseFloat(br) || 0), W / 2, H / 2);
    const dome = rad >= S0 / 2 - 1 && Math.abs(W - H) < 2;
    const ior = num('--gl-ior', 1.5), disp = num('--gl-disp', .02), zoom = num('--gl-zoom', 1);
    const T = S0 * num('--gl-depth', dome ? .3 : .25);              /* thickness at the top of the glass */
    const bezel = S0 / 2 * num('--gl-bezel', dome ? .8 : .55);         /* width of the curved rim */
    /* Surface: a squircle profile across the rim (0 at the edge, flat inside), as in kube.io's write-up.
       A ray straight down meets the surface, bends by Snell's law, and lands on the picture below shifted toward
       the inside; red, green and blue use slightly different indices, so they land apart at the rim. */
    const prof = u => Math.pow(1 - Math.pow(1 - u, 4), .25);
    const sdf = (x, y) => { const qx = Math.abs(x - W / 2) - (W / 2 - rad), qy = Math.abs(y - H / 2) - (H / 2 - rad);
      return -(Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rad); };
    const shift = (d, n) => {                                         /* inward shift in px at depth d from the edge */
      const u = Math.min(1, Math.max(1e-4, d / bezel));
      if (u >= 1) return 0;
      const e = 1e-3, slope = T * (prof(Math.min(1, u + e)) - prof(Math.max(0, u - e))) / (2 * e) / bezel;
      const t1 = Math.atan(slope), t2 = Math.asin(Math.sin(t1) / n);
      return (T * .35 + T * prof(u)) * Math.tan(t1 - t2);
    };
    const M = Math.ceil(T * 1.4 + 6), VW = W + 2 * M, VH = H + 2 * M, N = 2, cw = VW * N, chh = VH * N;
    const ns = [ior - disp, ior, ior + disp], maps = [0, 1, 2].map(() => new Float32Array(cw * chh * 2)), maxs = [1, 1, 1];
    const spec = new Float32Array(cw * chh), L = [-.6, -.8];
    for (let py = 0; py < chh; py++) for (let px = 0; px < cw; px++) {
      const x = px / N - M, y = py / N - M, k = py * cw + px, d = sdf(x, y);
      if (d <= 0) continue;
      const ex = sdf(x + .5, y) - sdf(x - .5, y), ey = sdf(x, y + .5) - sdf(x, y - .5);
      const len = Math.hypot(ex, ey) || 1, nx = -ex / len, ny = -ey / len;    /* outward direction */
      for (let c = 0; c < 3; c++) {
        const m = shift(d, ns[c]);
        maps[c][k * 2] = -nx * m; maps[c][k * 2 + 1] = -ny * m;
        maxs[c] = Math.max(maxs[c], m);
      }
      /* rim light: bright where the rim faces the light, fainter on the far side, only near the edge */
      const u = Math.min(1, d / bezel), edgeF = Math.pow(1 - u, 6), f = nx * L[0] + ny * L[1];
      spec[k] = Math.min(1, edgeF * (Math.max(0, f) * 1.1 + Math.max(0, -f) * .45) + Math.pow(Math.max(0, 1 - d / 1.6), 2) * .5);
    }
    const toURL = (fill) => { const c = document.createElement('canvas'); c.width = cw; c.height = chh;
      const g = c.getContext('2d'), im = g.createImageData(cw, chh); fill(im.data); g.putImageData(im, 0, 0); return c.toDataURL(); };
    const mapURL = c => toURL(dd => { const a = maps[c], mx = maxs[c];
      for (let k = 0; k < cw * chh; k++) { dd[k * 4] = 128 + a[k * 2] / mx * 127; dd[k * 4 + 1] = 128 + a[k * 2 + 1] / mx * 127; dd[k * 4 + 2] = 128; dd[k * 4 + 3] = 255; } });
    const specURL = toURL(dd => { for (let k = 0; k < cw * chh; k++) { dd[k * 4] = dd[k * 4 + 1] = dd[k * 4 + 2] = 255; dd[k * 4 + 3] = spec[k] * 235; } });
    const id = 'gl-f' + i, f = document.createElementNS(NS, 'filter');
    f.setAttribute('id', id); f.setAttribute('filterUnits', 'userSpaceOnUse'); f.setAttribute('primitiveUnits', 'userSpaceOnUse');
    f.setAttribute('x', 0); f.setAttribute('y', 0); f.setAttribute('width', VW); f.setAttribute('height', VH);
    f.setAttribute('color-interpolation-filters', 'sRGB');
    const img = (u, name) => `<feImage href="${u}" x="0" y="0" width="${VW}" height="${VH}" preserveAspectRatio="none" result="${name}"/>`;
    const ch = (m, name) => `<feColorMatrix in="SourceGraphic" type="matrix" values="${m} 0 0 0 1 0" result="${name}"/>`;
    const dm = (inp, map, sc, name) => `<feDisplacementMap in="${inp}" in2="${map}" scale="${2 * sc}" xChannelSelector="R" yChannelSelector="G" result="${name}"/>`;
    f.innerHTML = img(mapURL(0), 'm0') + img(mapURL(1), 'm1') + img(mapURL(2), 'm2') + img(specURL, 'spec')
      + ch('1 0 0 0 0  0 0 0 0 0  0 0 0 0 0 ', 'r') + ch('0 0 0 0 0  0 1 0 0 0  0 0 0 0 0 ', 'g') + ch('0 0 0 0 0  0 0 0 0 0  0 0 1 0 0 ', 'b')
      + dm('r', 'm0', maxs[0], 'rd') + dm('g', 'm1', maxs[1], 'gd') + dm('b', 'm2', maxs[2], 'bd')
      + '<feBlend in="rd" in2="gd" mode="screen" result="rg"/><feBlend in="rg" in2="bd" mode="screen" result="refr"/>'
      + '<feGaussianBlur in="refr" stdDeviation=".3" result="soft"/><feComposite in="spec" in2="soft" operator="over"/>';
    defs.appendChild(f);
    const view = document.createElement('div'); view.className = 'gl-view';
    view.style.inset = (-M) + 'px';
    const copy = under.cloneNode(true);
    copy.removeAttribute('id'); copy.dataset.copy = ''; copy.setAttribute('aria-hidden', 'true');
    copy.style.width = box.width + 'px'; copy.style.height = box.height + 'px';
    const cx = box.left - r.left + M, cy = box.top - r.top + M;
    copy.style.left = cx + 'px'; copy.style.top = cy + 'px';
    if (zoom !== 1) { copy.style.transformOrigin = (M + W / 2 - cx) + 'px ' + (M + H / 2 - cy) + 'px'; copy.style.transform = 'scale(' + zoom + ')'; }
    view.appendChild(copy); view.style.filter = `url(#${id})`;
    lens.prepend(view);
  });
});
