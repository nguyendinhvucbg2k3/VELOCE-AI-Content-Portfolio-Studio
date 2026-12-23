/* Style code-pattern: CSS and drawing code in one file. Load with <script src="{{STYLES}}/code-pattern/code-pattern.js"></script>. */
(function () {
  const s = document.createElement('style');
  s.textContent = `
/* Style Code pattern (knowledge: styles/code-pattern/notes.md). The main picture is a pattern made by code: a flow
   field, a dot grid, lines. One rule and one random seed; the metaphor lives where the rule breaks.
   Use: <main class="frame" data-style="code-pattern" style="--size-s:…">, <svg class="cp-canvas" viewBox="0 0 W H"></svg>,
   load <script src="{{STYLES}}/code-pattern/code-pattern.js"></script>, then call CodePattern.* in the image's own script. */
[data-style="code-pattern"] {
  --m: calc(min(var(--width), var(--height)) / 14);
  --bg-cp: var(--light);
  background: var(--bg-cp);
  color: var(--ink);
  padding: var(--m);
  position: relative;
  overflow: hidden;
}
.cp-canvas { position: absolute; left: 0; top: 0; width: 100%; height: 100%; display: block; }
.cp-top { position: relative; }
.cp-title { font-size: var(--size-m); font-weight: 500; line-height: 1.06; letter-spacing: -0.02em; }
.cp-small { font-size: var(--size-s); font-weight: 450; line-height: 1.3; }
/* Text block: add class cp-text, then pass CodePattern.textArea(svg, '.cp-text') as o.avoid so the pattern leaves room */
.cp-text { display: inline-block; }
.cp-logo { height: 44px; display: block; }
`;
  const l = [...document.querySelectorAll('link[rel=stylesheet]')].pop();
  if (l) l.after(s); else document.head.prepend(s);
})();

/* Pattern generator. Every function takes svg (the <svg class="cp-canvas"> element, with a viewBox) and an options object.
   CodePattern.seed(n)          sets the random seed: the same seed gives the same picture, another seed a new one.
   CodePattern.noise(x, y)      smooth value noise in -1..1, for building an angle field.
   CodePattern.flow(svg, o)     flow field: o.angle(x,y) returns the angle (radians) at a point; o.step, o.steps (stroke
                                length), o.spacing (minimum distance between strokes), o.starts: 'grid'|'random' and
                                o.startCount, o.width (stroke width), o.color(x,y) returns the stroke color (a CSS string),
                                o.keepStart(x,y) false skips that start point, o.within(x,y) false stops the stroke
                                (keeps strokes inside a region), o.avoid: text areas to keep clear.
   CodePattern.dots(svg, o)     dot grid: o.spacing (grid step), o.r(x,y) radius (0 skips the dot), o.shift(x,y) returns
                                [dx,dy], o.color(x,y). Returns the number of dots drawn. */
