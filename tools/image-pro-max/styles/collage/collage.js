/* Style collage: CSS and drawing code in one file. Load with <script src="{{STYLES}}/collage/collage.js"></script>. */
(function () {
  const s = document.createElement('style');
  s.textContent = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..600;1,9..144,300..600&family=Google+Sans+Code:wght@300..800&display=block');
/* Collage style (knowledge: styles/collage/notes.md). Paper scraps and cut-out UI pieces glued over each other, tilted a few
   degrees, torn edges, tape, letters cut from many sources. Use: <main class="frame" data-style="collage" style="--size-m:…; --size-s:…">,
   each piece is a .cl-piece placed absolutely (left/top/width/height, --tilt), load {{STYLES}}/collage/collage.js. */
[data-style="collage"] {
  --m: calc(min(var(--width), var(--height)) / 14);
  --bg-cl: var(--primary);
  background: var(--bg-cl);
  color: var(--ink);
  padding: var(--m);
  position: relative;
  overflow: hidden;
}
.cl-piece { position: absolute; transform: rotate(var(--tilt, 0deg)); background: #fff; }
.cl-piece > * { position: relative; }
.cl-sticker { border: 10px solid #fff; }          /* sticker-like piece: thick white border */
.cl-tape { position: absolute; background: var(--light); height: 40px; transform: rotate(var(--tilt, 0deg)); z-index: 5; }
.cl-staple { position: absolute; width: 46px; height: 8px; background: var(--ink); transform: rotate(var(--tilt, 0deg)); z-index: 6; }
.cl-title { position: relative; font-size: var(--size-m); font-weight: 600; line-height: 1.12; letter-spacing: -0.01em; }
.cl-small { position: relative; font-size: var(--size-s); font-weight: 450; line-height: 1.3; }
.cl-cut { display: inline-flex; flex-wrap: wrap; gap: 6px 4px; align-items: center; }
.cl-cut > .word { display: inline-flex; gap: 4px; white-space: nowrap; }
.cl-cut .word > span { display: inline-block; padding: 0.04em 0.12em 0.1em; line-height: 1.15; }
.cl-cut > .gap { width: 0.3em; padding: 0; }
.cl-logo { position: absolute; background: #fff; padding: 14px 22px; transform: rotate(var(--tilt, 0deg)); }
.cl-logo img { height: 40px; display: block; }
`;
  const l = [...document.querySelectorAll('link[rel=stylesheet]')].pop();
  if (l) l.after(s); else document.head.prepend(s);
})();

// Collage: runs once fonts are loaded.
// [data-tear="t r b l"]  tear the named edges (random jagged clip-path); data-tear-depth: how deep the tear goes (default 9).
// .cl-tape               tape strip, jagged at both ends.
// .cl-cut[data-text]     ransom-note letters: each character its own scrap, color and typeface, slightly tilted. data-seed changes the cut.
// [data-lines]           ruled paper: data-lines="line spacing", data-lines-color (no red margin line: use brand colors).
(function () {
  function random(seed) { let a = seed >>> 0 || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function tear(el, r) {
    const w = el.offsetWidth, h = el.offsetHeight, edges = (el.dataset.tear || '').split(/\s+/), d = +(el.dataset.tearDepth || 9), p = [];
    const side = (x0, y0, x1, y1, on, nx, ny) => {
      const len = Math.hypot(x1 - x0, y1 - y0), n = on ? Math.max(2, Math.round(len / 14)) : 1;
      for (let i = 0; i < n; i++) { const t = i / n, s = on ? r() * d : 0; p.push([x0 + (x1 - x0) * t + nx * s, y0 + (y1 - y0) * t + ny * s]); }
    };
    side(0, 0, w, 0, edges.includes('t'), 0, 1); side(w, 0, w, h, edges.includes('r'), -1, 0);
    side(w, h, 0, h, edges.includes('b'), 0, -1); side(0, h, 0, 0, edges.includes('l'), 1, 0);
    el.style.clipPath = `polygon(${p.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`;
  }
  function tape(el, r) {
    const w = el.offsetWidth, h = el.offsetHeight, p = [];
    for (let i = 0; i <= 6; i++) p.push([r() * 6, h * i / 6]);
    const q = []; for (let i = 6; i >= 0; i--) q.push([w - r() * 6, h * i / 6]);
    el.style.clipPath = `polygon(${[...p.reverse(), ...q.reverse()].map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`;
  }
  const TYPES = [
    { ff: "'Google Sans Flex'", fw: 700, fs: '100%' }, { ff: "'Google Sans Flex'", fw: 500, fs: '60%' },
    { ff: "'Google Sans Flex'", fw: 800, fs: '140%' }, { ff: "'Fraunces'", fw: 600, fs: '100%' },
    { ff: "'Fraunces'", fw: 400, fs: '100%', it: 1 }, { ff: "'Google Sans Code'", fw: 500, fs: '100%' }];
  // [scrap background, letter color]; data-colors picks pairs by index
  const COLORS = [['#fff', 'var(--ink)'], ['var(--accent)', 'var(--on-accent)'], ['var(--ink)', '#fff'], ['var(--light)', 'var(--primary)'], ['var(--dark)', 'var(--accent)'], ['#fff', 'var(--primary)']];
  function cut(el, r) {
    const s = el.dataset.text, pick = el.dataset.colors ? el.dataset.colors.split(',').map(Number) : COLORS.map((_, i) => i);
    el.textContent = '';
    // keep each word on one line: the characters of a word share one group that does not wrap
    s.split(' ').forEach((word, j) => {
      if (j) { const c = document.createElement('span'); c.className = 'gap'; el.appendChild(c); }
      const group = document.createElement('span'); group.className = 'word'; el.appendChild(group);
      [...word].forEach(c => {
        const sp = document.createElement('span');
        const k = TYPES[Math.floor(r() * TYPES.length)], m = COLORS[pick[Math.floor(r() * pick.length)]];
        sp.textContent = c;
        Object.assign(sp.style, { fontFamily: k.ff, fontWeight: k.fw, fontStretch: k.fs, fontStyle: k.it ? 'italic' : 'normal', background: m[0], color: m[1], transform: `rotate(${((r() * 2 - 1) * 5).toFixed(1)}deg) translateY(${((r() * 2 - 1) * 4).toFixed(1)}px)` });
        group.appendChild(sp);
      });
    });
  }
  function lines(el) {
    const gap = +el.dataset.lines || 34, svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), h = el.offsetHeight, w = el.offsetWidth;
    svg.setAttribute('width', w); svg.setAttribute('height', h);
    Object.assign(svg.style, { position: 'absolute', left: 0, top: 0 });
    for (let y = gap; y < h; y += gap) svg.insertAdjacentHTML('beforeend', `<rect x="0" y="${y}" width="${w}" height="2" fill="${el.dataset.linesColor || 'var(--primary)'}"/>`);
    el.prepend(svg);
  }
  async function run() {
    await Promise.all(['600 40px Fraunces', 'italic 400 40px Fraunces', "500 40px 'Google Sans Code'"].map(f => document.fonts.load(f).catch(() => 0)));
    const r = random(+(document.querySelector('[data-seed]')?.dataset.seed || 5));
    document.querySelectorAll('[data-lines]').forEach(lines);
    document.querySelectorAll('.cl-cut[data-text]').forEach(e => cut(e, r));
    document.querySelectorAll('[data-tear]').forEach(e => tear(e, r));
    document.querySelectorAll('.cl-tape').forEach(e => tape(e, r));
  }
  document.fonts.ready.then(run);
})();
