/* Style blueprint: CSS and drawing kit in one file. Load with <script src="{{STYLES}}/blueprint/blueprint.js"></script>. */
(function () {
  const s = document.createElement('style');
  s.textContent = `
/* Blueprint style (knowledge: styles/blueprint/notes.md). Primary-color background, lines and text in white (--on-primary).
   Use: <main class="frame" data-style="blueprint" style="--size-m:…px; --size-s:…px"> and load blueprint.js at the end of body. */
@import url('https://fonts.googleapis.com/css2?family=Google+Sans+Code:wght@300..800&display=block');

[data-style="blueprint"] {
  --m: calc(min(var(--width), var(--height)) / 12);  /* default sheet margin, matches blueprint.js */
  --o: calc(var(--m) / 3);                            /* small grid cell */
  --thick: 4px;                                       /* thick line: visible edges of the object */
  --thin: 2px;                                        /* thin line: notes, dimensions, center lines, hidden lines */
  background: var(--primary);
  color: var(--on-primary);
  padding: var(--m);
  font-family: var(--font-main), sans-serif;
}

.bp-title { font-size: var(--size-m); font-weight: 500; line-height: 1.1; letter-spacing: -0.01em; }
.bp-label { font-family: 'Google Sans Code', monospace; font-size: var(--size-s); font-weight: 400; line-height: 1.3; }
.bp-label.caps { text-transform: uppercase; letter-spacing: .06em; }

/* Sheet layer and drawing layer: SVGs covering the whole frame, coordinates in frame px */
.bp-sheet, .bp-drawing { position: absolute; left: 0; top: 0; }
.bp-drawing text { font-family: 'Google Sans Code', monospace; fill: var(--on-primary); }
`;
  const l = [...document.querySelectorAll('link[rel=stylesheet]')].pop();
  if (l) l.after(s); else document.head.prepend(s);
})();

/* Drawing kit for the Blueprint style. Coordinates in frame px. Runs once fonts are loaded, since it measures text.
   This is a toolkit, not a template: use what the image needs.

   SHEET: <svg class="bp-sheet" data-draw="grid border crop-marks registration"> draws what is listed.
     grid: faint small and large grid · border: inner border · crop-marks: crop marks at the four corners ·
     registration: registration marks at the middle of each edge. data-margin="90" sets the margin (default 1/12 of the short side).

   HAND-DRAWN LINES: inside <svg class="bp-drawing">, draw path, line, circle, rect… and give them a class:
     thick   solid thick line: visible edges of the object      thin    solid thin line
     hidden  thin dashed line: hidden edges, parts not there    center  thin dash-dot line: center lines, axes, pitch circles
     hatch   closed shape hatched at 45° (a section); add thick if you also want the outline
   Draw each object in its own top-level <g>; the checker treats every line in the same top-level <g> as one object.

   GENERATED LINES (attributes on an empty <g>):
     data-balloon="3" data-at="x,y" data-to="x,y" [data-end="dot|arrow|none"]   circled number and the leader to what it points at
     data-leader="x,y x,y" data-label="line 1|line 2" [data-end]                  leader line: point, bend, horizontal shoulder, text
     data-dim="x1,y1 x2,y2" data-line="v" data-label="2 days" [data-dir="horizontal|vertical"] [data-side="above|below|left|right"] [data-outside="1"]
                                                                                 dimension: extension lines, arrows, measurement
     data-radius="cx,cy,r,angle" data-label="R40"                               radius dimension
     data-center-mark="cx,cy,r"                                                 center mark: two crossing center lines
     data-detail="cx,cy,r" data-name="A"                                        detail circle, letter beside it
     data-box="x,y,w,h" data-label="Name|line 2" [data-stroke="hidden"]          box with text
     data-link="x,y x,y …" [data-arrow="1"] [data-stroke="hidden"]              connector placed by hand
     data-route="x1,y1 x2,y2" [data-out="right|left|down|up"] [data-in="right|left|down|up"] [data-arrow="1"]
                                                                                 connector that finds its own right-angle path, avoiding objects and text
     data-text="x,y" data-label="…" [data-anchor="start|middle|end"]            free text
     data-dot="cx,cy[,r]"                                                       accent dot

   COLLISION CHECK: after drawing, the script writes its result to data-check on the frame; render.py reads it, check.py reports.
     Errors: text touching a line or other text; notes crossing notes, connectors or detail circles;
     connectors crossing each other or an object away from their two ends; detail circles crossing connectors, boxes or text;
     lines past the border. */
