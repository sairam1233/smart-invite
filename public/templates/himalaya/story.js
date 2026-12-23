/* What only this template does: photographs rise out of a sea of clouds, the functions are a climb from the forest to the peak, and light snow. */
window.TPL = {
  STEP: .85, DAY: .85, // screens of scrolling for one photograph, for one function
  init({ D, $, $$ }) {
    const box = $('#photos .rise'); if (box) this.ph = D.photos.slice(0, 8).map(u => { const e = document.createElement('figure'); e.innerHTML = `<img data-url="${u}" alt="">`; box.append(e); return e });
    this.ev = $$('#days .ev'); this.c0 = $('#days .climb'); this.c1 = $('#days .sun'); this.dawn = $('#days .dawn'); this.tr = $$('#days .tr');
    this.cv = $('#snow'); this.g = this.cv.getContext('2d'); let r = 7; const q = () => (r = r * 16807 % 2147483647) / 2147483647;
    this.fl = Array.from({ length: 70 }, () => ({ x: q(), y: q(), z: .3 + q() * .7, w: q() * 6 }));
    const s = this.dot = document.createElement('canvas'); s.width = s.height = 32; const c = s.getContext('2d'), f = c.createRadialGradient(16, 16, 0, 16, 16, 16); f.addColorStop(0, 'rgba(255,255,255,.95)'); f.addColorStop(.4, 'rgba(255,255,255,.6)'); f.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = f; c.fillRect(0, 0, 32, 32);
  },
  fit({ sec, D, W, H }) {
    const p = sec('photos'); if (p) p.pin = Math.min(8, D.photos.length) * this.STEP + .35; sec('days').pin = this.ev.length * this.DAY + .6;
    this.cv.width = W; this.cv.height = H;
  },
  frame({ sec, put, seen, out, clamp, ease, mix, W, H, tall, mx, my, small }, time) {
    const p = sec('photos'), d = sec('days'), o = sec('open'), e = sec('end');
    if (p && p.v) this.ph.forEach((f, i) => { // up out of the clouds, a moment in front of you, then away over your head
      const last = i === this.ph.length - 1, u = p.t - i * this.STEP + .5, k = out(u / .62), gone = last ? 0 : clamp((u - .80) / .55), side = i % 2 ? 1 : -1;
      seen(f, u > 0 && gone < 1 ? 1 : 0); if (u > 0 && gone < 1) put(f, side * W * (tall ? .01 : .13) - mx * 16, H * (1.02 * (1 - k) - 1.12 * gone * gone * (1.6 - .6 * gone)) - my * 8, mix(.86, 1, k), side * (1 - k) * 3);
    });
    if (d.v) {
      const n = this.ev.length, u = clamp((d.t + .5) / (n * this.DAY + .3)), k = ease(u), ch = this.c0.offsetHeight, end = H * (tall ? .50 : .47) - ch * .404, start = H * 1.02 - ch;
      put(this.c0, -mx * 8, mix(start, end, k) - my * 4, 1, 0); this.c1.style.opacity = clamp((u - .30) / .55); this.dawn.style.opacity = clamp((u - .25) / .6);
      this.tr.forEach((t, i) => { const m = i === 2 ? 1.5 : 2.3; put(t, -mx * (14 + 6 * (i < 2)), H * k * m, 1 + k * .5, 0) });
      this.ev.forEach((v, i) => { const last = i === n - 1, w = d.t - i * this.DAY + (i ? .16 : .35), in_ = out(w / .34), g = last ? 0 : clamp((w - .80) / .22); seen(v, clamp(w * 4) * (1 - g)); if (w > 0 && g < 1) put(v, -mx * 5, H * (-.16 * (1 - in_) + .20 * g * g), 1, 0) });
    }
    const s = (o.v && o.t < 1.7) || (d.v && d.t > -.4) || (e && e.v), g = this.g; if (!s) { if (this.on) g.clearRect(0, 0, W, H); this.on = 0; return } this.on = 1;
    g.clearRect(0, 0, W, H); const c = small ? 38 : 70, dy = scrollY / H;
    for (let i = 0; i < c; i++) { const f = this.fl[i], r = f.z * f.z * (small ? 9 : 12) + 2, y = ((f.y + time * .035 * (.5 + f.z) - dy * .35 * f.z) % 1 + 1) % 1, x = (f.x + Math.sin(time * .35 + f.w) * .018 + time * .006 * f.z) % 1; g.globalAlpha = .35 + .55 * f.z; g.drawImage(this.dot, x * W * 1.04 - 20, y * (H + 40) - 20, r, r) }
  },
};
