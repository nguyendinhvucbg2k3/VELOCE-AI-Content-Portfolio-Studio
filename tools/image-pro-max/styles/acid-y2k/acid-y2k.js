/* Style acid-y2k: CSS and the drawing code in one file. Load with <script src="{{STYLES}}/acid-y2k/acid-y2k.js"></script>. */
(function () {
  const s = document.createElement('style');
  s.textContent = `
@import url('https://fonts.googleapis.com/css2?family=Google+Sans+Code:wght@300..800&display=block');
/* Acid Y2K style (knowledge: styles/acid-y2k/notes.md). Chrome surfaces mixed from the brand colors, a perspective
   wireframe grid, HUD frames, four-point stars, wide type. Use: <main class="frame" data-style="acid-y2k" style="…">,
   <svg class="ac-art" viewBox="0 0 W H">, load {{STYLES}}/acid-y2k/acid-y2k.js and call Acid.*. */
[data-style="acid-y2k"] {
  --m: calc(min(var(--width), var(--height)) / 14);
  --bg-ac: var(--dark);
  background: var(--bg-ac);
  color: #fff;
  padding: var(--m);
  position: relative;
  overflow: hidden;
}
.ac-art { position: absolute; display: block; left: 0; top: 0; width: 100%; height: 100%; }
.ac-title { position: relative; font-size: var(--size-m); font-weight: 750; font-stretch: 140%; line-height: 1.04; letter-spacing: -0.01em; }
.ac-small { position: relative; font-size: var(--size-s); font-weight: 450; line-height: 1.3; }
.ac-code { position: relative; font-family: 'Google Sans Code', monospace; font-size: var(--size-s); font-weight: 500; letter-spacing: 0.04em; text-transform: uppercase; }
.ac-logo { position: relative; height: 44px; display: block; }
`;
  const l = [...document.querySelectorAll('link[rel=stylesheet]')].pop();
  if (l) l.after(s); else document.head.prepend(s);
})();

// Acid Y2K. Every function draws into an <svg>.
// Acid.chrome(svg, id, {angle, base})   adds a chrome gradient (alternating light and dark bands from dark, primary, white;
//                                       base: 'primary' or 'accent'). Use fill="url(#id)". Chrome shine is bands that
//                                       change sharply, not a soft blend.
// Acid.grid(svg, {horizon, bottom, verticals, rows, color, stroke})   a perspective wireframe floor, converging to the middle of the horizon.
// Acid.globe(svg, {cx, cy, r, meridians, parallels, color, stroke})   a wireframe globe (meridians and parallels are ellipses).
// Acid.star(svg, {x, y, r, color, waist})                            a four-point star with a pinched waist.
// Acid.hud(svg, {x, y, w, h, color, corner, stroke})                 a HUD frame: four square corners, sides not joined.
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const add = (svg, html) => { svg.insertAdjacentHTML('beforeend', html); return svg.lastElementChild; };
  function defs(svg) { let d = svg.querySelector('defs'); if (!d) { d = document.createElementNS(NS, 'defs'); svg.prepend(d); } return d; }
  function chrome(svg, id, o = {}) {
    const onAccent = o.base === 'accent';
    const bands = onAccent
      ? [['0', 'var(--dark)'], ['0.38', 'var(--accent)'], ['0.46', '#fff'], ['0.5', 'var(--accent)'], ['0.52', 'var(--dark)'], ['0.7', 'var(--accent)'], ['1', '#fff']]
      : [['0', '#fff'], ['0.36', 'var(--primary)'], ['0.48', 'var(--dark)'], ['0.5', '#fff'], ['0.56', 'var(--primary)'], ['0.8', '#fff'], ['1', 'var(--primary)']];
    const g = o.angle ?? 90, r = g * Math.PI / 180, x = Math.cos(r) / 2, y = Math.sin(r) / 2;
    defs(svg).insertAdjacentHTML('beforeend', `<linearGradient id="${id}" x1="${0.5 - x}" y1="${0.5 - y}" x2="${0.5 + x}" y2="${0.5 + y}">${bands.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`);
  }
  function grid(svg, o) {
    const vb = svg.viewBox.baseVal, W = vb.width, hz = o.horizon, bottom = o.bottom ?? vb.height, color = o.color || 'var(--primary)', n = o.stroke || 2.5;
    let s = '';
    const nv = o.verticals || 16;
    for (let i = -nv; i <= nv; i++) { const xb = W / 2 + i * (W / nv) * 1.6; s += `<line x1="${W / 2 + i * 6}" y1="${hz}" x2="${xb}" y2="${bottom}"/>`; }
    const nr = o.rows || 10;
    for (let k = 1; k <= nr; k++) { const t = Math.pow(k / nr, 2.2), y = hz + (bottom - hz) * t; s += `<line x1="0" y1="${y}" x2="${W}" y2="${y}"/>`; }
    return add(svg, `<g stroke="${color}" stroke-width="${n}" fill="none">${s}</g>`);
  }
  function globe(svg, o) {
    const { cx, cy, r } = o, color = o.color || '#fff', n = o.stroke || 2.5; let s = `<circle cx="${cx}" cy="${cy}" r="${r}"/>`;
    for (let i = 1; i < (o.meridians || 6); i++) { const rx = r * Math.abs(Math.cos(i * Math.PI / (o.meridians || 6))); s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${r}"/>`; }
    for (let j = 1; j < (o.parallels || 6); j++) { const y = -r + 2 * r * j / (o.parallels || 6), rx = Math.sqrt(r * r - y * y); s += `<ellipse cx="${cx}" cy="${cy + y}" rx="${rx}" ry="${rx * 0.18}"/>`; }
    return add(svg, `<g stroke="${color}" stroke-width="${n}" fill="none">${s}</g>`);
  }
  function star(svg, o) {
    const { x, y, r } = o, e = r * (o.waist ?? 0.16);
    return add(svg, `<path d="M${x} ${y - r} C${x + e} ${y - e} ${x + e} ${y - e} ${x + r} ${y} C${x + e} ${y + e} ${x + e} ${y + e} ${x} ${y + r} C${x - e} ${y + e} ${x - e} ${y + e} ${x - r} ${y} C${x - e} ${y - e} ${x - e} ${y - e} ${x} ${y - r} Z" fill="${o.color || '#fff'}"/>`);
  }
  function hud(svg, o) {
    const { x, y, w, h } = o, g = o.corner || 30, color = o.color || '#fff', n = o.stroke || 3;
    const d = `M${x} ${y + g} V${y} H${x + g} M${x + w - g} ${y} H${x + w} V${y + g} M${x + w} ${y + h - g} V${y + h} H${x + w - g} M${x + g} ${y + h} H${x} V${y + h - g}`;
    return add(svg, `<path d="${d}" stroke="${color}" stroke-width="${n}" fill="none"/>`);
  }
  window.Acid = { chrome, grid, globe, star, hud };
})();
