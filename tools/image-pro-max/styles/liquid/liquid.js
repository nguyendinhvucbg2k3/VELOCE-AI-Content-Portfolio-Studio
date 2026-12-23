/* Style liquid: CSS and the drawing code in one file. Load with <script src="{{STYLES}}/liquid/liquid.js"></script>. */
(function () {
  const s = document.createElement('style');
  s.textContent = `
/* Liquid style (knowledge: styles/liquid/notes.md). Shapes behave like a liquid: drops pull into each other, stretch into
   bridges, pinch and split; soft but crisp edges, flat color. Use: <main class="frame" data-style="liquid" style="…">,
   <canvas class="lq-canvas" data-width="W" data-height="H">, load {{STYLES}}/liquid/liquid.js and call Liquid.draw(…). */
[data-style="liquid"] {
  --m: calc(min(var(--width), var(--height)) / 14);
  --bg-lq: #fff;
  background: var(--bg-lq);
  color: var(--ink);
  padding: var(--m);
  position: relative;
  overflow: hidden;
}
.lq-canvas { position: absolute; display: block; left: 0; top: 0; width: 100%; height: 100%; }
.lq-title { position: relative; font-size: var(--size-m); font-weight: 600; line-height: 1.06; letter-spacing: -0.02em; }
.lq-small { position: relative; font-size: var(--size-s); font-weight: 450; line-height: 1.3; }
.lq-logo { position: relative; height: 44px; display: block; }
`;
  const l = [...document.querySelectorAll('link[rel=stylesheet]')].pop();
  if (l) l.after(s); else document.head.prepend(s);
})();

// Liquid: draws "metaballs" on a canvas. Each element adds a field (r/d)²; wherever the summed field passes the threshold is liquid.
// Liquid.draw(canvas, layers) with layers = [{color, drops: [...], threshold}], drawn in order (later layers on top).
//   drops: {x, y, r} is a round drop; {x, y, x2, y2, r} is a bar (field measured by distance to the segment).
//   threshold defaults to 1: lower lets drops merge more easily, higher keeps them tighter.
// color is a CSS variable (var(--primary)) or a color value; edges are smoothed over one pixel.
(function () {
  function rgb(s, el) {
    const t = document.createElement('i'); t.style.color = s; el.appendChild(t);
    const c = getComputedStyle(t).color.match(/[\d.]+/g).map(Number); t.remove(); return c;
  }
  function field(g, x, y) {
    let d2;
    if (g.x2 === undefined) d2 = (x - g.x) ** 2 + (y - g.y) ** 2;
    else {
      const vx = g.x2 - g.x, vy = g.y2 - g.y, t = Math.max(0, Math.min(1, ((x - g.x) * vx + (y - g.y) * vy) / (vx * vx + vy * vy)));
      d2 = (x - g.x - t * vx) ** 2 + (y - g.y - t * vy) ** 2;
    }
    return g.r * g.r / Math.max(d2, 1e-6);
  }
  function draw(cv, layers) {
    const W = +cv.dataset.width, H = +cv.dataset.height, s = 2;
    cv.width = W * s; cv.height = H * s;
    const ctx = cv.getContext('2d'), img = ctx.createImageData(W * s, H * s), d = img.data;
    layers.forEach(l => {
      const [R, G, B] = rgb(l.color, cv.parentNode), th = l.threshold || 1;
      for (let j = 0; j < H * s; j++) for (let i = 0; i < W * s; i++) {
        const x = i / s, y = j / s, h = 1 / s;
        let f = 0; for (const g of l.drops) f += field(g, x, y);
        if (f < th * 0.6) continue;
        if (f > th * 3) { const k = (j * W * s + i) * 4; d[k] = R; d[k + 1] = G; d[k + 2] = B; d[k + 3] = 255; continue; }
        // smooth the edge over exactly one pixel: divide the distance from the threshold by the slope of the field
        let fx = 0, fy = 0; for (const g of l.drops) { fx += field(g, x + h, y); fy += field(g, x, y + h); }
        const slope = Math.hypot(fx - f, fy - f) || 1e-6;
        const a = Math.max(0, Math.min(1, (f - th) / slope + 0.5));
        if (a <= 0) continue;
        const k = (j * W * s + i) * 4, prev = d[k + 3] / 255;
        if (prev === 0) { d[k] = R; d[k + 1] = G; d[k + 2] = B; d[k + 3] = 255 * a; continue; }
        const ra = a + prev * (1 - a);
        d[k] = (R * a + d[k] * prev * (1 - a)) / ra; d[k + 1] = (G * a + d[k + 1] * prev * (1 - a)) / ra; d[k + 2] = (B * a + d[k + 2] * prev * (1 - a)) / ra;
        d[k + 3] = 255 * ra;
      }
    });
    ctx.putImageData(img, 0, 0);
  }
  window.Liquid = { draw };
})();
