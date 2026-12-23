/* Style kinetic-type: CSS and drawing code in one file. Load with <script src="{{STYLES}}/kinetic-type/kinetic-type.js"></script>. */
(function () {
  const s = document.createElement('style');
  s.textContent = `
/* Style Kinetic type (notes: styles/kinetic-type/notes.md). Type is the main picture: stretched, repeated,
   width and weight shifting step by step, cut off at the edge. Uses the axes of Google Sans Flex (wdth 25–151, wght 1–1000, ROND).
   Use: <main class="frame" data-style="kinetic-type" style="--size-s:…">, and at the end of the page <script src="{{STYLES}}/kinetic-type/kinetic-type.js"></script>. */
[data-style="kinetic-type"] {
  --m: calc(min(var(--width), var(--height)) / 14);
  --bg-kt: var(--primary);
  background: var(--bg-kt);
  color: var(--on-primary);
  padding: var(--m);
  position: relative;
  overflow: hidden;
}
.kt-small { font-size: var(--size-s); font-weight: 450; line-height: 1.3; }
.kt-label { font-size: var(--size-s); font-weight: 600; letter-spacing: .02em; }
/* Repeated word: <div class="kt-repeat" data-word="small" data-times="7" data-wdth="25,151" data-wght="120,900"
   data-size="40,220" [data-last="win"] [data-last-color="accent"]> makes 7 lines, the axes shifting from the first line to the last. */
.kt-repeat { display: flex; flex-direction: column; line-height: .92; }
.kt-repeat > span { display: block; white-space: nowrap; letter-spacing: -0.02em; }
/* Stretched word: <div class="kt-stretch" data-width="900" [data-height="400"]> scales the word to fill the given box */
.kt-stretch { display: inline-block; white-space: nowrap; transform-origin: 0 0; line-height: 1; }
.kt-logo { height: 46px; display: block; }
`;
  const l = [...document.querySelectorAll('link[rel=stylesheet]')].pop();
  if (l) l.after(s); else document.head.prepend(s);
})();

/* Kinetic type tools. Run once fonts are loaded.
   kt-repeat: makes N lines of one word; width (wdth), weight (wght) and size shift linearly from the first value to the last;
     data-last replaces the word on the last line, data-last-color colors the last line
     (accent, primary, ink, light, white, on-primary, on-accent).
   kt-stretch: measures the word, then scales it in both directions to fill data-width × data-height (px),
     like type pulled on a photocopier. */
document.fonts.ready.then(function () {
  const COLOR = { accent: 'var(--accent)', primary: 'var(--primary)', ink: 'var(--ink)', light: 'var(--light)', white: '#fff',
    'on-primary': 'var(--on-primary)', 'on-accent': 'var(--on-accent)' };
  const pair = (s, a) => (s || a).split(',').map(Number);
  for (const h of document.querySelectorAll('.kt-repeat')) {
    const n = +(h.dataset.times || 6), w = pair(h.dataset.wdth, '100,100'), g = pair(h.dataset.wght, '400,400'), z = pair(h.dataset.size, '60,60');
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 1 : i / (n - 1), s = document.createElement('span');
      s.textContent = i === n - 1 && h.dataset.last ? h.dataset.last : h.dataset.word;
      s.style.fontStretch = (w[0] + (w[1] - w[0]) * t) + '%';
      s.style.fontWeight = Math.round(g[0] + (g[1] - g[0]) * t);
      s.style.fontSize = (z[0] + (z[1] - z[0]) * t) + 'px';
      if (i === n - 1 && h.dataset.lastColor) s.style.color = COLOR[h.dataset.lastColor];
      h.appendChild(s);
    }
  }
  for (const h of document.querySelectorAll('.kt-stretch')) {
    const r = h.getBoundingClientRect(), W = +h.dataset.width || r.width, H = +h.dataset.height || r.height;
    h.style.transform = `scale(${W / r.width}, ${H / r.height})`;
    h.style.width = r.width + 'px'; h.style.height = r.height + 'px';
    const o = h.parentElement; if (o && o.classList.contains('kt-stretch-box')) { o.style.width = W + 'px'; o.style.height = H + 'px'; }
  }
});
