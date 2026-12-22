/* The things a guest can touch: the envelope, the gold scratch card over the date, the map that unfolds.
   Nobody can miss anything: a guest who scrolls on without touching sees each of them open by itself. */
(() => {
  const $ = s => document.querySelector(s), still = matchMedia('(prefers-reduced-motion:reduce)').matches, wait = ms => new Promise(r => setTimeout(r, still ? 0 : ms));

  /* ---- envelope ---- */
  const env = $('.env'), sheet = $('.names'); let opened = false;
  const letter = async () => {
    if (opened) return; opened = true; env.disabled = true; env.classList.add('open');
    const E = env.getBoundingClientRect(), S = sheet.getBoundingClientRect(), k = Math.min(.92 * E.width / S.width, 1), dy = E.top + E.height * .04 - S.top;
    const show = Math.min(100, E.height * .9 / (S.height * k) * 100), at = (y, z) => `translateY(${y}px) scale(${z})`;
    sheet.style.transformOrigin = '50% 0';
    if (still) { sheet.classList.add('out'); env.classList.add('gone'); return; }
    await wait(1050); sheet.classList.add('out');
    const up = Math.max(dy - E.height * .72, 14 - S.top + env.parentElement.getBoundingClientRect().top);
    sheet.animate([
      { transform: at(dy, k), clipPath: `inset(0 0 ${100 - show}% 0)`, easing: 'cubic-bezier(.4,0,.3,1)' },
      { transform: at(up, k), clipPath: `inset(0 0 ${Math.max(0, 100 - show * 1.75)}% 0)`, offset: .48, easing: 'cubic-bezier(.5,0,.15,1)' },
      { transform: at(0, 1), clipPath: 'inset(-20% -20% -20% -20%)' }], { duration: 2300, fill: 'backwards' });
    await wait(1000); sheet.style.zIndex = 6; env.classList.add('gone');
  };
  env.onclick = letter;

  /* ---- scratch card ---- */
  const card = $('.scratch'), foil = card.querySelector('canvas'), pen = foil.getContext('2d', { willReadFrequently: true }); let shown = false, painted = 0, last = null, rubbed = 0;
  const gold = new Image(); gold.src = 'palace/foil.webp';
  const paint = () => {
    if (shown || rubbed) return; const w = foil.clientWidth, h = foil.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (!w || !gold.complete || painted === w) return;
    painted = w; foil.width = w * d; foil.height = h * d; pen.setTransform(d, 0, 0, d, 0, 0); pen.drawImage(gold, 0, 0, w, h);
    pen.textAlign = 'center'; pen.textBaseline = 'middle'; pen.fillStyle = '#4b1a10';
    const f = Math.min(w * .098, 50); pen.font = `600 ${f}px "Bodoni Moda",Didot,serif`; pen.fillText('Scratch here', w / 2, h * .44); pen.font = `600 ${f * .52}px "Cormorant Garamond",Georgia,serif`; pen.fillText('to see the wedding date', w / 2, h * .44 + f * 1.05);
  };
  let tries = 0; gold.onerror = () => { if (tries++ < 4) setTimeout(() => { gold.src = 'palace/foil.webp?' + tries; }, 700 * tries); };
  gold.onload = paint; addEventListener('resize', paint); document.fonts.ready.then(() => { painted = 0; paint(); });
  const reveal = async quick => {
    if (shown) return; shown = true; card.classList.add('clear'); if (!quick) dispatchEvent(new Event('party'));
    await wait(quick ? 200 : 1300); card.classList.add('gone'); dispatchEvent(new Event('date-open'));
  };
  const rub = e => {
    if (shown) return; const r = foil.getBoundingClientRect(), x = (e.clientX - r.left) * foil.clientWidth / r.width, y = (e.clientY - r.top) * foil.clientHeight / r.height, from = last || [x, y];
    pen.globalCompositeOperation = 'destination-out'; pen.lineWidth = Math.max(40, foil.clientWidth * .13); pen.lineCap = pen.lineJoin = 'round'; pen.beginPath(); pen.moveTo(...from); pen.lineTo(x + .1, y); pen.stroke(); last = [x, y];
    if (++rubbed % 8 === 0) { const p = pen.getImageData(0, 0, foil.width, foil.height).data; let n = 0, all = 0; for (let i = 3; i < p.length; i += 4 * 97) { all++; if (p[i] < 90) n++; } if (n / all > .42) reveal(); }
  };
  foil.onpointerdown = e => { last = null; foil.setPointerCapture(e.pointerId); rub(e); };
  foil.onpointermove = e => { if (e.buttons || e.pointerType === 'touch') rub(e); };
  foil.onpointerup = foil.onpointercancel = () => { last = null; };
  card.querySelector('button').onclick = () => reveal();
  card.onmousemove = e => { const r = card.getBoundingClientRect(); card.style.setProperty('--rx', ((.5 - (e.clientY - r.top) / r.height) * 12).toFixed(1) + 'deg'); card.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 14).toFixed(1) + 'deg'); };
  card.onmouseleave = () => { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); };

  /* ---- scrolled past without touching ---- */
  const part = e => { const r = e.getBoundingClientRect(); return -r.top / Math.max(1, r.height - innerHeight); };
  const check = () => { if (!opened && part($('#letter')) > .62) letter(); if (!shown && part($('#stage article')) > .5) reveal(true); };
  addEventListener('scroll', check, { passive: true });

  /* ---- the real map unfolds when the pointer is on the button ---- */
  const find = $('.find'), pin = window.inviteCard.pin;
  if (find && pin && matchMedia('(hover:hover)').matches) {
    const box = find.querySelector('.unfold');
    new IntersectionObserver((es, o) => { if (!es[0].isIntersecting) return; o.disconnect(); const f = document.createElement('iframe'); f.title = 'Map'; f.tabIndex = -1; f.src = `https://maps.google.com/maps?q=${encodeURIComponent(pin)}&z=16&output=embed`; box.append(f); find.classList.add('has'); }, { rootMargin: '60%' }).observe(find);
    box.onclick = () => find.querySelector('a').click();
  }

  /* ---- gold and rose petals thrown in the air ---- */
  const sky = $('#party'), ink = sky.getContext('2d'); let bits = [], run = 0;
  const throwIt = now => {
    const dt = Math.min(.04, (now - run) / 1000 || .016); run = now; ink.clearRect(0, 0, sky.width, sky.height);
    bits = bits.filter(b => b.y < innerHeight + 30 && b.life > 0);
    bits.forEach(b => { b.vy += 620 * dt; b.vx *= 1 - 1.3 * dt; b.vy *= 1 - 1.5 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.s * dt; b.life -= dt; ink.save(); ink.globalAlpha = Math.min(1, b.life * 1.4); ink.translate(b.x, b.y); ink.rotate(b.a); ink.scale(1, Math.cos(b.a * 1.7)); ink.fillStyle = b.c; ink.beginPath(); ink.ellipse(0, 0, b.r, b.r * b.f, 0, 0, 7); ink.fill(); ink.restore(); });
    if (bits.length) requestAnimationFrame(throwIt); else sky.style.display = 'none';
  };
  addEventListener('party', () => {
    if (still) return; sky.width = innerWidth; sky.height = innerHeight; sky.style.display = 'block'; const was = bits.length, C = ['#f6d58a', '#d9a441', '#fff1c9', '#c92f5e', '#f3a3b8', '#fff7ec'];
    for (let i = 0; i < 130; i++) { const a = Math.random() * 6.28, v = 260 + Math.random() * 900; bits.push({ x: innerWidth / 2, y: innerHeight * .5, vx: Math.cos(a) * v * Math.min(1, innerWidth / 900), vy: Math.sin(a) * v - 320, a, s: (Math.random() - .5) * 11, r: 4 + Math.random() * 7, f: .35 + Math.random() * .4, c: C[i % 6], life: 2 + Math.random() * 1.6 }); }
    if (!was) { run = performance.now(); requestAnimationFrame(throwIt); }
  });
})();
