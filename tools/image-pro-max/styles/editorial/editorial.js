/* Style editorial: CSS and drawing code in one file. Load with <script src="{{STYLES}}/editorial/editorial.js"></script>. */
(function () {
  const s = document.createElement('style');
  s.textContent = `
/* Editorial style (knowledge: styles/editorial/notes.md). Fraunces serif for headlines, Google Sans Flex for small text,
   white or light paper, ink, one accent color. Use: <main class="frame" data-style="editorial" style="--size-m:…; --size-s:…">. */
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..600;1,9..144,300..600&display=block');

[data-style="editorial"] {
  --m: calc(min(var(--width), var(--height)) / 12);
  --ed-paper: #FFFFFF;
  background: var(--ed-paper);
  color: var(--ink);
  padding: var(--m);
}
.ed-serif { font-family: 'Fraunces', serif; font-variation-settings: 'opsz' 144, 'SOFT' 0, 'WONK' 0; }
.ed-title { font-family: 'Fraunces', serif; font-variation-settings: 'opsz' 144; font-size: var(--size-m); font-weight: 360; line-height: 1.04; letter-spacing: -0.02em; }
.ed-title em, .ed-serif em { font-style: italic; }
.ed-label { font-size: var(--size-s); font-weight: 500; letter-spacing: .12em; text-transform: uppercase; }
.ed-small { font-size: var(--size-s); font-weight: 400; line-height: 1.35; }
.ed-body { font-family: 'Fraunces', serif; font-variation-settings: 'opsz' 14; font-size: var(--size-s); font-weight: 400; line-height: 1.45; }
.ed-rule { border: 0; border-top: 2px solid var(--ink); }
.ed-rule.thin { border-top-width: 1px; }
/* Drop cap: three lines tall */
.ed-dropcap::first-letter { font-family: 'Fraunces', serif; font-variation-settings: 'opsz' 144; float: left; font-size: 4.1em; line-height: .82; font-weight: 340; padding: .06em .08em 0 0; color: var(--primary); }
/* Highlighter stroke under a phrase, in the accent color (as the brand rules allow); editorial.js switches it to the
   primary when the primary is the lighter of the two, so dark text stays readable on it */
.ed-highlight { text-decoration: underline; text-decoration-color: var(--ed-mark, var(--accent)); text-decoration-thickness: .3em; text-underline-offset: -.32em; text-decoration-skip-ink: none; }
`;
  const l = [...document.querySelectorAll('link[rel=stylesheet]')].pop();
  if (l) l.after(s); else document.head.prepend(s);
})();

/* Highlighter color: the lighter of accent and primary, because ink text sits on it */
document.fonts.ready.then(function () {
  const main = document.querySelector('[data-style="editorial"]');
  if (!main) return;
  const cs = getComputedStyle(document.documentElement);
  const lum = c => { let h = c.trim().replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&');
    const v = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255 || 0).map(x => x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4);
    return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  if (lum(cs.getPropertyValue('--primary')) > lum(cs.getPropertyValue('--accent'))) main.style.setProperty('--ed-mark', 'var(--primary)');
});
