/* Style swiss-punk: CSS and drawing code in one file. Load with <script src="{{STYLES}}/swiss-punk/swiss-punk.js"></script>. */
(function () {
  const s = document.createElement('style');
  s.textContent = `
/* Style Swiss-punk (notes: styles/swiss-punk/notes.md). The Swiss grid, broken: text set in steps, very wide letter-spacing,
   thick and thin solid bars, a giant character cut off at the edge, small vertical text, layers of text overlapping. Use:
   <main class="frame" data-style="swiss-punk" style="--size-m:…; --size-s:…">; load {{STYLES}}/swiss-punk/swiss-punk.js if you use [data-step]. */
[data-style="swiss-punk"] {
  --m: calc(min(var(--width), var(--height)) / 16);
  --bg-sp: var(--accent);
  --fg-sp: var(--on-accent);   /* text and bars; change it together with --bg-sp (e.g. var(--on-primary) on the primary) */
  /* giant character: white behind dark text, black behind white text, so the main line stays readable where it crosses it */
  --giant-sp: rgb(from var(--fg-sp) calc(255 * round(nearest, 1 - g / 255)) calc(255 * round(nearest, 1 - g / 255)) calc(255 * round(nearest, 1 - g / 255)));
  background: var(--bg-sp);
  color: var(--fg-sp);
  padding: var(--m);
  position: relative;
  overflow: hidden;
}
[data-style="swiss-punk"] > * { position: absolute; }
.sp-main { font-size: var(--size-m); font-weight: 700; line-height: 0.98; letter-spacing: -0.03em; white-space: nowrap; }
.sp-giant { color: var(--giant-sp); font-weight: 800; line-height: 0.8; letter-spacing: -0.05em; white-space: nowrap; }
.sp-wide { font-size: var(--size-s); font-weight: 600; letter-spacing: 0.42em; text-transform: uppercase; white-space: nowrap; }
.sp-small { font-size: var(--size-s); font-weight: 450; line-height: 1.3; }
.sp-vertical { font-size: var(--size-s); font-weight: 600; letter-spacing: 0.2em; text-transform: uppercase; white-space: nowrap; transform: rotate(-90deg); transform-origin: left top; }
.sp-bar { background: var(--fg-sp); }
.sp-steps > * { display: block; width: max-content; }
.sp-logo { height: 42px; display: block; }
.sp-logo-box { background: #fff; padding: 14px 22px; }
.sp-logo-box img { height: 38px; display: block; }
`;
  const l = [...document.querySelectorAll('link[rel=stylesheet]')].pop();
  if (l) l.after(s); else document.head.prepend(s);
})();

// Swiss-punk: [data-step="n"] shifts child line i to the right by i*n pixels (a staircase); data-step-reverse="1" steps the other way.
document.querySelectorAll('[data-step]').forEach(el => {
  const n = +el.dataset.step, reverse = el.dataset.stepReverse === '1';
  [...el.children].forEach((c, i) => { c.style.marginLeft = (reverse ? (el.children.length - 1 - i) : i) * n + 'px'; });
});
