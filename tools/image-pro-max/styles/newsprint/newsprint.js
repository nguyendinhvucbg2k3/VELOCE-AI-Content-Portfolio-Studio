/* Style newsprint: CSS and drawing code in one file. Load with <script src="{{STYLES}}/newsprint/newsprint.js"></script>. */
(function () {
  const s = document.createElement('style');
  s.textContent = `
/* Newsprint style (knowledge: styles/newsprint/notes.md). Grey, slightly yellowed newsprint, black ink, a colored nameplate band,
   condensed bold sans headlines, coarse halftone pictures, dense ruled columns, a paper fold.
   Use: <main class="frame" data-style="newsprint" style="--size-m:…; --size-s:…">, and at the end of the page add
   <script src="{{STYLES}}/newsprint/newsprint.js"></script> for paper grain, the fold and halftone pictures. */
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..700;1,9..144,300..700&display=block');

[data-style="newsprint"] {
  --m: calc(min(var(--width), var(--height)) / 16);
  /* Newsprint: the light color pushed a little toward the accent, then greyed, mixed from the brand colors */
  --paper: color-mix(in srgb, color-mix(in srgb, var(--light) 84%, var(--accent) 16%) 92%, var(--ink) 8%);
  --np-ink: var(--ink);
  background: var(--paper);
  color: var(--np-ink);
  padding: var(--m);
  position: relative;
  overflow: hidden;
}
/* Headline: condensed sans, bold, tight lines */
.np-headline { font-size: var(--size-m); font-stretch: 62%; font-weight: 700; line-height: .98; letter-spacing: -0.01em; }
/* Nameplate band: primary background, condensed text */
.np-band { background: var(--primary); color: var(--on-primary); display: flex; align-items: center; justify-content: space-between; }
.np-name { font-stretch: 58%; font-weight: 800; letter-spacing: -0.01em; line-height: .9; }
/* Dateline */
.np-dateline { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid var(--np-ink); padding: 8px 0; }
.np-deck { font-family: 'Fraunces', serif; font-variation-settings: 'opsz' 24; font-weight: 500; line-height: 1.22; }
.np-label { font-size: var(--size-s); font-stretch: 80%; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; }
.np-small { font-size: var(--size-s); font-weight: 400; line-height: 1.3; }
/* Text columns: serif, ragged right (justified narrow columns open up rivers, especially in Vietnamese), a rule between columns */
.np-columns { font-family: 'Fraunces', serif; font-variation-settings: 'opsz' 12; font-size: var(--size-s); line-height: 1.28; text-align: left; column-gap: 28px; column-rule: 1px solid var(--np-ink); }
.np-columns p { margin: 0; }
.np-columns p + p { text-indent: 1em; }
.np-rule { border: 0; border-top: 1px solid var(--np-ink); margin: 0; }
.np-rule.thick { border-top-width: 5px; }
/* Primary used as a text color (labels, kickers): newsprint.js sets --np-primary-text to ink when the primary is too light to read on the paper */
.np-primary { color: var(--np-primary-text, var(--primary)); }
/* White box (ad box, logo box): the logo sits on white */
.np-box { background: #fff; border: 2px solid var(--np-ink); }
/* Halftone picture: <svg class="np-halftone" viewBox=… data-pitch="16" [data-angle="45"]><g class="source">shapes with data-tone="0..1" [data-ink="primary"]</g></svg> */
.np-halftone { display: block; width: 100%; height: auto; }
`;
  const l = [...document.querySelectorAll('link[rel=stylesheet]')].pop();
  if (l) l.after(s); else document.head.prepend(s);
})();