window.CodePattern = (function () {
  const NS = 'http://www.w3.org/2000/svg';
  let s = 1;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  let P = [];
  const seed = (n) => { s = (n * 7919) % 2147483646 + 1; P = Array.from({ length: 512 }, () => rnd() * 2 - 1); };
  seed(1);
  const h = (i, j) => P[((i * 73856093) ^ (j * 19349663)) & 511];
  const smooth = (t) => t * t * (3 - 2 * t);
  const noise = (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), fx = smooth(x - i), fy = smooth(y - j);
    const a = h(i, j), b = h(i + 1, j), c = h(i, j + 1), d = h(i + 1, j + 1);
    return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy;
  };
  const vb = (svg) => svg.viewBox.baseVal;
  // Text boxes: [x, y, width, height, margin]. The edge of the clear area is not straight: the margin wavers with the
  // noise, so the empty space has a natural shape instead of a rectangle like a backing box.
  const textArea = (svg, sel, margin = 30) => { const v = vb(svg), r0 = svg.getBoundingClientRect(), k = v.width / r0.width, out = [];
    const add = (r) => { if (r.width && r.height) out.push([v.x + (r.left - r0.left) * k, v.y + (r.top - r0.top) * k, r.width * k, r.height * k, margin]); };
    for (const e of document.querySelectorAll(sel)) {
      // Measure each letter (and each image, such as the logo) instead of the whole block, so the clear area hugs the
      // letter shapes rather than forming a rectangle
      const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n, found = false;
      while ((n = w.nextNode())) for (let i = 0; i < n.length; i++) {
        if (!n.data[i].trim()) continue; const rg = document.createRange(); rg.setStart(n, i); rg.setEnd(n, i + 1); add(rg.getBoundingClientRect()); found = true; }
      for (const im of e.querySelectorAll('img, svg')) { add(im.getBoundingClientRect()); found = true; }
      if (!found) add(e.getBoundingClientRect());
    }
    return out; };
  const distance = (t, x, y) => { let m = Infinity; if (!t) return m;
    for (const [a, b, w, hh, margin] of t) { const dx = Math.max(a - x, 0, x - a - w), dy = Math.max(b - y, 0, y - b - hh);
      m = Math.min(m, Math.hypot(dx, dy) - margin * (0.3 + 1.5 * (noise(x / 70 + 3, y / 70) + 1) / 2)); }
    return m; };
  const inside = (t, x, y) => distance(t, x, y) < 0;
  const flow = (svg, o) => {
    const v = vb(svg), spacing = o.spacing || 8, step = o.step || 4, n = o.steps || 80, cell = spacing / 1.5;
    const grid = new Map(), key = (x, y) => Math.floor(x / cell) + ',' + Math.floor(y / cell);
    const near = (x, y) => { const cx = Math.floor(x / cell), cy = Math.floor(y / cell);
      for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const l = grid.get((cx + i) + ',' + (cy + j)); if (l) for (const p of l) if ((p[0] - x) ** 2 + (p[1] - y) ** 2 < spacing * spacing) return true; } return false; };
    const record = (pts) => { for (const p of pts) { const kk = key(p[0], p[1]); if (!grid.has(kk)) grid.set(kk, []); grid.get(kk).push(p); } };
    const starts = [];
    if (o.starts === 'grid') { const b = o.startStep || spacing * 2; for (let y = v.y; y < v.y + v.height; y += b) for (let x = v.x; x < v.x + v.width; x += b) starts.push([x + rnd() * b * .5, y + rnd() * b * .5]); }
    else for (let i = 0; i < (o.startCount || 1500); i++) starts.push([v.x + rnd() * v.width, v.y + rnd() * v.height]);
    const g = document.createElementNS(NS, 'g'); svg.appendChild(g);
    for (const [x0, y0] of starts) {
      if (o.keepStart && !o.keepStart(x0, y0)) continue;
      if (inside(o.avoid, x0, y0)) continue;
      if (o.within && !o.within(x0, y0)) continue;
      if (near(x0, y0)) continue;
      const pts = [[x0, y0]]; let x = x0, y = y0;
      for (let i = 0; i < n; i++) {
        const a = o.angle(x, y); x += Math.cos(a) * step; y += Math.sin(a) * step;
        if (x < v.x - 20 || y < v.y - 20 || x > v.x + v.width + 20 || y > v.y + v.height + 20) break;
        if (near(x, y) || inside(o.avoid, x, y) || (o.within && !o.within(x, y))) break;
        pts.push([x, y]);
      }
      if (pts.length < (o.minPoints || 4)) continue;
      record(pts);
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', 'M' + pts.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L'));
      p.setAttribute('fill', 'none'); p.setAttribute('stroke', o.color ? o.color(x0, y0) : 'var(--ink)');
      p.setAttribute('stroke-width', o.width || 2); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round');
      g.appendChild(p);
    }
  };
  const dots = (svg, o) => {
    const v = vb(svg), b = o.spacing || 24, g = document.createElementNS(NS, 'g'); svg.appendChild(g); let count = 0;
    for (let y = v.y + b / 2; y < v.y + v.height; y += b) for (let x = v.x + b / 2; x < v.x + v.width; x += b) {
      let r = o.r ? o.r(x, y) : b / 4;
      const [dx, dy] = o.shift ? o.shift(x, y) : [0, 0];
      const d = distance(o.avoid, x + dx, y + dy); if (d < 0) continue;
      if (d < b * 1.6) r *= d / (b * 1.6);   // dots shrink as they get near the text
      if (r <= 0.4) continue;
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', (x + dx).toFixed(1)); c.setAttribute('cy', (y + dy).toFixed(1)); c.setAttribute('r', r.toFixed(2));
      c.setAttribute('fill', o.color ? o.color(x, y) : 'var(--ink)'); g.appendChild(c); count++;
    }
    return count;
  };
  return { seed, noise, flow, dots, textArea, rnd: () => rnd() };
})();
