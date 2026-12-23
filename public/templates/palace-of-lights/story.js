/* What only this template does: a walk through the golden hall with photographs coming nearer, and one firework for every function. */
window.TPL = {
  STEP: .8, DAY: .9, // screens of scrolling for one photograph, for one function
  init({ D, $, $$ }) {
    const box = $('#photos .walk'); if (box) this.ph = D.photos.slice(0, 8).map(u => { const e = document.createElement('figure'); e.innerHTML = `<img data-url="${u}" alt="">`; box.append(e); return e });
    this.ev = $$('#days .ev').map((e, i) => { const f = document.createElement('img'); f.className = 'a burst'; f.dataset.a = 'fire' + (i % 3 + 1); f.alt = ''; $('#days .sky2').append(f); return { e, f } });
  },
  fit({ sec, D }) { const p = sec('photos'); if (p) p.pin = Math.min(8, D.photos.length) * this.STEP + .55; sec('days').pin = this.ev.length * this.DAY + .65 },
  frame({ sec, put, seen, out, clamp, ease, W, H, tall, mx, my }) {
    const p = sec('photos'), d = sec('days');
    if (p && p.v) this.ph.forEach((e, i) => { // far away and small, then in front of you, then past you
      const u = p.t - i * this.STEP + .45, side = i % 2 ? 1 : -1, near = out(u / .75), past = clamp((u - .82) / .5), s = (.10 + .90 * near) * (1 + past * past * 1.1);
      seen(e, clamp(u * 5) * (1 - ease(clamp((u - .90) / .36)))); if (u > 0 && past < 1) put(e, side * W * (tall ? .012 : .20) * (near + past * past * (tall ? 14 : 1.7)) - mx * 14 * s, H * .02 * near - my * 8, s, 0);
    });
    if (d.v) this.ev.forEach(({ e, f }, i) => {
      const last = i === this.ev.length - 1, u = d.t - i * this.DAY + (i ? .12 : .3), gone = last ? 0 : clamp((u - .84) / .16), in_ = out(u / .3), side = [-.13, .12, -.02][i % 3];
      seen(e, ease(clamp(u / .16)) * (1 - gone)); if (u > 0 && gone < 1) put(e, -mx * 10, (1 - in_) * H * .07 - gone * H * .06, .86 + .14 * in_, 0);
      seen(f, clamp(u * 9) * (1 - .62 * clamp((u - .16) / .4)) * (1 - gone)); if (u > 0 && gone < 1) put(f, side * W - mx * 22, clamp(u) * H * .05 - my * 10, .12 + .95 * out(u / .55) + u * .08, side * 60);
    });
  },
};