document.fonts.ready.then(function () {
  const NS = 'http://www.w3.org/2000/svg', LINE = 'var(--on-primary)';
  const main = document.querySelector('[data-style="blueprint"]');
  if (!main) return;
  const cs = getComputedStyle(main), W = main.clientWidth, H = main.clientHeight;
  const cssNum = (v, d) => parseFloat(cs.getPropertyValue(v)) || d;
  const sheet = document.querySelector('svg.bp-sheet');
  const m = sheet && sheet.dataset.margin ? +sheet.dataset.margin : Math.min(W, H) / 12;
  const o = m / 3, fs = cssNum('--size-s', 28), D = cssNum('--thick', 4), M = cssNum('--thin', 2);
  const el = (tag, at, parent) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; };
  const nums = s => s.split(',').map(Number);
  const points = s => s.trim().split(/\s+/).map(nums);
  const STROKES = {
    thick: { 'stroke-width': D },
    thin: { 'stroke-width': M },
    hidden: { 'stroke-width': M, 'stroke-dasharray': `${M * 6} ${M * 3}` },
    center: { 'stroke-width': M, 'stroke-dasharray': `${M * 16} ${M * 3} ${M * 2} ${M * 3}` },
  };
  const stroke = (k, kind) => ({ fill: 'none', stroke: LINE, 'stroke-linecap': 'butt', 'stroke-linejoin': 'miter', ...STROKES[k], ...(kind ? { 'data-kind': kind } : {}) });
  const pts = p => p.map(q => q.join(',')).join(' ');
  const text = (g, x, y, t, anchor) => { const e = el('text', { x, y, 'font-size': fs, 'text-anchor': anchor || 'start', 'dominant-baseline': 'central' }, g); e.textContent = t; return e; };
  const lines = (g, x, y, s, anchor) => s.split('|').forEach((t, i) => text(g, x, y + i * fs * 1.3, t, anchor));
  const arrow = (g, tip, ang, kind) => {                                 // closed arrowhead, 30°, filled
    const L = fs * .6, b = L * .27, c = Math.cos(ang), s = Math.sin(ang);
    el('polygon', { points: pts([tip, [tip[0] - L * c - b * s, tip[1] - L * s + b * c], [tip[0] - L * c + b * s, tip[1] - L * s - b * c]]), fill: LINE, 'data-kind': kind }, g);
  };
  const end = (g, p, ang, style, kind) => {                              // leader end: dot (points at a surface), arrow (points at an edge), none
    if (style === 'none') return;
    if (style === 'arrow') arrow(g, p, ang, kind);
    else el('circle', { cx: p[0], cy: p[1], r: M * 2.5, fill: LINE, 'data-kind': kind }, g);
  };

  // 1. The sheet
  const sheetParts = sheet ? (sheet.dataset.draw || 'grid border crop-marks registration').split(/\s+/) : [];
  if (sheet) {
    sheet.setAttribute('width', W); sheet.setAttribute('height', H); sheet.setAttribute('viewBox', `0 0 ${W} ${H}`);
    if (sheetParts.includes('grid')) {
      const g = el('g', { stroke: LINE, 'stroke-width': 1, opacity: .14 }, sheet);
      for (let x = m, i = 0; x <= W - m + .5; x += o, i++) el('line', { x1: x, y1: m, x2: x, y2: H - m, opacity: i % 5 ? .5 : 1 }, g);
      for (let y = m, i = 0; y <= H - m + .5; y += o, i++) el('line', { x1: m, y1: y, x2: W - m, y2: y, opacity: i % 5 ? .5 : 1 }, g);
    }
    if (sheetParts.includes('border')) el('rect', { x: m, y: m, width: W - 2 * m, height: H - 2 * m, ...stroke('thick') }, sheet);
    if (sheetParts.includes('crop-marks')) {
      const d = m * .45, k = m * .2;
      for (const [x, y, sx, sy] of [[m, m, -1, -1], [W - m, m, 1, -1], [m, H - m, -1, 1], [W - m, H - m, 1, 1]]) {
        el('line', { x1: x + sx * k, y1: y, x2: x + sx * (k + d), y2: y, ...stroke('thin') }, sheet);
        el('line', { x1: x, y1: y + sy * k, x2: x, y2: y + sy * (k + d), ...stroke('thin') }, sheet);
      }
    }
    if (sheetParts.includes('registration')) {
      const r = m * .16;
      for (const [x, y] of [[W / 2, m / 2], [W / 2, H - m / 2], [m / 2, H / 2], [W - m / 2, H / 2]]) {
        el('circle', { cx: x, cy: y, r, ...stroke('thin') }, sheet);
        el('line', { x1: x - r * 1.7, y1: y, x2: x + r * 1.7, y2: y, ...stroke('thin') }, sheet);
        el('line', { x1: x, y1: y - r * 1.7, x2: x, y2: y + r * 1.7, ...stroke('thin') }, sheet);
      }
    }
  }

  const drawings = [...document.querySelectorAll('svg.bp-drawing')];
  for (const svg of drawings) { svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); }

  // 2. Hand-drawn lines: apply the stroke width by class; section hatching
  let clipCount = 0;
  for (const svg of drawings) for (const e of [...svg.querySelectorAll('.thick,.thin,.hidden,.center,.hatch')]) {
    const k = ['thick', 'thin', 'hidden', 'center'].find(c => e.classList.contains(c));
    if (k) for (const [a, v] of Object.entries(stroke(k))) e.setAttribute(a, v);
    if (!e.dataset.kind) e.dataset.kind = !k ? 'hatch' : k === 'center' ? 'center' : 'object';
    if (e.classList.contains('hatch')) {
      if (!k) { e.setAttribute('fill', 'none'); e.setAttribute('stroke', 'none'); }
      const id = 'bp-clip-' + (++clipCount), cp = el('clipPath', { id }, svg);
      const copy = e.cloneNode(); copy.removeAttribute('class'); cp.appendChild(copy);
      const b = e.getBBox(), s = o * .38, g = el('g', { 'clip-path': `url(#${id})` }, e.parentNode);
      for (let t = b.x - b.height; t < b.x + b.width; t += s)
        el('line', { x1: t, y1: b.y + b.height, x2: t + b.height, y2: b.y, ...stroke('thin', 'hatch') }, g);
    }
  }

  // 3. Generated lines (self-routing connectors are drawn last, so they can avoid everything else)
  const routes = [];
  for (const svg of drawings) for (const g of [...svg.querySelectorAll('g')]) {
    const ds = g.dataset;
    if (ds.box) {
      const [x, y, w, h] = nums(ds.box);
      el('rect', { x, y, width: w, height: h, rx: Math.min(w, h) * .12, ...stroke(ds.stroke === 'hidden' ? 'hidden' : 'thick', 'box'), fill: 'var(--primary)' }, g);
      if (ds.label) { const a = ds.label.split('|'); a.forEach((t, i) => text(g, x + w / 2, y + h / 2 + (i - (a.length - 1) / 2) * fs * 1.3, t, 'middle')); }
    }
    if (ds.link) {
      const p = points(ds.link);
      el('polyline', { points: pts(p), ...stroke(ds.stroke === 'hidden' ? 'hidden' : 'thin', 'link') }, g);
      if (ds.arrow) { const [a, b] = p.slice(-2); arrow(g, b, Math.atan2(b[1] - a[1], b[0] - a[0]), 'link'); }
    }
    if (ds.route) routes.push(g);
    if (ds.balloon) {
      const [x, y] = nums(ds.at), [tx, ty] = nums(ds.to), r = fs * .85, ang = Math.atan2(ty - y, tx - x);
      el('circle', { cx: x, cy: y, r, ...stroke('thin', 'note') }, g);
      text(g, x, y, ds.balloon, 'middle');
      el('line', { x1: x + r * Math.cos(ang), y1: y + r * Math.sin(ang), x2: tx, y2: ty, ...stroke('thin', 'note') }, g);
      end(g, [tx, ty], ang, ds.end, 'note');
    }
    if (ds.leader) {
      const [t, e] = points(ds.leader), side = e[0] >= t[0] ? 1 : -1, shoulder = [e[0] + side * o * .8, e[1]];
      el('polyline', { points: pts([t, e, shoulder]), ...stroke('thin', 'note') }, g);
      end(g, t, Math.atan2(t[1] - e[1], t[0] - e[0]), ds.end, 'note');
      if (ds.label) lines(g, shoulder[0] + side * o * .3, shoulder[1], ds.label, side > 0 ? 'start' : 'end');
    }
    if (ds.dim) {
      const [p1, p2] = points(ds.dim), v = +ds.line, gap = o * .25, overshoot = o * .35;
      const horiz = ds.dir ? ds.dir === 'horizontal' : Math.abs(p2[0] - p1[0]) >= Math.abs(p2[1] - p1[1]);
      const a = horiz ? [p1[0], v] : [v, p1[1]], b = horiz ? [p2[0], v] : [v, p2[1]];
      for (const [p, q] of [[p1, a], [p2, b]]) {                          // extension lines: a small gap at the object, run a little past the dimension line
        const d = horiz ? q[1] - p[1] : q[0] - p[0], s = Math.sign(d);
        if (Math.abs(d) < gap) continue;
        el('line', horiz ? { x1: p[0], y1: p[1] + s * gap, x2: p[0], y2: q[1] + s * overshoot } : { x1: p[0] + s * gap, y1: p[1], x2: q[0] + s * overshoot, y2: p[1] }, g);
      }
      for (const l of g.querySelectorAll('line')) for (const [k, val] of Object.entries(stroke('thin', 'note'))) l.setAttribute(k, val);
      el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], ...stroke('thin', 'note') }, g);
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      if (ds.outside) {                                                    // small dimension: arrows outside pointing in, the measurement past the far end
        const L = fs * .6, c = Math.cos(ang), s = Math.sin(ang), tail = [b[0] + c * L * 3, b[1] + s * L * 3];
        el('line', { x1: a[0] - c * L * 2, y1: a[1] - s * L * 2, x2: tail[0], y2: tail[1], ...stroke('thin', 'note') }, g);
        arrow(g, a, ang, 'note'); arrow(g, b, ang + Math.PI, 'note');
        if (ds.label) text(g, tail[0] + o * .3, tail[1], ds.label, 'start');
      } else {
      arrow(g, b, ang, 'note'); arrow(g, a, ang + Math.PI, 'note');
      }
      if (ds.label && !ds.outside) {
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        if (horiz) lines(g, mx, my + (ds.side === 'below' ? fs * .9 : -fs * .9), ds.label, 'middle');
        else lines(g, mx + (ds.side === 'left' ? -o * .5 : o * .5), my - (ds.label.split('|').length - 1) * fs * .65, ds.label, ds.side === 'left' ? 'end' : 'start');
      }
    }
    if (ds.radius) {
      const [cx, cy, r, angle] = nums(ds.radius), a = angle * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
      const out = [cx + (r + o * 1.2) * c, cy + (r + o * 1.2) * s], side = c >= 0 ? 1 : -1, shoulder = [out[0] + side * o * .8, out[1]];
      el('polyline', { points: pts([[cx, cy], out, shoulder]), ...stroke('thin', 'note') }, g);
      arrow(g, [cx + r * c, cy + r * s], a, 'note');
      if (ds.label) text(g, shoulder[0] + side * o * .3, shoulder[1], ds.label, side > 0 ? 'start' : 'end');
    }
    if (ds.centerMark) {
      const [cx, cy, r, extra] = nums(ds.centerMark), L = r + (extra || o * .8);
      el('line', { x1: cx - L, y1: cy, x2: cx + L, y2: cy, ...stroke('center', 'center') }, g);
      el('line', { x1: cx, y1: cy - L, x2: cx, y2: cy + L, ...stroke('center', 'center') }, g);
    }
    if (ds.detail) {
      const [cx, cy, r] = nums(ds.detail);
      el('circle', { cx, cy, r, ...stroke('thin', 'detail') }, g);
      if (ds.name) text(g, cx + (r + o * .7) * .7071, cy - (r + o * .7) * .7071, ds.name, 'middle');
    }
    if (ds.text) { const [x, y] = nums(ds.text); lines(g, x, y, ds.label || '', ds.anchor); }
    if (ds.dot) { const [cx, cy, r] = nums(ds.dot); el('circle', { cx, cy, r: r || fs * .45, fill: 'var(--accent)', 'data-kind': 'dot' }, g); }
  }

  // 4. Collect geometry: lines sampled into segments, text as bounding boxes
  const topGroup = e => { let g = e; while (g.parentNode && !(g.parentNode.matches && g.parentNode.matches('svg.bp-drawing'))) g = g.parentNode; return g; };
  const r0 = main.getBoundingClientRect();
  const collectText = () => {
    const out = [];
    for (const svg of drawings) for (const t of svg.querySelectorAll('text')) {
      const b = t.getBoundingClientRect();
      out.push({ t: t.textContent, x: b.left - r0.left, y: b.top - r0.top, w: b.width, h: b.height, owner: topGroup(t) });
    }
    for (const e of main.querySelectorAll('*')) {
      if (e.closest('svg')) continue;
      for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent.trim()) {
        const rg = document.createRange(); rg.selectNodeContents(n);
        for (const b of rg.getClientRects()) out.push({ t: n.textContent.trim().slice(0, 30), x: b.left - r0.left, y: b.top - r0.top, w: b.width, h: b.height, owner: e });
      }
    }
    for (const e of main.querySelectorAll('img')) { const b = e.getBoundingClientRect(); out.push({ t: 'logo', x: b.left - r0.left, y: b.top - r0.top, w: b.width, h: b.height, owner: e }); }
    return out;
  };
  const collectStrokes = () => {
    const out = [];
    for (const svg of drawings) for (const e of svg.querySelectorAll('path,line,polyline,polygon,circle,rect,ellipse')) {
      if (e.closest('clipPath')) continue;
      const kind = e.dataset.kind || 'object';
      if (kind === 'hatch') continue;
      const L = e.getTotalLength(), n = Math.max(2, Math.ceil(L / 3)), p = [], mt = e.getCTM();
      for (let i = 0; i <= n; i++) { const q = e.getPointAtLength(L * i / n), z = new DOMPoint(q.x, q.y).matrixTransform(mt); p.push([z.x, z.y]); }
      out.push({ e, kind, owner: topGroup(e), p, ends: [p[0], p[p.length - 1]] });
    }
    return out;
  };

  // 5. Self-routing connectors: A* on a grid of step o/2, a penalty for every turn, avoiding the bounds of objects, boxes and text
  if (routes.length) {
    const s = o / 2, nx = Math.floor((W - 2 * m) / s) + 1, ny = Math.floor((H - 2 * m) / s) + 1;
    const blocked = new Uint8Array(nx * ny), used = [new Int16Array(nx * ny), new Int16Array(nx * ny)], drawn = [];   // used[0]: horizontal routes through the cell, used[1]: vertical
    const block = (x, y, w, h, pad) => {
      for (let i = Math.max(0, Math.floor((x - pad - m) / s)); i <= Math.min(nx - 1, Math.ceil((x + w + pad - m) / s)); i++)
        for (let j = Math.max(0, Math.floor((y - pad - m) / s)); j <= Math.min(ny - 1, Math.ceil((y + h + pad - m) / s)); j++) blocked[j * nx + i] = 1;
    };
    for (const n of collectStrokes()) if (n.kind !== 'center') for (const [x, y] of n.p) block(x, y, 0, 0, s * .9);
    for (const t of collectText()) block(t.x, t.y, t.w, t.h, s);
    const DIRS = { right: [1, 0], left: [-1, 0], down: [0, 1], up: [0, -1] }, DIR_LIST = Object.values(DIRS);
    const key = (i, j, d) => (j * nx + i) * 5 + d + 1, inside = (i, j) => i >= 0 && j >= 0 && i < nx && j < ny;
    const near2 = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 2;
    for (const g of routes) {
      const [A, B] = points(g.dataset.route), toGrid = p => [Math.round((p[0] - m) / s), Math.round((p[1] - m) / s)];
      const a = toGrid(A), b = toGrid(B), outDir = DIRS[g.dataset.out], inDir = DIRS[g.dataset.in];
      const free = (i, j) => Math.hypot(i - a[0], j - a[1]) <= 3 || Math.hypot(i - b[0], j - b[1]) <= 3 || !blocked[j * nx + i];
      const k0 = key(a[0], a[1], -1), cost = new Map([[k0, 0]]), prev = new Map(), open = [[0, 0, a[0], a[1], -1]];
      let goal = null;
      while (open.length) {
        let k = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[k][0]) k = i;
        const [, c, i, j, d] = open.splice(k, 1)[0];
        if (c > (cost.get(key(i, j, d)) ?? 1e9)) continue;
        if (i === b[0] && j === b[1] && (!inDir || (d >= 0 && DIR_LIST[d][0] === inDir[0] && DIR_LIST[d][1] === inDir[1]))) { goal = key(i, j, d); break; }
        DIR_LIST.forEach(([di, dj], nd) => {
          const ni = i + di, nj = j + dj;
          if (!inside(ni, nj) || !free(ni, nj)) return;
          if (d < 0 && outDir && (di !== outDir[0] || dj !== outDir[1])) return;
          if (d >= 0 && DIR_LIST[d][0] === -di && DIR_LIST[d][1] === -dj) return;
          const vert = dj !== 0 ? 1 : 0, same = used[vert][nj * nx + ni], across = used[1 - vert][nj * nx + ni];
          const shares = id => id && (drawn[id - 1].some(q => near2(q, A) || near2(q, B)));   // same start or same end: may share a trunk
          const extra = (across ? 30 : 0) + (same ? (shares(same) ? .2 : 25) : 0);
          const nc = c + 1 + (d >= 0 && d !== nd ? 8 : 0) + extra, kk = key(ni, nj, nd);
          if (nc < (cost.get(kk) ?? 1e9)) { cost.set(kk, nc); prev.set(kk, key(i, j, d)); open.push([nc + Math.abs(ni - b[0]) + Math.abs(nj - b[1]), nc, ni, nj, nd]); }
        });
      }
      let path = [A, B];
      if (goal !== null) {
        const cells = [];
        for (let k = goal; k !== undefined; k = prev.get(k)) { const c = Math.floor(k / 5); cells.push([m + (c % nx) * s, m + Math.floor(c / nx) * s]); if (k === k0) break; }
        cells.reverse();
        for (let u = 1; u < cells.length; u++) {                         // mark the cells used, by direction, so later routes know where to share or cross
          const [p, q] = [cells[u - 1], cells[u]], vert = Math.abs(p[0] - q[0]) < .1 ? 1 : 0;
          for (const z of [p, q]) used[vert][Math.round((z[1] - m) / s) * nx + Math.round((z[0] - m) / s)] = drawn.length + 1;
        }
        drawn.push([A, B]);
        // A, B off the grid: move the whole first and last straight runs onto A's and B's row or column, so the ends stay at right angles
        const snap = (first, P) => {
          const idx = first ? [...cells.keys()] : [...cells.keys()].reverse(), i0 = idx[0], i1 = idx[1];
          if (i1 === undefined) return;
          const horiz = Math.abs(cells[i0][1] - cells[i1][1]) < .1, v0 = cells[i0][horiz ? 1 : 0];
          for (const k of idx) { if (Math.abs(cells[k][horiz ? 1 : 0] - v0) > .1) break; cells[k][horiz ? 1 : 0] = P[horiz ? 1 : 0]; }
          cells[i0] = [...P];
        };
        snap(true, A); snap(false, B);
        path = cells.filter((p, i, a2) => i === 0 || i === a2.length - 1 ||
          !((Math.abs(a2[i - 1][0] - p[0]) < .1 && Math.abs(a2[i + 1][0] - p[0]) < .1) || (Math.abs(a2[i - 1][1] - p[1]) < .1 && Math.abs(a2[i + 1][1] - p[1]) < .1)));
      } else g.dataset.drawError = 'No path found for a route';
      el('polyline', { points: pts(path), ...stroke('thin', 'link') }, g);
      if (g.dataset.arrow) { const [p, q] = path.slice(-2); arrow(g, q, Math.atan2(q[1] - p[1], q[0] - p[0]), 'link'); }
    }
  }

  // 6. Collision check
  const N = collectStrokes(), T = collectText(), errors = [], tol = Math.max(o * .6, 8), pad = Math.max(M * 2, 4);
  const name = n => { const d = (n.owner && n.owner.dataset) || {}; return d.label ? `"${d.label.split('|')[0]}"` : d.balloon ? `balloon ${d.balloon}` : d.name ? `detail ${d.name}` : d.dim ? `dimension ${d.dim}` : d.route ? `route ${d.route}` : (n.owner && n.owner.id ? '#' + n.owner.id : n.e.tagName); };
  const rd = v => Math.round(v), near = (p, q, k) => Math.hypot(p[0] - q[0], p[1] - q[1]) <= k;
  const intersect = (a, b, c, d) => {                                 // intersection of two segments; parallel ones are skipped
    const r1 = [b[0] - a[0], b[1] - a[1]], r2 = [d[0] - c[0], d[1] - c[1]], x = r1[0] * r2[1] - r1[1] * r2[0];
    if (Math.abs(x) < 1e-9) return null;
    const t = ((c[0] - a[0]) * r2[1] - (c[1] - a[1]) * r2[0]) / x, u = ((c[0] - a[0]) * r1[1] - (c[1] - a[1]) * r1[0]) / x;
    return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? [a[0] + t * r1[0], a[1] + t * r1[1]] : null;
  };
  const NO_CROSS = { note: ['note', 'link', 'detail'], link: ['link', 'object', 'box', 'detail'], detail: ['box'], box: ['box'] };
  const mustNotCross = (a, b) => (NO_CROSS[a.kind] || []).includes(b.kind) || (NO_CROSS[b.kind] || []).includes(a.kind);
  const reported = new Set(), report = (k, s) => { if (!reported.has(k)) { reported.add(k); errors.push(s); } };
  for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) {
    const a = N[i], b = N[j];
    if (a.owner === b.owner || !mustNotCross(a, b)) continue;
    if (a.kind === 'link' && b.kind === 'link' && a.ends.some(p => b.ends.some(q => near(p, q, 2)))) continue;   // same start or same end
    outer: for (let u = 1; u < a.p.length; u++) for (let v = 1; v < b.p.length; v++) {
      const x = intersect(a.p[u - 1], a.p[u], b.p[v - 1], b.p[v]);
      if (!x) continue;
      if ([a, b].some(n => (n.kind === 'link' || n.kind === 'note') && n.ends.some(q => near(q, x, tol)))) continue;
      report(`${i}-${j}`, `${a.kind} ${name(a)} crosses ${b.kind} ${name(b)} at ${rd(x[0])},${rd(x[1])}`); break outer;
    }
  }
  for (let i = 0; i < T.length; i++) {
    const t = T[i], x0 = t.x - pad, y0 = t.y - pad, x1 = t.x + t.w + pad, y1 = t.y + t.h + pad;
    for (const n of N) {
      const generated = n.owner.dataset && Object.keys(n.owner.dataset).some(k => k !== 'drawError');   // group made by blueprint.js: its text may sit close to its own lines
      if ((n.owner === t.owner && generated) || (t.owner.contains && t.owner.contains(n.e) && t.owner !== n.owner)) continue;
      const q = n.p.find(([x, y]) => x > x0 && x < x1 && y > y0 && y < y1);
      if (q) report('t' + i + '-' + N.indexOf(n), `Text "${t.t}" touches ${n.kind} line ${name(n)} at ${rd(q[0])},${rd(q[1])}`);
    }
    for (let j = i + 1; j < T.length; j++) {
      const u = T[j];
      if (t.owner === u.owner) continue;
      if (t.x < u.x + u.w && u.x < t.x + t.w && t.y < u.y + u.h && u.y < t.y + t.h) report(`tt${i}-${j}`, `Text "${t.t}" overlaps text "${u.t}"`);
    }
  }
  if (sheetParts.includes('border')) for (const n of N) {
    const q = n.p.find(([x, y]) => x < m - 1 || y < m - 1 || x > W - m + 1 || y > H - m + 1);
    if (q) report('v' + N.indexOf(n), `${n.kind} line ${name(n)} runs past the border at ${rd(q[0])},${rd(q[1])}`);
  }
  for (const g of main.querySelectorAll('[data-draw-error]')) errors.push(`${g.dataset.drawError}: ${g.dataset.route}`);

  // how much of the frame the drawing covers and how many notes it has, so the checker can warn when the image looks empty
  let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
  for (const n of N) if (['object', 'box', 'link', 'center'].includes(n.kind)) for (const [x, y] of n.p) { bx0 = Math.min(bx0, x); by0 = Math.min(by0, y); bx1 = Math.max(bx1, x); by1 = Math.max(by1, y); }
  const coverage = bx1 > bx0 ? (bx1 - bx0) * (by1 - by0) / ((W - 2 * m) * (H - 2 * m)) : 0;
  const labels = new Set(N.filter(n => n.kind === 'note').map(n => n.owner)).size;
  main.dataset.check = JSON.stringify({ errors: errors.slice(0, 12), coverage: Math.round(coverage * 100) / 100, labels });
});
