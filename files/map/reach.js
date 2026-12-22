// Colors the streets reached within the minutes chosen in the slider. bh_times.png holds the minutes (red) and the ink (green) of each pixel.
(() => {
  const here = document.currentScript.src.replace(/[^/]*$/, ''), minutes = document.documentElement.lang.startsWith('pt') ? ' minutos' : ' minutes';
  const fig = document.querySelector('.reach'); if (!fig) return;
  const cv = fig.querySelector('canvas'), cx = cv.getContext('2d'), input = fig.querySelector('input');
  const back = [0, 38, 118], dim = [30, 74, 166];
  const ramp = [[0, [255, 244, 205]], [20, [253, 196, 60]], [40, [232, 158, 58]], [60, [176, 134, 104]], [85, [112, 124, 164]], [120, [52, 92, 172]]];
  const color = m => { let i = 1; while (i < ramp.length - 1 && m > ramp[i][0]) i++; const [a, p] = ramp[i - 1], [b, q] = ramp[i], t = Math.min(1, (m - a) / (b - a)); return p.map((v, k) => v + (q[k] - v) * t); };
  const img = new Image();
  const fallback = () => { const s = new Image(); s.onload = () => cx.drawImage(s, 0, 0); s.src = here + 'bh_times.jpg'; input.disabled = true; };
  img.onerror = fallback;
  img.onload = () => {
    let src; cx.drawImage(img, 0, 0);
    try { src = cx.getImageData(0, 0, cv.width, cv.height).data; } catch (e) { return fallback(); }
    const n = src.length / 4, px = new Uint32Array(n), pic = cx.createImageData(cv.width, cv.height), dst = new Uint32Array(pic.data.buffer);
    // 5 levels of ink for each of 256 minutes
    for (let i = 0; i < n; i++) px[i] = src[4 * i] * 5 + Math.round(src[4 * i + 1] / 63.75);
    const lut = new Uint32Array(1280);
    const draw = limit => {
      for (let m = 0; m < 256; m++) { const c = m <= limit ? color(m) : dim; for (let k = 0; k < 5; k++) { const a = k / 4, v = c.map((x, j) => Math.round(back[j] * (1 - a) + x * a)); lut[m * 5 + k] = (255 << 24 | v[2] << 16 | v[1] << 8 | v[0]) >>> 0; } }
      for (let i = 0; i < n; i++) dst[i] = lut[px[i]];
      cx.putImageData(pic, 0, 0);
    };
    let run = 0;
    const show = v => { input.setAttribute('aria-valuetext', v + minutes); draw(v); };
    input.addEventListener('input', () => { cancelAnimationFrame(run); show(+input.value); });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden) return show(+input.value);
    const t0 = performance.now(), ms = 2600;                       // opens once, from the center outwards
    const step = now => { const t = Math.min(1, (now - t0) / ms), v = Math.round(120 * t); draw(v); input.value = v; if (t < 1) run = requestAnimationFrame(step); };
    run = requestAnimationFrame(step);
  };
  img.src = here + 'bh_times.png';
})();
