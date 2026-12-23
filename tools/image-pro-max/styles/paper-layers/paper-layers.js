/* Style paper-layers: CSS and drawing code in one file. Load with <script src="{{STYLES}}/paper-layers/paper-layers.js"></script>. */
(function () {
  const s = document.createElement('style');
  s.textContent = `
/* Paper layers style (knowledge: styles/paper-layers/notes.md). Sheets of paper cut in curves and stacked, each layer one shade,
   each layer casting a solid shadow on the one below, which gives depth. Use: <main class="frame" data-style="paper-layers" style="…">,
   <svg class="pl-art" viewBox="0 0 W H">, load {{STYLES}}/paper-layers/paper-layers.js, then call Paper.*. */
[data-style="paper-layers"] {
  --m: calc(min(var(--width), var(--height)) / 14);
  /* shade scale of the primary color, light to dark */
  --s1: color-mix(in srgb, var(--primary) 18%, #fff);
  --s2: color-mix(in srgb, var(--primary) 38%, #fff);
  --s3: color-mix(in srgb, var(--primary) 62%, #fff);
  --s4: var(--primary);
  --s5: color-mix(in srgb, var(--primary) 62%, var(--dark));
  --s6: color-mix(in srgb, var(--primary) 30%, var(--dark));
  --s7: var(--dark);
  --bg-pl: var(--s1);
  background: var(--bg-pl);
  color: var(--ink);
  padding: var(--m);
  position: relative;
  overflow: hidden;
}
.pl-art { position: absolute; display: block; left: 0; top: 0; width: 100%; height: 100%; }
.pl-title { position: relative; font-size: var(--size-m); font-weight: 600; line-height: 1.06; letter-spacing: -0.02em; }
.pl-small { position: relative; font-size: var(--size-s); font-weight: 450; line-height: 1.3; }
.pl-logo { position: relative; height: 44px; display: block; }
.pl-logo-box { position: relative; background: #fff; padding: 14px 22px; border-radius: 999px; display: inline-block; }
.pl-logo-box img { height: 40px; display: block; }
`;
  const l = [...document.querySelectorAll('link[rel=stylesheet]')].pop();
  if (l) l.after(s); else document.head.prepend(s);
})();

// Paper layers. Each layer is a path; draw from the far layer to the near one, the near layer casts a solid shadow on the far one.
// Paper.stack(svg, [{d, color, shadow}], {dx, dy})  draws the layers in order; shadow: color of the shadow (default var(--s7));
//                                                  shadow: false for none; dx, dy: shadow offset.
// Paper.wave({x0, x1, y, amp, period, phase, bottom, extra})  path of one band of hills/waves: wavy top edge, filled down to `bottom`.
// Paper.frame(x, y, w, h, r, hole)  path of a rounded rectangle with a hole in it (hole: [x, y, w, h, r]) for stacked window frames.
// Paper.rect(x, y, w, h, r)  path of a rounded rectangle.
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  function stack(svg, layers, o = {}) {
    const dx = o.dx ?? 6, dy = o.dy ?? 10, g = document.createElementNS(NS, 'g');
    layers.forEach(l => {
      if (l.shadow !== false) {
        const b = document.createElementNS(NS, 'path');
        b.setAttribute('d', l.d); b.setAttribute('fill', l.shadow || 'var(--s7)'); b.setAttribute('fill-rule', 'evenodd');
        b.setAttribute('transform', `translate(${l.dx ?? dx} ${l.dy ?? dy})`); g.appendChild(b);
      }
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', l.d); p.setAttribute('fill', l.color); p.setAttribute('fill-rule', 'evenodd'); g.appendChild(p);
    });
    svg.appendChild(g); return g;
  }
  function wave({ x0 = -20, x1 = 1100, y, amp = 30, period = 400, phase = 0, bottom = 2000, step = 10, extra }) {
    let d = `M${x0} ${bottom} L${x0} ${y}`;
    for (let x = x0; x <= x1; x += step) {
      const t = (x / period) * Math.PI * 2 + phase;
      const v = y - amp * (Math.sin(t) * 0.7 + Math.sin(t * 2.3 + 1.1) * 0.3) - (extra ? extra(x) : 0);
      d += ` L${x.toFixed(1)} ${v.toFixed(1)}`;
    }
    return d + ` L${x1} ${bottom} Z`;
  }
  const rect = (x, y, w, h, r) => `M${x + r} ${y} H${x + w - r} A${r} ${r} 0 0 1 ${x + w} ${y + r} V${y + h - r} A${r} ${r} 0 0 1 ${x + w - r} ${y + h} H${x + r} A${r} ${r} 0 0 1 ${x} ${y + h - r} V${y + r} A${r} ${r} 0 0 1 ${x + r} ${y} Z`;
  function frame(x, y, w, h, r, hole) { return rect(x, y, w, h, r) + (hole ? ' ' + rect(...hole) : ''); }
  window.Paper = { stack, wave, frame, rect };
})();
