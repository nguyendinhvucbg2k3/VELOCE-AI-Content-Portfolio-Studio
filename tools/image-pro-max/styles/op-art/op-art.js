/* Style op-art: CSS and drawing kit in one file. Load with <script src="{{STYLES}}/op-art/op-art.js"></script>. */
(function () {
  const s = document.createElement('style');
  s.textContent = `
/* Op-art style (knowledge: styles/op-art/notes.md). High-contrast stripes and rings whose width and position vary along
   a function, so the flat surface seems to bulge, sink or vibrate. Use: <main class="frame" data-style="op-art" style="--size-m:…; --size-s:…">,
   <svg class="op-canvas" viewBox="0 0 W H">, then call OpArt.* in the image's script (load {{STYLES}}/op-art/op-art.js). */
[data-style="op-art"] {
  --m: calc(min(var(--width), var(--height)) / 14);
  --bg-op: #fff;
  background: var(--bg-op);
  color: var(--ink);
  padding: var(--m);
  position: relative;
  overflow: hidden;
}
.op-canvas { position: absolute; display: block; }
.op-title { position: relative; font-size: var(--size-m); font-weight: 560; line-height: 1.02; letter-spacing: -0.03em; }
.op-small { position: relative; font-size: var(--size-s); font-weight: 450; line-height: 1.3; }
.op-logo { position: relative; height: 44px; display: block; }
`;
  const l = [...document.querySelectorAll('link[rel=stylesheet]')].pop();
  if (l) l.after(s); else document.head.prepend(s);
})();

/* Op-art drawing kit. Every function draws into an <svg> with a viewBox; the stripe color is o.color (a CSS string),
   the background is the svg's / frame's background.
   OpArt.stripes(svg, o)  parallel stripes. o.dir 'horizontal' | 'vertical'; o.period (distance between two stripes);
                          o.fill(u, v) share of the stripe in one period (0..1) at u along the stripe, v across it;
                          o.shift(u, v) moves the stripe across its length (viewBox units); o.step (smoothness, default 4).
   OpArt.rings(svg, o)    concentric rings around (o.cx, o.cy). o.period; o.fill(r, angle), o.shift(r, angle) as above; o.rMax.
   OpArt.bump(t)          soft bump: 1 at the center, 0 far away (for making a bulge). */
window.OpArt = (function () {
  const NS = 'http://www.w3.org/2000/svg';
  const path = (svg, d, color) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('fill', color); svg.appendChild(p); };
  const bump = (t) => (t >= 1 ? 0 : (1 - t * t) * (1 - t * t));
  const stripes = (svg, o) => {
    const v = svg.viewBox.baseVal, P = o.period || 24, b = o.step || 4, horiz = (o.dir || 'horizontal') === 'horizontal';
    const U0 = horiz ? v.x : v.y, U1 = horiz ? v.x + v.width : v.y + v.height, V0 = (horiz ? v.y : v.x) - 2 * P, V1 = (horiz ? v.y + v.height : v.x + v.width) + 2 * P;
    const fill = o.fill || (() => .5), shift = o.shift || (() => 0), xy = (u, w) => horiz ? `${u.toFixed(1)} ${w.toFixed(1)}` : `${w.toFixed(1)} ${u.toFixed(1)}`;
    let d = '';
    for (let k = V0; k < V1; k += P) {
      const top = [], bottom = [];
      for (let u = U0 - b; u <= U1 + b; u += b) { const w0 = k + shift(u, k); top.push(xy(u, w0)); bottom.push(xy(u, w0 + P * Math.max(0, Math.min(1, fill(u, k))))); }
      d += 'M' + top.join('L') + 'L' + bottom.reverse().join('L') + 'Z';
    }
    path(svg, d, o.color || 'var(--primary)');
  };
  const rings = (svg, o) => {
    const P = o.period || 24, R = o.rMax || 1500, fill = o.fill || (() => .5), shift = o.shift || (() => 0), n = o.segments || 180;
    let d = '';
    for (let r = 0; r < R; r += P) {
      const outer = [], inner = [];
      for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, r0 = Math.max(0, r + shift(r, a)), r1 = r0 + P * Math.max(0, Math.min(1, fill(r, a)));
        inner.push(`${(o.cx + Math.cos(a) * r0).toFixed(1)} ${(o.cy + Math.sin(a) * r0).toFixed(1)}`); outer.push(`${(o.cx + Math.cos(a) * r1).toFixed(1)} ${(o.cy + Math.sin(a) * r1).toFixed(1)}`); }
      d += 'M' + outer.join('L') + 'Z M' + inner.reverse().join('L') + 'Z';
    }
    const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('fill', o.color || 'var(--primary)'); p.setAttribute('fill-rule', 'evenodd'); svg.appendChild(p);
  };
  return { stripes, rings, bump };
})();
