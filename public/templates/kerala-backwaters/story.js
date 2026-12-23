/* What only this template does: the photographs land on each other like prints on a table. */
window.TPL = {
  STEP: .62, // screens of scrolling for one photograph
  init({ D, $ }) {
    const box = $('#photos .pile'); if (!box) return;
    this.ph = D.photos.slice(0, 8).map((u, i) => { const e = document.createElement('figure'); e.innerHTML = `<img data-url="${u}" alt="">`; box.append(e); return { e, r: [-3.2, 2.4, -1.6, 3.4, -2.6, 1.8, -3, 2][i], x: [-.5, .6, -.2, .45, -.6, .3, -.4, .5][i] } });
  },
  fit({ sec, D }) { const s = sec('photos'); if (s) s.pin = Math.min(8, D.photos.length) * this.STEP + .35 },
  frame({ sec, put, seen, out, clamp, W, H, tall, mx, my }) {
    const p = sec('photos'); if (!p || !p.v) return;
    this.ph.forEach(({ e, r, x }, i) => {
      const u = (p.t - i * this.STEP + .5) / .55, a = out(u), over = clamp((p.t - (i + 1) * this.STEP + .4) / 1.4); // falls into place, then lies a little deeper under the next one
      seen(e, u <= 0 ? 0 : 1); if (u > 0) put(e, x * W * (tall ? .035 : .05) - mx * (6 + i * 2), H * 1.02 * (1 - a) - my * 4, (1.12 - .12 * a) * (1 - over * .05), r * a + (1 - a) * r * 4);
    });
  },
};
