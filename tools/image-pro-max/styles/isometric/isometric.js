/* Style isometric: CSS and the drawing code in one file. Load with <script src="{{STYLES}}/isometric/isometric.js"></script>. */
(function () {
  const s = document.createElement('style');
  s.textContent = `
/* Isometric 3D style (knowledge: styles/isometric/notes.md). Blocks built on the 30° isometric angle, one flat shade per face
   (top light, left mid, right dark), no soft shadows. Use: <main class="frame" data-style="isometric" style="…">,
   <svg class="is3-art" viewBox="0 0 W H">, load {{STYLES}}/isometric/isometric.js and call Iso.*. */
[data-style="isometric"] {
  --m: calc(min(var(--width), var(--height)) / 14);
  --bg-iso: var(--light);
  background: var(--bg-iso);
  color: var(--ink);
  padding: var(--m);
  position: relative;
  overflow: hidden;
}
.is3-art { position: absolute; display: block; left: 0; top: 0; width: 100%; height: 100%; }
.is3-title { position: relative; font-size: var(--size-m); font-weight: 600; line-height: 1.06; letter-spacing: -0.02em; }
.is3-small { position: relative; font-size: var(--size-s); font-weight: 450; line-height: 1.3; }
.is3-logo-box { position: relative; background: #fff; padding: 14px 22px; border-radius: 999px; display: inline-block; }
.is3-logo-box img { height: 40px; display: block; }
`;
  const l = [...document.querySelectorAll('link[rel=stylesheet]')].pop();
  if (l) l.after(s); else document.head.prepend(s);
})();

// Isometric: world coordinates (x to the right-down, y to the left-down, z up), one unit = s pixels.
// const I = Iso.create(svg, {ox, oy, s})   screen position of the origin and the size of one unit.
// I.box({x, y, z, w, d, h, color, k})      a rectangular box (k: force the draw order, e.g. -1e5 for a floor slab); color is the
//                                          base color and the three faces take their shades from it (top light, left base, right dark);
//                                          or color: {top, left, right}. Call I.draw() last: boxes are drawn far to near.
// I.floor({x, y, w, d, color, z})          a flat tile lying on the floor.
// I.path([[x,y,z], …], {color, stroke})    a line along the floor (a walkway, a flow).
// I.point(x, y, z)                         returns the screen position, to place text or a pin.
(function () {
  const C = Math.cos(Math.PI / 6), S = 0.5;
  function shades(m) {
    if (typeof m === 'object') return m;
    // the accent mixed with the dark turns muddy brown: the dark face of an accent box mixes in very little
    if (m === 'var(--accent)') return { top: 'color-mix(in srgb, var(--accent) 45%, #fff)', left: m, right: 'color-mix(in srgb, var(--accent) 84%, var(--dark))' };
    return { top: `color-mix(in srgb, ${m} 62%, #fff)`, left: m, right: `color-mix(in srgb, ${m} 70%, var(--dark))` };
  }
  function create(svg, o) {
    const { ox, oy, s } = o, ds = [];
    const P = (x, y, z) => [ox + (x - y) * C * s, oy + (x + y) * S * s - z * s];
    const poly = (pts, fill) => `<path d="M${pts.map(p => P(...p).map(n => n.toFixed(1)).join(' ')).join(' L')} Z" fill="${fill}"/>`;
    return {
      point: P,
      floor({ x, y, w, d, color, z = 0 }) { ds.push({ k: x + y - 1e4 + z, html: poly([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]], color) }); },
      box({ x, y, z = 0, w, d, h, color, k }) {
        const m = shades(color);
        const html = poly([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], m.top)
          + poly([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], m.left)
          + poly([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], m.right);
        ds.push({ k: k ?? (x + y + w / 2 + d / 2 + z * 0.01), html });
      },
      path(pts, { color = 'var(--primary)', stroke = 6, z = 0 } = {}) {
        ds.push({ k: -5e3, html: `<polyline points="${pts.map(([x, y, zz]) => P(x, y, zz ?? z).join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round"/>` });
      },
      draw() { ds.sort((a, b) => a.k - b.k); svg.insertAdjacentHTML('beforeend', ds.map(d => d.html).join('')); }
    };
  }
  window.Iso = { create, shades };
})();
