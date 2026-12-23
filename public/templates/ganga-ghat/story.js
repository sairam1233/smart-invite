/* What only this template does: photographs that rise at different depths, and one floating lamp for every function. */
window.TPL = {
  init({ D, $, $$ }) {
    const box = $('#photos .all');
    if (box) { // x (% of the width), width, start (screens), speed: near photographs are bigger and pass faster
      const wide = [[7, 27, .35, 1.12], [66, 30, .62, 1.3], [38, 21, .95, .95], [5, 23, 1.38, 1.05], [70, 21, 1.62, 1.0], [34, 29, 1.86, 1.25], [4, 25, 2.32, 1.1], [68, 26, 2.5, 1.2]];
      const tall = [[5, 60, .30, 1.1], [44, 51, .78, 1.28], [4, 48, 1.22, 1.0], [36, 60, 1.58, 1.2], [5, 58, 2.06, 1.1], [42, 53, 2.46, 1.25], [6, 60, 2.88, 1.1], [40, 55, 3.3, 1.2]];
      this.ph = D.photos.slice(0, 8).map((u, i) => { const e = document.createElement('figure'); e.innerHTML = `<img data-url="${u}" alt="">`; box.append(e); return { e, wide: wide[i], tall: tall[i], r: [-2.2, 1.6, -1, 2, -1.6, 1.2, -2, 1.4][i] } });
    }
    this.ev = $$('.lamp').map(e => ({ e, d: $('.dy', e), x: $('.tx', e) }));
    $('.far').innerHTML = [[8, .5, 5], [19, 5, 8], [31, 1.5, 5.5], [43, 9, 10], [57, 2, 6], [66, 7, 9], [79, 1, 5], [91, 5, 8]].map(([x, y, w], i) => `<i style="--x:${x}%;--y:${y}%;--w:${w};--d:${2.4 + i * .31}s"><img data-a="diya"></i>`).join('');
    $('.sea').innerHTML = [[2, 14, 15], [23, 3, 8], [36, 27, 20], [52, 6, 10], [66, 17, 15], [84, 4, 9], [90, 31, 22], [12, 38, 23]].map(([x, y, w], i) => `<i style="--x:${x}%;--y:${y}%;--w:${w};--d:${2.6 + i * .33}s"><img data-a="diya"></i>`).join('');
  },
  fit({ sec, tall, D }) { const s = sec('photos'); if (s) { const n = Math.min(8, D.photos.length); s.pin = Math.max(.7, (tall ? .30 + n * .44 : .35 + n * .31) - .1) } }, // as long as there are photographs
  frame({ sec, put, seen, out, ease, clamp, W, H, tall, mx, my }) {
    const p = sec('photos');
    if (p && p.v) for (const q of this.ph) { const [x, w, at, sp] = tall ? q.tall : q.wide, y = (at - p.t) * sp; q.w !== w && (q.e.style.width = (q.w = w) + 'vw'); put(q.e, x / 100 * W - mx * 16 * sp, y * H + H * .1 - my * 8, 1, q.r * (1 + y * .5)) }
    const d = sec('days');
    if (d && d.v) this.ev.forEach(({ e, d: dy, x }, i) => {
      const u = d.t - i * .85, side = i % 2 ? 1 : -1, last = i === this.ev.length - 1, a = out((u + .52) / .60), b = last ? 0 : ease(clamp((u - .30) / .42)); // comes from far away, waits, floats past
      seen(e, u < -.52 || b >= 1 ? 0 : 1); if (u < -.52 || b >= 1) return;
      seen(dy, clamp((u + .52) / .16) * (1 - clamp((b - .8) / .2))); put(dy, W * ((tall ? .30 : .24) * side * (1 - a) + (tall ? 1.15 : .74) * side * b) - mx * 20, -H * .30 * (1 - a) + H * .16 * b, (.16 + .84 * a) * (1 + b * .35), 0);
      const o = clamp((u + .20) / .22) * (1 - clamp(b * 2.6)); seen(x, o); put(x, 0, (1 - out((u + .2) / .3)) * 34 - b * 60, 1, 0);
    });
  },
};
