/* Style neo-brutalism: CSS and drawing code in one file. Load with <script src="{{STYLES}}/neo-brutalism/neo-brutalism.js"></script>. */
(function () {
  const s = document.createElement('style');
  s.textContent = `
/* Neo-brutalism style (knowledge: styles/neo-brutalism/notes.md). Thick ink outlines, hard offset shadows with no blur,
   bright flat colors, big block type, shapes slightly rotated as if stuck on by hand. The hard offset shadow is the core of the style.
   Use: <main class="frame" data-style="neo-brutalism" style="--size-m:…; --size-s:…">, shapes in <svg class="nb-art">,
   and at the end of the page <script src="{{STYLES}}/neo-brutalism/neo-brutalism.js"></script>. */
[data-style="neo-brutalism"] {
  --m: calc(min(var(--width), var(--height)) / 14);
  --border: 7px;
  --offset: 14px;
  --bg-nb: var(--accent);
  background: var(--bg-nb);
  color: var(--on-accent);
  padding: var(--m);
  position: relative;
  overflow: hidden;
}
.nb-art { position: absolute; left: 0; top: 0; width: 100%; height: 100%; overflow: visible; }
/* Block type: wide, bold, tight lines */
.nb-block { font-stretch: 112%; font-weight: 760; line-height: 1.05; letter-spacing: -0.02em; text-transform: uppercase; }
.nb-small { font-size: var(--size-s); font-weight: 520; line-height: 1.3; }
/* Label: text in a thick-outlined box with a hard shadow */
.nb-label { position: absolute; display: inline-block; background: #fff; color: var(--ink); border: var(--border) solid var(--ink); box-shadow: var(--offset) var(--offset) 0 var(--ink); padding: .18em .4em .12em; }
.nb-label.primary { background: var(--primary); color: var(--on-primary); }
.nb-label.accent { background: var(--accent); color: var(--on-accent); }
.nb-label.light { background: var(--light); }
.nb-logo { position: absolute; background: #fff; border: var(--border) solid var(--ink); box-shadow: var(--offset) var(--offset) 0 var(--ink); padding: 18px 26px; }
.nb-logo img { height: 46px; display: block; }
`;
  const l = [...document.querySelectorAll('link[rel=stylesheet]')].pop();
  if (l) l.after(s); else document.head.prepend(s);
})();

/* Hard shadows for SVG shapes in the Neo-brutalism style. Every shape with data-shadow inside <svg class="nb-art"> gets an
   ink-colored copy offset down and to the right (data-shadow="14" is the offset, default 14) placed right behind it, and a
   thick ink outline (data-border changes its width, default 7). Shapes without data-shadow stay as they are. */
document.fonts.ready.then(function () {
  for (const h of document.querySelectorAll('svg.nb-art [data-shadow]')) {
    const d = +(h.dataset.shadow || 14), v = +(h.dataset.border || 7);
    const b = h.cloneNode(true); b.removeAttribute('data-shadow');
    b.setAttribute('fill', 'var(--ink)'); b.setAttribute('stroke', 'var(--ink)'); b.setAttribute('stroke-width', v);
    const t = h.getAttribute('transform') || '';
    b.setAttribute('transform', `translate(${d} ${d}) ${t}`);
    h.parentNode.insertBefore(b, h);
    h.setAttribute('stroke', 'var(--ink)'); h.setAttribute('stroke-width', v); h.setAttribute('stroke-linejoin', 'round');
  }
});
