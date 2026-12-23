/* Style glitch: CSS and drawing code in one file. Load with <script src="{{STYLES}}/glitch/glitch.js"></script>. */
(function () {
  const s = document.createElement('style');
  s.textContent = `
/* Glitch style (knowledge: styles/glitch/notes.md). Images of a deliberate signal error: horizontal slices shifted sideways,
   split color channels, smeared streaks, scan lines. Use: <main class="frame" data-style="glitch" style="--size-m:…; --size-s:…">,
   <svg class="gl-art" viewBox="0 0 W H">, draw the shape inside a <g>, load {{STYLES}}/glitch/glitch.js and call Glitch.*. */
[data-style="glitch"] {
  --m: calc(min(var(--width), var(--height)) / 14);
  --bg-gl: var(--dark);
  background: var(--bg-gl);
  color: #fff;
  padding: var(--m);
  position: relative;
  overflow: hidden;
}
.gl-art { position: absolute; display: block; }
.gl-title { position: relative; font-size: var(--size-m); font-weight: 600; line-height: 1.06; letter-spacing: -0.02em; }
.gl-small { position: relative; font-size: var(--size-s); font-weight: 450; line-height: 1.3; }
.gl-logo { position: relative; height: 44px; display: block; }
`;
  const l = [...document.querySelectorAll('link[rel=stylesheet]')].pop();
  if (l) l.after(s); else document.head.prepend(s);
})();

// Glitch: deliberate damage applied to an SVG group that is already drawn. Every operation uses solid colors, no transparency.
// Glitch.split(g, [{color, dx, dy}, …])   inserts copies filled with one color, offset, behind g (channel split).
// Glitch.slice(g, {slices, shift, seed, only, ratio})  cuts g into horizontal bands; the chosen bands slide sideways ±shift
//                                        (seed: random seed; only: [y0,y1] cut only in this range; slices: number of bands;
//                                        ratio: share of bands that move, default 0.6).
// Glitch.smear(svg, g, {count, length, height, color, dir, seed})  streaks pulled out from the edge of the shape, like pixel sorting.
// Glitch.scan(svg, {gap, thick, color, from, to})                    thin horizontal scan lines.
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  function rng(seed) { let a = seed >>> 0 || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function paint(el, color) {
    el.querySelectorAll('*').forEach(c => {
      for (const k of ['fill', 'stroke']) { const v = c.getAttribute(k); if (v && v !== 'none') c.setAttribute(k, color); }
      if (c.style) { if (c.style.fill && c.style.fill !== 'none') c.style.fill = color; if (c.style.stroke && c.style.stroke !== 'none') c.style.stroke = color; }
    });
  }
  function split(g, layers) {
    const group = document.createElementNS(NS, 'g'); g.parentNode.insertBefore(group, g);
    layers.forEach(l => {
      const b = g.cloneNode(true); b.removeAttribute('id'); paint(b, l.color);
      b.setAttribute('transform', `translate(${l.dx || 0} ${l.dy || 0}) ${g.getAttribute('transform') || ''}`);
      group.appendChild(b);
    });
    group.appendChild(g); return group;
  }
  let count = 0;
  function slice(g, o) {
    const svg = g.ownerSVGElement, vb = svg.viewBox.baseVal, r = rng(o.seed || 7);
    const [y0, y1] = o.only || [vb.y, vb.y + vb.height];
    let defs = svg.querySelector('defs'); if (!defs) { defs = document.createElementNS(NS, 'defs'); svg.prepend(defs); }
    const n = o.slices || 14, cuts = [y0];
    for (let i = 1; i < n; i++) cuts.push(Math.round(y0 + (y1 - y0) * (i / n + (r() - 0.5) * 0.7 / n)));
    cuts.push(y1); cuts.sort((a, b) => a - b);
    const outer = document.createElementNS(NS, 'g'); g.parentNode.insertBefore(outer, g);
    const bands = [[vb.y, y0], ...cuts.slice(0, -1).map((c, i) => [c, cuts[i + 1]]), [y1, vb.y + vb.height]];
    bands.forEach(([a, b], i) => {
      if (b - a < 0.5) return;
      const id = 'gl-slice-' + (count++), cp = document.createElementNS(NS, 'clipPath'); cp.id = id;
      const re = document.createElementNS(NS, 'rect');
      Object.entries({ x: vb.x - 4000, y: a, width: vb.width + 8000, height: b - a }).forEach(([k, v]) => re.setAttribute(k, v));
      cp.appendChild(re); defs.appendChild(cp);
      const inner = i > 0 && i < bands.length - 1, dx = inner && r() < (o.ratio ?? 0.6) ? Math.round((r() * 2 - 1) * o.shift) : 0;
      const w = document.createElementNS(NS, 'g'); w.setAttribute('clip-path', `url(#${id})`);
      const c = g.cloneNode(true); c.removeAttribute('id'); c.setAttribute('transform', `translate(${dx} 0) ${g.getAttribute('transform') || ''}`);
      w.appendChild(c); outer.appendChild(w);
    });
    g.remove(); return outer;
  }
  function insideShape(g, x, y) {
    const p = g.ownerSVGElement.createSVGPoint(); p.x = x; p.y = y;
    return [...g.querySelectorAll('path,rect,circle,ellipse,polygon')].some(e => e.isPointInFill && e.isPointInFill(p));
  }
  function smear(svg, g, o) {
    const r = rng(o.seed || 3), bb = g.getBBox(), dir = o.dir || 1, group = document.createElementNS(NS, 'g');
    for (let k = 0; k < (o.count || 12); k++) {
      const y = bb.y + r() * bb.height, h = (o.height || 10) * (0.5 + r());
      let x = dir > 0 ? bb.x + bb.width : bb.x, step = dir > 0 ? -2 : 2, hit = false;
      for (let i = 0; i < bb.width / 2; i++, x += step) if (insideShape(g, x, y + h / 2)) { hit = true; break; }
      if (!hit) continue;
      const len = (o.length || 300) * (0.25 + r()), re = document.createElementNS(NS, 'rect');
      Object.entries({ x: dir > 0 ? x : x - len, y, width: len, height: h, fill: Array.isArray(o.color) ? o.color[k % o.color.length] : (o.color || '#fff') }).forEach(([a, v]) => re.setAttribute(a, v));
      group.appendChild(re);
    }
    if (g.getAttribute('transform')) group.setAttribute('transform', g.getAttribute('transform'));
    g.parentNode.insertBefore(group, g); return group;
  }
  function scan(svg, o) {
    const vb = svg.viewBox.baseVal, group = document.createElementNS(NS, 'g');
    for (let y = o.from ?? vb.y; y < (o.to ?? vb.y + vb.height); y += o.gap || 8) {
      const re = document.createElementNS(NS, 'rect');
      Object.entries({ x: vb.x, y, width: vb.width, height: o.thick || 2, fill: o.color || 'var(--ink)' }).forEach(([k, v]) => re.setAttribute(k, v));
      group.appendChild(re);
    }
    svg.appendChild(group); return group;
  }
  window.Glitch = { split, slice, smear, scan };
})();
