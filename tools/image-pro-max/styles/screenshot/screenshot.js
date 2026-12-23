/* Style screenshot: CSS and drawing code in one file. Load with <script src="{{STYLES}}/screenshot/screenshot.js"></script>. */
(function () {
  const s = document.createElement('style');
  s.textContent = `
/* Screenshot style (knowledge: styles/screenshot/notes.md). A phone-style card, chat or note sitting on a wall in
   window light (a background from frame/backgrounds.js), a flat color or a dark screen. Use: <main class="frame" data-style="screenshot" style="--size-m:…; --size-s:…">. */
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..700;1,9..144,300..700&display=block');

[data-style="screenshot"] {
  --u: calc(var(--width) / 1080);
  --sc-wall: color-mix(in oklab, var(--light) 60%, var(--sc-tint, var(--accent)) 40%);
  --sc-card: color-mix(in oklab, white 90%, var(--light));
  --sc-text: var(--ink);
  --sc-soft: color-mix(in oklab, var(--sc-text) 55%, transparent);
  --sc-mark: color-mix(in oklab, var(--sc-tint, var(--accent)) 55%, white);
  --sc-mark-2: color-mix(in oklab, var(--sc-tint-2, var(--primary)) 26%, white);
  --sc-radius: calc(44 * var(--u));
  --wall: var(--sc-wall);
  background: var(--sc-wall);
  color: var(--sc-text);
  padding: var(--margin);
  display: flex; flex-direction: column; justify-content: center;
}

/* zero specificity, so a page can still place its own pieces with position: absolute */
:where([data-style="screenshot"]) > :where(:not(.bg-layer)) { position: relative; z-index: 1; }

/* The card: rounded, almost opaque, a soft wide shadow as if it floats off the wall */
.sc-card { background: color-mix(in oklab, var(--sc-card) 84%, transparent); backdrop-filter: blur(calc(18 * var(--u)));
  border-radius: var(--sc-radius); padding: calc(52 * var(--u)) calc(56 * var(--u));
  box-shadow: 0 calc(30 * var(--u)) calc(90 * var(--u)) color-mix(in oklab, var(--dark) 18%, transparent),
              0 calc(2 * var(--u)) calc(6 * var(--u)) color-mix(in oklab, var(--dark) 8%, transparent); }

/* Who is speaking: avatar, name, one line under it */
.sc-head { display: flex; align-items: center; gap: calc(24 * var(--u)); }
.sc-avatar { flex: none; width: calc(108 * var(--u)); aspect-ratio: 1; border-radius: 50%; display: grid; place-items: center; overflow: hidden;
  background: color-mix(in oklab, white 92%, var(--light)); box-shadow: 0 0 0 calc(5 * var(--u)) var(--sc-mark-2); }
.sc-avatar img { width: 62%; height: 62%; object-fit: contain; }
.sc-avatar b { font-size: calc(52 * var(--u)); font-weight: 700; color: var(--primary); }
.sc-avatar:has(img) b { display: none; }
.sc-avatar:not(:has(img)) { background: var(--primary); }
.sc-avatar:not(:has(img)) b { color: var(--on-primary); }
.sc-name { font-size: var(--size-s); font-weight: 700; line-height: 1.15; }
.sc-name span { font-weight: 400; color: var(--sc-soft); }
.sc-meta { font-size: calc(var(--size-s) * .9); color: var(--sc-soft); line-height: 1.3; margin-top: .15em; }

/* The words. Sans by default; .sc-serif for an editorial voice */
.sc-text { font-size: var(--size-m); font-weight: 500; line-height: 1.22; letter-spacing: -0.012em; text-wrap: balance; }
.sc-serif { font-family: 'Fraunces', serif; font-variation-settings: 'opsz' 96; font-weight: 420; line-height: 1.18; letter-spacing: -0.004em; }
.sc-serif em { font-style: italic; }
/* Highlighter swiped over a phrase, as a person marks a screenshot; .alt for a second color */
.sc-mark { background: linear-gradient(transparent 40%, var(--sc-mark) 40%, var(--sc-mark) 94%, transparent 94%);
  box-decoration-break: clone; -webkit-box-decoration-break: clone; padding: 0 .1em; margin: 0 -.04em; border-radius: .12em; }
.sc-mark.alt { background: linear-gradient(transparent 40%, var(--sc-mark-2) 40%, var(--sc-mark-2) 94%, transparent 94%); }
/* A row of quiet action icons ({{ICON:…}} inside); a count goes next to an icon only when it is real */
.sc-actions { display: flex; gap: calc(44 * var(--u)); color: var(--sc-soft); font-size: var(--size-s); }
.sc-actions svg { width: 1.3em; height: 1.3em; }

/* Chat: bubbles. .in sits left, .out sits right in the primary color */
.sc-chat { display: flex; flex-direction: column; gap: calc(18 * var(--u)); }
.sc-bubble { max-width: 82%; text-wrap: balance; padding: .55em .8em; border-radius: 1.05em; font-size: var(--size-s); line-height: 1.3;
  background: color-mix(in oklab, var(--sc-card) 94%, transparent);
  box-shadow: 0 calc(10 * var(--u)) calc(30 * var(--u)) color-mix(in oklab, var(--dark) 12%, transparent); }
.sc-bubble.in { align-self: flex-start; border-bottom-left-radius: .3em; }
.sc-bubble.out { align-self: flex-end; border-bottom-right-radius: .3em; background: var(--primary); color: var(--on-primary); }
.sc-label { font-size: calc(var(--size-s) * .78); color: var(--sc-soft); text-align: center; letter-spacing: .02em; }

/* Note: a plain sheet, a small top row, a bold first line, then plain text */
.sc-note { background: var(--sc-card); border-radius: var(--sc-radius); padding: calc(44 * var(--u)) calc(60 * var(--u)) calc(60 * var(--u)); }
.sc-note-top { display: flex; align-items: center; gap: .3em; color: var(--primary); font-size: var(--size-s); font-weight: 500; }
.sc-note-top svg { width: 1em; height: 1em; }
.sc-note-title { font-size: var(--size-m); font-weight: 650; line-height: 1.08; letter-spacing: -0.02em; }
.sc-note-body { font-size: var(--size-s); line-height: 1.45; }

/* Dark screen: card and bubbles go dark, text goes light */
.sc-dark { --sc-card: color-mix(in oklab, var(--dark) 92%, black); --sc-text: white; --sc-soft: color-mix(in oklab, white 60%, transparent); color: var(--sc-text); }
.sc-dark .sc-bubble.in { color: white; }
.sc-dark .sc-mark { background: linear-gradient(transparent 55%, color-mix(in oklab, var(--sc-tint, var(--accent)) 70%, transparent) 55%, color-mix(in oklab, var(--sc-tint, var(--accent)) 70%, transparent) 95%, transparent 95%); }
`;
  const l = [...document.querySelectorAll('link[rel=stylesheet]')].pop();
  if (l) l.after(s); else document.head.prepend(s);
})();

/* Tint for the wall and the highlighter: the lighter of accent and primary, so a one-color brand gets a wall in its
   own color and the highlighter stays light enough for dark text; the other color takes the second highlighter */
document.fonts.ready.then(function () {
  const main = document.querySelector('[data-style="screenshot"]');
  if (!main) return;
  const cs = getComputedStyle(document.documentElement);
  const lum = c => { let h = c.trim().replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&');
    const v = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255 || 0).map(x => x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4);
    return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const p = lum(cs.getPropertyValue('--primary')), a = lum(cs.getPropertyValue('--accent'));
  if (p > a) { main.style.setProperty('--sc-tint', 'var(--primary)'); main.style.setProperty('--sc-tint-2', 'var(--accent)'); }
  /* A bubble hugs its longest line, as on a phone, instead of keeping the width it had before wrapping */
  for (const b of main.querySelectorAll('.sc-bubble')) {
    const r = document.createRange(); r.selectNodeContents(b);
    const rs = [...r.getClientRects()]; if (!rs.length) continue;
    const w = Math.max(...rs.map(x => x.right)) - Math.min(...rs.map(x => x.left));
    const cs = getComputedStyle(b);
    b.style.width = Math.ceil(w + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 1) + 'px';
  }
});