/* Printer for the Newsprint style.
   HALFTONE PICTURE: <svg class="np-halftone" viewBox="…" data-pitch="16" [data-angle="45"]> with a <g class="source"> holding shapes
     (rect, circle, path…) that carry data-tone="0..1" (how dark) and optionally data-ink="primary". newsprint.js replaces the
     shapes with a grid of round dots: big dots where it is dark, small dots where it is light, like a picture printed on
     newsprint. Later shapes cover earlier ones.
     data-pitch: dot spacing in viewBox units (bigger is coarser).
   PAPER: adds tiny ink grain and a horizontal fold on its own (no fold: data-fold="none" on main).
   TEXT IN THE PRIMARY: class "np-primary"; it turns to ink when the primary is too light to read on the paper. */
document.fonts.ready.then(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const main = document.querySelector('[data-style="newsprint"]');
  if (!main) return;
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const a in attrs) e.setAttribute(a, attrs[a]); if (parent) parent.appendChild(e); return e; };
  // Primary as text: fall back to ink when the primary is too light to read on the paper
  const cs = getComputedStyle(document.documentElement);
  const lum = c => { let h = c.trim().replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&');
    const v = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255 || 0).map(x => x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4);
    return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const lp = lum(cs.getPropertyValue('--primary')), ll = lum(cs.getPropertyValue('--light'));
  if ((Math.max(lp, ll) + .05) / (Math.min(lp, ll) + .05) < 3) main.style.setProperty('--np-primary-text', 'var(--ink)');
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  for (const svg of main.querySelectorAll('svg.np-halftone')) {
    const source = svg.querySelector('.source'); if (!source) continue;
    const shapes = [...source.querySelectorAll('[data-tone]')];
    const vb = svg.viewBox.baseVal, pitch = +(svg.dataset.pitch || 16), angle = (+(svg.dataset.angle || 45)) * Math.PI / 180;
    const c = Math.cos(angle), s = Math.sin(angle), cx = vb.x + vb.width / 2, cy = vb.y + vb.height / 2, R = Math.hypot(vb.width, vb.height) / 2;
    const g = el('g', {}, svg), p = svg.createSVGPoint();
    for (let i = -R; i <= R; i += pitch) for (let j = -R; j <= R; j += pitch) {
      const x = cx + i * c - j * s, y = cy + i * s + j * c;
      if (x < vb.x || y < vb.y || x > vb.x + vb.width || y > vb.y + vb.height) continue;
      let tone = 0, ink = 'ink'; p.x = x; p.y = y;
      for (const h of shapes) if (h.isPointInFill(p)) { tone = +h.dataset.tone; ink = h.dataset.ink || 'ink'; }
      if (tone <= 0) continue;
      const r = Math.min(pitch * .5 * Math.sqrt(tone) * 1.18 * (0.88 + rnd() * .24), pitch * .62);
      el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: r.toFixed(2), fill: `var(--${ink})` }, g);
    }
    source.remove();
  }

  // Paper grain and fold, over the whole page
  const W = main.clientWidth, H = main.clientHeight, k = Math.min(W, H) / 1080;
  const over = el('svg', { width: W, height: H, style: 'position:absolute;left:0;top:0;pointer-events:none;mix-blend-mode:multiply' }, main);
  const f = el('filter', { id: 'np-grain', x: 0, y: 0, width: '100%', height: '100%' }, el('defs', {}, over));
  el('feTurbulence', { type: 'fractalNoise', baseFrequency: 0.75 / k, numOctaves: 2, seed: 4, result: 'n' }, f);
  el('feColorMatrix', { in: 'n', type: 'matrix', values: '0 0 0 0 0.07  0 0 0 0 0.07  0 0 0 0 0.09  0 0 0 -2.6 1.45' }, f);
  el('rect', { width: W, height: H, filter: 'url(#np-grain)', opacity: .5 }, over);
  if (main.dataset.fold !== 'none') {
    const y = Math.round(H * (+(main.dataset.foldY || .5)));
    el('rect', { x: 0, y: y - 1, width: W, height: 2, fill: 'var(--ink)', opacity: .1 }, over);
    el('rect', { x: 0, y: y + 1, width: W, height: 6 * k, fill: 'var(--ink)', opacity: .035 }, over);
  }
});
