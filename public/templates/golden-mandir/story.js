/* What only this template does: plaques that swing in, the ring of photographs, the lotuses. */
window.TPL = {
  init({ D, S, $, $$ }) {
    const row = $('.row'); if (row) row.classList.add(D.n < 4 ? 'few' : D.n > 4 ? 'many4' : 'four');
    if (D.photos) {
      const n = Math.max(9, D.photos.length), ring = $('#ring'); this.ph = [];
      for (let i = 0; i < Math.min(n, 12); i++) { const p = document.createElement('div'); p.className = 'ph'; p.innerHTML = `<img data-url="${D.photos[i % D.photos.length]}" alt="">`; ring.append(p); this.ph.push(p) }
      const big = D.photos; $('#big .mn img').dataset.url = big[innerWidth < innerHeight ? 1 % big.length : 0]; // the second photograph suits a tall screen better
    }
    this.pl = $$('.plaque');
    $('.lts').innerHTML = [[6, 78, 25, 0], [36, 88, 20, 1], [60, 91, 27, 0], [22, 95, 17, 1], [84, 84, 15, 1]].map(([x, y, w, k], i) => `<i style="--x:${x}%;--y:calc(var(--h)*${(y / 100 - .06)});--w:min(${w}vw,calc(var(--h)*${w * .0095}));--d:${2.6 + i * .37}s"><img data-a="${k ? 'lotus-pair' : 'lotus'}"></i>`).join('');
  },
  frame({ sec, put, out, clamp, W, H, tall, mx, my }, time) {
    const d = sec('days'); if (d && d.v) this.pl.forEach((e, i) => { const a = out((d.t + .55 - i * .13) / .8); put(e, 0, (1 - a) * H * .75 - clamp(d.t - .4, 0, 2) * H * (.02 + (i % 2) * .035), 1, (1 - a) * (i % 2 ? -9 : 9)) });
    const r = sec('ring'); if (r && r.v) { const rx = W * (tall ? .47 : .385), ry = H * (tall ? .335 : .30), pd = this.ph[0].offsetWidth, n = this.ph.length, a0 = r.t * 1.15 + time * .035, come = out((r.t + .9) / 1.1);
      this.ph.forEach((e, i) => { const a = a0 + i / n * Math.PI * 2, z = Math.sin(a), s = .84 + z * .22; put(e, W / 2 + Math.cos(a) * rx * (.5 + .5 * come) - pd / 2 - mx * 14 * s, H / 2 + z * ry * (.4 + .6 * come) - pd / 2 - my * 8 * s, s, 0); const k = z > 0 ? 20 : 5; if (e._z !== k) e.style.zIndex = e._z = k }) }
  },
};
