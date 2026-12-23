/* Style mid-century: CSS and drawing code in one file. Load with <script src="{{STYLES}}/mid-century/mid-century.js"></script>. */
(function () {
  const s = document.createElement('style');
  s.textContent = `
/* Style Friendly mid-century (knowledge: styles/mid-century/notes.md). Cut-paper shapes with slightly uneven edges,
   characters built from simple shapes, a warm background color, rounded type.
   Use: <main class="frame" data-style="mid-century" style="--size-m:…; --size-s:…">, the drawing inside
   <svg class="mc-cut">, and at the end of the page <script src="{{STYLES}}/mid-century/mid-century.js"></script>. */
[data-style="mid-century"] {
  --m: calc(min(var(--width), var(--height)) / 13);
  --bg-mc: var(--accent);
  background: var(--bg-mc);
  color: var(--on-accent);
  padding: var(--m);
  position: relative;
  overflow: hidden;
  font-variation-settings: 'ROND' 100;
}
.mc-title { font-size: var(--size-m); font-weight: 560; line-height: 1.04; letter-spacing: -0.02em; font-variation-settings: 'ROND' 100; }
.mc-small { font-size: var(--size-s); font-weight: 450; line-height: 1.3; font-variation-settings: 'ROND' 100; }
.mc-cut { display: block; overflow: visible; }
/* Rounded white sticker holding the logo (the logo sits only on white) */
.mc-sticker { background: #fff; border-radius: 999px; display: flex; align-items: center; justify-content: center; padding: 26px 40px; }
.mc-sticker img { height: 54px; width: auto; display: block; }
`;
  const l = [...document.querySelectorAll('link[rel=stylesheet]')].pop();
  if (l) l.after(s); else document.head.prepend(s);
})();

/* Paper cutter for the Mid-century style. Every shape with a data-cut attribute inside <svg class="mc-cut"> is redrawn
   with slightly uneven edges, as if cut with scissors: data-cut="2" is the amount of wobble in viewBox units (0 = leave
   as is). Change data-seed on main for a different wobble. Shapes without data-cut keep a clean edge (small dots, eyes).
   TEXTURE: add data-pattern="stripes" (diagonal stripes) or data-pattern="dots" to lay a pattern over the shape,
   data-pattern-color="ink|light|primary|accent|white" sets the pattern color (default ink). */
document.fonts.ready.then(function () {
  const main = document.querySelector('[data-style="mid-century"]');
  if (!main) return;
  const NS = 'http://www.w3.org/2000/svg';
  let seed = +(main.dataset.seed || 3) * 7919 + 1;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const el of main.querySelectorAll('svg.mc-cut [data-cut]')) {
    const amp = +el.dataset.cut; if (!amp || !el.getTotalLength) continue;
    const L = el.getTotalLength(), n = Math.max(28, Math.round(L / 7));
    const k1 = 2 + Math.floor(rnd() * 3), k2 = 5 + Math.floor(rnd() * 4), p1 = rnd() * 6.28, p2 = rnd() * 6.28;
    const d = [];
    for (let i = 0; i < n; i++) {
      const t = i / n * L, a = el.getPointAtLength(t), b = el.getPointAtLength(Math.min(t + 0.5, L));
      let nx = -(b.y - a.y), ny = b.x - a.x; const m = Math.hypot(nx, ny) || 1; nx /= m; ny /= m;
      const u = i / n * 6.2832, off = amp * (0.6 * Math.sin(u * k1 + p1) + 0.4 * Math.sin(u * k2 + p2) + (rnd() - .5) * .35);
      d.push(`${i ? 'L' : 'M'}${(a.x + nx * off).toFixed(1)} ${(a.y + ny * off).toFixed(1)}`);
    }
    const p = document.createElementNS(NS, 'path');
    for (const at of el.attributes) if (!['d', 'x', 'y', 'width', 'height', 'rx', 'ry', 'cx', 'cy', 'r', 'points', 'data-cut'].includes(at.name)) p.setAttribute(at.name, at.value);
    p.setAttribute('d', d.join('') + 'Z');
    el.replaceWith(p);
  }
  // Stripe and dot patterns laid over shapes, like pre-printed patterned paper that was cut out
  const COLORS = { ink: 'var(--ink)', light: 'var(--light)', primary: 'var(--primary)', accent: 'var(--accent)', white: '#fff' };
  for (const svg of main.querySelectorAll('svg.mc-cut')) {
    const marked = svg.querySelectorAll('[data-pattern]'); if (!marked.length) continue;
    const defs = svg.querySelector('defs') || svg.insertBefore(document.createElementNS(NS, 'defs'), svg.firstChild);
    for (const h of marked) {
      const kind = h.dataset.pattern, color = h.dataset.patternColor || 'ink', id = `mc-${kind}-${color}`;
      if (!svg.querySelector('#' + id)) {
        const pt = document.createElementNS(NS, 'pattern');
        pt.setAttribute('id', id); pt.setAttribute('patternUnits', 'userSpaceOnUse');
        pt.setAttribute('width', 18); pt.setAttribute('height', 18);
        if (kind === 'stripes') pt.setAttribute('patternTransform', 'rotate(45)');
        pt.innerHTML = kind === 'stripes' ? `<rect width="6" height="18" fill="${COLORS[color]}"/>` : `<circle cx="9" cy="9" r="3.2" fill="${COLORS[color]}"/>`;
        defs.appendChild(pt);
      }
      const c = h.cloneNode(); c.removeAttribute('data-pattern'); c.setAttribute('fill', `url(#${id})`); c.removeAttribute('stroke');
      h.after(c);
    }
  }
});
