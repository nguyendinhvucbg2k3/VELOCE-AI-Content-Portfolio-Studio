/* Style one-line: CSS and drawing code in one file. Load with <script src="{{STYLES}}/one-line/one-line.js"></script>. */
(function () {
  const s = document.createElement('style');
  s.textContent = `
/* One-line style (knowledge: styles/one-line/notes.md). A picture drawn in one continuous line without lifting the pen, over a few
   flat color shapes set off the line, lots of empty space. Use: <main class="frame" data-style="one-line" style="…">,
   <svg class="ol-art" viewBox="0 0 W H">, load {{STYLES}}/one-line/one-line.js, then call OneLine.draw(svg, points, …). */
[data-style="one-line"] {
  --m: calc(min(var(--width), var(--height)) / 14);
  --bg-ol: var(--light);
  background: var(--bg-ol);
  color: var(--ink);
  padding: var(--m);
  position: relative;
  overflow: hidden;
}
.ol-art { position: absolute; display: block; left: 0; top: 0; width: 100%; height: 100%; }
.ol-title { position: relative; font-size: var(--size-m); font-weight: 500; line-height: 1.08; letter-spacing: -0.02em; }
.ol-small { position: relative; font-size: var(--size-s); font-weight: 400; line-height: 1.3; }
.ol-logo { position: relative; height: 44px; display: block; }
.ol-logo-box { position: relative; background: #fff; padding: 14px 22px; border-radius: 999px; display: inline-block; }
.ol-logo-box img { height: 40px; display: block; }
`;
  const l = [...document.querySelectorAll('link[rel=stylesheet]')].pop();
  if (l) l.after(s); else document.head.prepend(s);
})();

// One line: turns a list of points into one continuous curve (Catmull-Rom to Bézier), round line caps.
// OneLine.draw(svg, points, {stroke, color, tension, wobble, seed})
//   points: [[x, y], …]; a point written [x, y, 'c'] is a sharp corner (the line passes through it without rounding).
//   stroke: line width (default 7); tension: 0..1 (default 0.5, lower is softer);
//   wobble: hand tremor, moves each point randomly by up to this many pixels (default 0).
// OneLine.loop(x, y, r, dir)  returns a few points making a small loop around (x, y); insert them in the list to tie a knot in the line.
(function () {
  function random(seed) { let a = seed >>> 0 || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function curve(p, tension) {
    const k = (1 - tension) / 6 * 2;
    let d = `M${p[0][0]} ${p[0][1]}`;
    for (let i = 0; i < p.length - 1; i++) {
      const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
      const c1sharp = p1[2] === 'c', c2sharp = p2[2] === 'c';
      const c1 = c1sharp ? p1 : [p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k];
      const c2 = c2sharp ? p2 : [p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k];
      d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d;
  }
  function draw(svg, points, o = {}) {
    const r = random(o.seed || 9), wobble = o.wobble || 0;
    const p = points.map(([x, y, c]) => [x + (r() * 2 - 1) * wobble, y + (r() * 2 - 1) * wobble, c]);
    const e = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    e.setAttribute('d', curve(p, o.tension ?? 0.5));
    Object.entries({ fill: 'none', stroke: o.color || 'var(--ink)', 'stroke-width': o.stroke || 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }).forEach(([k, v]) => e.setAttribute(k, v));
    svg.appendChild(e); return e;
  }
  function loop(x, y, r, dir = 1) {
    const a = [];
    for (let i = 0; i <= 6; i++) { const t = -Math.PI / 2 + dir * i / 6 * Math.PI * 2; a.push([x + r * Math.cos(t), y + r + r * Math.sin(t)]); }
    return a;
  }
  window.OneLine = { draw, loop };
})();
