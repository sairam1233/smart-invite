/* What only this template does: a sideways walk. The photographs pass like a caravan, and every function is one stop in the night desert. */
window.TPL = {
  STEP: .95, // screens of scrolling for one function
  init({ D, $, $$ }) {
    const box = $('#photos .track');
    if (box) box.innerHTML = D.photos.slice(0, 8).map(u => `<figure><img data-url="${u}" alt=""></figure>`).join('');
    this.track = box;
    this.ev = $$('#days article');
    // something different stands beside the road at every stop
    const stop = ['<img class="tw" data-a="tower">', '<div class="fi"><i></i><img data-a="fire"></div>', '<img class="ft" data-a="nfort">'];
    const g = $('#days .stops'); g.innerHTML = this.ev.map((_, i) => `<div class="stop">${stop[i % 3]}</div>`).join(''); this.st = [...g.children];
  },
  fit({ sec, W, H, tall }) {
    const s = sec('photos'); if (!s) return;
    this.long = this.track.scrollWidth - W; s.pin = Math.max(1, (this.long + W * .5) / H / (tall ? .62 : 1.0) + .3); // the longer the row, the longer the walk
  },
  frame({ sec, put, seen, out, ease, clamp, W, H, tall, mx, my }, time) {
    const p = sec('photos');
    if (p && p.v && p.t > -1.1) { const u = p.t / (p.pin - .3); seen(this.track, 1 - clamp((p.t - p.pin + .8) / .4)); put(this.track, W * .55 * (1 - clamp((p.t + 1) / 1)) + W * .22 - clamp(u, -.2, 1.25) * (this.long + W * .44) - mx * 14, -my * 6, 1, 0) }
    const d = sec('days'); if (!d || !d.v) return;
    const n = this.ev.length, q = clamp(d.t / this.STEP, -1, n - 1), k = Math.floor(q), f = q - k, at = k + ease(clamp((f - .30) / .70)); // rests at every stop, then walks on
    const say = (e, i, wide) => { const u = i - at; if (Math.abs(u) > 1.05) return seen(e, 0); seen(e, 1); put(e, u * W * wide - mx * 10, 0, 1, 0) };
    this.ev.forEach((e, i) => { const u = i - at, a = Math.abs(u); seen(e, 1 - clamp((a - .12) / .5)); if (a < .7) put(e, u * W * .62, 0, 1, 0) });
    this.st.forEach((e, i) => say(e, i, tall ? 1.45 : 1.06));
    put(this.gr ??= document.querySelector('#days .ground'), -(at + 1) / (n + .2) * W * 1.55 - mx * 18, 0, 1, 0);
    put(this.wk ??= document.querySelector('#days .walk'), W * (.10 - .16 * (at + 1) / n) - mx * 24, Math.sin(time * 3.2) * 1.4, 1, Math.sin(time * 1.6) * .12);
  },
};
