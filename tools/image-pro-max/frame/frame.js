// Fit text to the frame: each .fit > .line gets the font size that makes the line exactly as wide as the .fit block.
// If the block has a max-height (CSS), the whole block then shrinks evenly to fit that height.
// For big poster type. Runs once fonts are loaded; render.py waits for the page before the shot.
document.fonts.ready.then(() => {
  for (const block of document.querySelectorAll('.fit')) {
    const width = block.clientWidth;
    const lines = [...block.querySelectorAll('.line')];
    for (const d of lines) {
      d.style.display = 'block'; d.style.whiteSpace = 'nowrap';
      const r = document.createRange(); r.selectNodeContents(d);
      let fs = parseFloat(getComputedStyle(d).fontSize);
      for (let i = 0; i < 4; i++) {
        const w = r.getBoundingClientRect().width;
        if (!w) break;
        fs = fs * width / w; d.style.fontSize = fs + 'px';
      }
    }
    const height = parseFloat(getComputedStyle(block).maxHeight);
    if (height && block.scrollHeight > height) {
      const k = height / block.scrollHeight;
      for (const d of lines) d.style.fontSize = parseFloat(d.style.fontSize) * k + 'px';
    }
  }
  document.documentElement.dataset.fit = '1';
});
