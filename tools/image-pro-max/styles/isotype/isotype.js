/* Style isotype: CSS and drawing code in one file. Load with <script src="{{STYLES}}/isotype/isotype.js"></script>. */
(function () {
  const s = document.createElement('style');
  s.textContent = `
/* Style Isotype (knowledge: styles/isotype/notes.md). Counting pictures in the manner of Neurath and Arntz: each figure
   stands for a fixed amount; more means more figures, never a bigger figure. Flat one-color figures, labels on the left.
   Use: <main class="frame" data-style="isotype" style="--size-m:…; --size-s:…">, and at the end of the page
   <script src="{{STYLES}}/isotype/isotype.js"></script>. */
[data-style="isotype"] {
  --m: calc(min(var(--width), var(--height)) / 14);
  --bg-is: var(--primary);
  background: var(--bg-is);
  color: var(--on-primary);
  padding: var(--m);
  position: relative;
  overflow: hidden;
}
/* The big number that goes with the counting figures */
.is-number { font-size: var(--size-m); font-weight: 450; line-height: .95; letter-spacing: -0.04em; }
/* White box for the color logo on an accent background */
.is-logo-box { background: #fff; border-radius: 999px; padding: 18px 28px; display: inline-flex; }
.is-logo-box img { height: 40px; display: block; }
.is-title { font-size: var(--size-m); font-weight: 500; line-height: 1.08; letter-spacing: -0.015em; }
.is-small { font-size: var(--size-s); font-weight: 400; line-height: 1.3; }
.is-label { font-size: var(--size-s); font-weight: 600; line-height: 1.15; }
/* Counting table: label column on the left, figure column on the right */
.is-table { display: grid; grid-template-columns: auto 1fr; column-gap: 40px; row-gap: 30px; align-items: center; }
/* One row of figures: <div class="is-row" data-figure="calendar" data-count="4" [data-extra="4"] [data-color="primary"] style="--fig:70px">.
   A fractional data-count cuts the last figure to the fraction. data-extra: number of faded figures (the part that may
   be added, when the amount is a range). */
.is-row { display: flex; flex-wrap: wrap; gap: var(--gap, 10px); align-items: flex-end; color: var(--on-primary); }
.is-row[data-color="primary"] { color: var(--primary); }
.is-row[data-color="ink"] { color: var(--ink); }
.is-row[data-color="accent"] { color: var(--accent); }
/* Faded: same color, lighter, for the group that is the baseline (before, the old way) so the strong color is kept for the point */
.is-row[data-faded] .is-figure, .is-figure.faded { opacity: var(--faded-opacity, .3); color: var(--faded-color, currentColor); }
.is-figure { width: var(--fig, 64px); height: var(--fig, 64px); display: block; flex: none; }
.is-legend { display: flex; align-items: center; gap: 14px; }
.is-legend .is-figure { --fig: 40px; }
`;
  const l = [...document.querySelectorAll('link[rel=stylesheet]')].pop();
  if (l) l.after(s); else document.head.prepend(s);
})();

/* Counting figures for the Isotype style. Flat, front view, no perspective, drawn in a 100×100 box.
   <div class="is-row" data-figure="NAME" data-count="N" [data-extra="M"]> makes N solid figures (a fraction cuts the
   last one) and M faded figures. data-total="T": draws T boxes, the first N solid, the rest faded (for "how many are
   left out of the total"). <span class="is-single" data-figure="NAME"></span> makes exactly one figure (for a legend).
   Figures: person, calendar, clock, money, paper, computer. To add one, add a path to FIGURES; use fill-rule evenodd
   to cut holes. */
(function () {
  const circle = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const rect = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`;
  const FIGURES = {
    person: circle(50, 17, 15) + 'M27 37H73C79 37 82 41 82 47V68H70V100H55V74H45V100H30V68H18V47C18 41 21 37 27 37Z',
    calendar: rect(10, 16, 80, 78) + rect(20, 44, 16, 14) + rect(42, 44, 16, 14) + rect(64, 44, 16, 14) + rect(20, 68, 16, 14) + rect(42, 68, 16, 14) + rect(64, 68, 16, 14) + rect(25, 4, 10, 20) + rect(65, 4, 10, 20),
    clock: circle(50, 56, 43) + 'M45 26H55V52L71 62L66 70L45 58Z' + rect(41, 0, 18, 10) + rect(46, 8, 8, 6),
    money: rect(4, 24, 92, 52) + circle(50, 50, 13) + rect(12, 32, 10, 8) + rect(78, 60, 10, 8),
    paper: 'M18 4H62L84 26V96H18Z' + rect(28, 40, 46, 7) + rect(28, 56, 46, 7) + rect(28, 72, 30, 7),
    computer: rect(4, 12, 92, 66) + rect(13, 21, 74, 48) + 'M40 78H60V88H74V96H26V88H40Z',
  };
  const NS = 'http://www.w3.org/2000/svg';
  // Flat figures (a banknote) use only the middle band of the 100×100 box, so there is no empty space above and below
  const BAND = { money: [20, 60] };
  const draw = (name, part, faded) => {
    const s = document.createElementNS(NS, 'svg'), [y0, height] = BAND[name] || [0, 100];
    s.setAttribute('viewBox', `0 ${y0} ${100 * part} ${height}`);
    s.setAttribute('class', 'is-figure' + (faded ? ' faded' : ''));
    if (part < 1) s.style.width = `calc(var(--fig, 64px) * ${part})`;
    if (height < 100) s.style.height = `calc(var(--fig, 64px) * ${height / 100})`;
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', FIGURES[name]); p.setAttribute('fill', 'currentColor'); p.setAttribute('fill-rule', 'evenodd');
    s.appendChild(p); return s;
  };
  // Half-solid, half-faded figure: the solid part by the fraction, the rest faded, stacked in the same box
  const split = (name, part) => {
    const o = document.createElement('span'); o.style.cssText = 'position:relative;display:block;flex:none;width:var(--fig,64px);height:var(--fig,64px)';
    const a = draw(name, 1, true), b = draw(name, part); a.style.position = b.style.position = 'absolute'; a.style.left = b.style.left = '0';
    o.append(a, b); return o;
  };
  for (const row of document.querySelectorAll('.is-row[data-figure]')) {
    const name = row.dataset.figure, count = +row.dataset.count || 0, extra = +row.dataset.extra || 0, total = +row.dataset.total || 0;
    const whole = Math.floor(count + 1e-9), frac = count - whole;
    for (let i = 0; i < whole; i++) row.appendChild(draw(name, 1));
    if (frac > 0.02) row.appendChild(total ? split(name, frac) : draw(name, frac));
    for (let i = 0; i < extra; i++) row.appendChild(draw(name, 1, true));
    if (total) for (let i = Math.ceil(count - 1e-9); i < total; i++) row.appendChild(draw(name, 1, true));
  }
  for (const h of document.querySelectorAll('.is-single[data-figure]')) { const s = draw(h.dataset.figure, 1, h.dataset.faded === '1'); if (h.getAttribute('style')) s.setAttribute('style', h.getAttribute('style')); h.replaceWith(s); }
})();
