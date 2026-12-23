/* Style pixel: CSS and drawing kit in one file. Load with <script src="{{STYLES}}/pixel/pixel.js"></script>. */
(function () {
  const s = document.createElement('style');
  s.textContent = `
/* Pixel style (knowledge: styles/pixel/notes.md). Pictures built from square cells on a grid, light and dark made by
   dithering with solid colors only, enlarged bitmaps. Use: <main class="frame" data-style="pixel" style="--size-m:…; --size-s:…">,
   <svg class="px-canvas" viewBox="0 0 W H" shape-rendering="crispEdges">, load {{STYLES}}/pixel/pixel.js, then call Pixel.*. */
[data-style="pixel"] {
  --m: calc(min(var(--width), var(--height)) / 14);
  --bg-px: var(--primary);
  background: var(--bg-px);
  color: var(--on-primary);
  padding: var(--m);
  position: relative;
  overflow: hidden;
}
.px-canvas { position: absolute; display: block; }
.px-title { position: relative; font-size: var(--size-m); font-weight: 600; line-height: 1.04; letter-spacing: -0.02em; }
.px-small { position: relative; font-size: var(--size-s); font-weight: 450; line-height: 1.3; }
.px-logo { position: relative; height: 44px; display: block; }
`;
  const l = [...document.querySelectorAll('link[rel=stylesheet]')].pop();
  if (l) l.after(s); else document.head.prepend(s);
})();

/* Pixel drawing kit. Every shape is square cells of side o.cell (viewBox units), aligned to the grid, solid colors.
   Pixel.dither(svg, o)  fills the whole area with a 4×4 Bayer dither: o.cell (cell side), o.density(x, y) how "dark" a
                         cell is, 0..1, o.color (color of a cell that is on; a string or a function (x, y)). Density 0 turns
                         no cell on, 1 turns them all on, in between follows the Bayer threshold.
   Pixel.bitmap(svg, o)  draws a bitmap from the array of strings o.rows (one character per cell), o.x, o.y (top-left
                         corner), o.cell (cell side), o.palette: { 'b': 'var(--primary)', ... } (characters not in the
                         palette stay empty). */
window.Pixel = (function () {
  const NS = 'http://www.w3.org/2000/svg';
  const B = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const square = (g, x, y, s, color) => { const r = document.createElementNS(NS, 'rect');
    r.setAttribute('x', x); r.setAttribute('y', y); r.setAttribute('width', s); r.setAttribute('height', s); r.setAttribute('fill', color); g.appendChild(r); };
  const dither = (svg, o) => {
    const v = svg.viewBox.baseVal, s = o.cell || 12, g = document.createElementNS(NS, 'g'); svg.appendChild(g);
    for (let j = 0; j * s < v.height; j++) for (let i = 0; i * s < v.width; i++) {
      const x = v.x + i * s, y = v.y + j * s, d = o.density(x + s / 2, y + s / 2);
      if (d > (B[j % 4][i % 4] + .5) / 16) square(g, x, y, s, typeof o.color === 'function' ? o.color(x, y) : (o.color || 'var(--on-primary)'));
    }
  };
  const bitmap = (svg, o) => {
    const g = document.createElementNS(NS, 'g'); svg.appendChild(g); const s = o.cell || 20;
    o.rows.forEach((row, j) => [...row].forEach((c, i) => { if (o.palette[c]) square(g, o.x + i * s, o.y + j * s, s, o.palette[c]); }));
  };
  return { dither, bitmap };
})();
