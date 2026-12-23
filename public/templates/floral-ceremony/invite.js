/* Floral Ceremony. The words come from src/data/clients/<slug>/invite.json ("card"), handed over by the wrapper page.
   Opened directly, it shows the made-up sample below, so no family's details are ever written in this folder. */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; };
  const SAMPLE = { slug: '', features: { rsvp: true }, ceremony: { timestamp: '2030-02-10T11:00:00+05:30' }, card: {
    initials: 'SN', name: 'Sample Name', family: 'The Sample Family', doorLine: 'The Sample family invites you', title: 'Pushpalankarana Veduka', subtitle: 'Floral Adornment Ceremony',
    longDate: 'Sunday, 10 February 2030', weekday: 'Sunday', dayNumber: '10', monthYear: 'February 2030', time: 'From 11:00 AM', town: 'Your town',
    words: ['Srirasthu', 'Subhamasthu', 'Avighnamasthu'], eldersHead: 'With the blessings of', elders: 'The elders of the family', request: 'Please join us and bless our daughter.',
    hostsHead: 'Invited by', host: 'Host names', parentsHead: 'Daughter of', parents: 'Parents’ names', facts: [{ head: 'When', title: 'Sunday', note: '10 February 2030' }],
    venue: 'Our Home', address: ['Street', 'Town'], closing: 'With the best wishes of family and friends' } };
  let data = SAMPLE;
  try { const d = window.frameElement && window.frameElement.dataset.invite; if (d) data = JSON.parse(d); } catch { /* opened directly */ }
  const card = data.card || {};

  /* ---- words ---- */
  $$('[data-t]').forEach(e => { const v = card[e.dataset.t]; if (v) { e.textContent = v; if (/\n/.test(v)) e.classList.add('pre'); } else e.remove(); });
  $('#words').append(...(card.words || []).map(w => el('span', '', w)));
  $('#address').textContent = (card.address || []).join('\n');
  if (card.map) $('#map').href = card.map; else $('.go').remove();
  $('#facts').append(...(card.facts || []).map((f, i) => { const d = el('div', 'fact' + (i ? '' : ' main')); d.append(el('p', 'caps gold', f.head), el('h3', '', f.title), el('p', '', f.note)); return d; }));
  if (card.name) document.title = `${card.name} | ${card.title}`;

  /* ---- reveals: everything below appears as it is scrolled to, and again when the guest scrolls back up and returns ---- */
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  $$('header > *, .panel > :not(.two,.words), .words, .fam > *, .venue > *, footer > *').forEach(e => e.classList.add('bit'));
  $$('.panel, .fact, .count > div, .scratch, #again, form').forEach(e => e.classList.add('card'));
  const see = new IntersectionObserver(es => {
    let n = 0;
    es.forEach(({ target: e, isIntersecting: yes, boundingClientRect: r }) => {
      if (yes && !e.classList.contains('on')) { e.style.setProperty('--i', n++); e.classList.add('on'); if (e.id === 'cdBox') rollUp(); }
      else if (!yes && r.top > innerHeight * .9) e.classList.remove('on');
    });
  }, { rootMargin: '0px' });

  /* ---- doors ---- */
  const doors = $('#doors'), site = $('#site');
  history.scrollRestoration = 'manual'; scrollTo(0, 0);
  $('#open').onclick = () => {
    if (doors.classList.contains('go')) return;
    doors.classList.add('go'); site.inert = false; if (song) { play(); sound.classList.add('show'); } const wait = t => calm ? 0 : t;
    setTimeout(() => { site.classList.add('seen'); if (!calm) petals(); }, wait(800));
    setTimeout(() => { document.body.classList.add('in'); $$('.bit, .card').forEach(e => see.observe(e)); paint(); }, wait(1900));
  };

  /* ---- music: starts softly when the doors are opened, the Music on / Music off button stops and starts it ---- */
  const music = $('#music'), sound = $('#sound'), song = data.features && data.features.music && data.assets && data.assets.music;
  let fade, was = false;
  if (song) music.src = song; else { sound.remove(); music.remove(); }
  const play = () => { music.volume = 0; clearInterval(fade); music.play().then(() => { fade = setInterval(() => { music.volume = Math.min(.6, music.volume + .02); if (music.volume >= .6) clearInterval(fade); }, 70); }).catch(() => {}); };
  music.onplay = music.onpause = () => { sound.setAttribute('aria-pressed', String(!music.paused)); sound.querySelector('b').textContent = music.paused ? 'Music off' : 'Music on'; };
  sound.onclick = () => music.paused ? play() : music.pause();
  if (song) document.addEventListener('visibilitychange', () => { if (document.hidden) { was = !music.paused; music.pause(); } else if (was) play(); });

  /* ---- countdown ---- */
  const when = new Date((data.ceremony && data.ceremony.timestamp) || 0).getTime(), two = n => String(n).padStart(2, '0');
  const tick = () => {
    const left = (when - Date.now()) * roll, c = $('#count');
    if (left <= 0) {
      clearInterval(timer); c.classList.add('over'); c.removeAttribute('role');
      const today = left > -10 * 36e5; $('#cdTitle').textContent = today ? 'Today Is the Day' : 'Thank You';
      c.textContent = today ? 'We are celebrating today. Please join us!' : 'Thank you for your presence and blessings.'; return;
    }
    $('#cdD').textContent = Math.floor(left / 864e5); $('#cdH').textContent = two(Math.floor(left / 36e5) % 24); $('#cdM').textContent = two(Math.floor(left / 6e4) % 60); $('#cdS').textContent = two(Math.floor(left / 1e3) % 60);
  };
  let roll = 1; // 0 to 1 while the numbers roll up to the real time
  const rollUp = () => {
    if (calm || when < Date.now()) return; const t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / 1800); roll = Math.max(.0001, 1 - (1 - k) ** 3); tick(); if (k < 1) requestAnimationFrame(step); }; step(t0);
  };
  const timer = setInterval(tick, 1000); tick();

  /* ---- gold foil to scratch away ---- */
  const foil = $('#foil'), box = $('#card'), hint = $('#hint'), again = $('#again'), ctx = foil.getContext('2d', { willReadFrequently: true }), gold = new Image();
  let open = false, down = false, last = null, size = '';
  gold.src = 'art/foil.webp'; gold.onload = () => { size = ''; paint(); };
  function paint() {
    const w = box.clientWidth, h = box.clientHeight, r = Math.min(devicePixelRatio || 1, 2);
    if (!w || open || size === w + 'x' + h) return; size = w + 'x' + h;
    foil.width = w * r; foil.height = h * r; ctx.setTransform(r, 0, 0, r, 0, 0); ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#d8ab4c'; ctx.fillRect(0, 0, w, h); if (gold.naturalWidth) ctx.drawImage(gold, 0, 0, w, h);
    ctx.strokeStyle = 'rgba(92,62,10,.5)'; ctx.strokeRect(9.5, 9.5, w - 19, h - 19);
    ctx.globalCompositeOperation = 'destination-out'; ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = 46; hint.hidden = false; hint.style.display = '';
  }
  const show = yes => { open = yes; foil.style.opacity = yes ? 0 : 1; foil.style.pointerEvents = yes ? 'none' : ''; hint.style.display = yes ? 'none' : ''; box.classList.toggle('scratched', yes); again.textContent = yes ? 'Scratch again' : 'Show the date'; if (!yes) { size = ''; paint(); } };
  const at = e => { const b = foil.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const rub = e => { const p = at(e); ctx.beginPath(); ctx.moveTo(...(last || p)); ctx.lineTo(p[0] + .01, p[1]); ctx.stroke(); last = p; hint.style.display = 'none'; };
  foil.onpointerdown = e => { down = true; last = null; foil.setPointerCapture(e.pointerId); rub(e); };
  foil.onpointermove = e => { if (down) rub(e); };
  foil.onpointerup = foil.onpointercancel = () => {
    if (!down) return; down = false;
    const d = ctx.getImageData(0, 0, foil.width, foil.height).data; let clear = 0, all = 0;
    for (let i = 3; i < d.length; i += 160) { all++; if (d[i] < 40) clear++; }
    if (clear / all > .42) show(true);
  };
  again.onclick = () => show(!open);
  addEventListener('resize', () => paint());

  /* ---- falling rose petals ---- */
  function petals() {
    const c = $('#petals'), x = c.getContext('2d'), r = Math.min(devicePixelRatio || 1, 2); let w, h;
    const fit = () => { w = innerWidth; h = innerHeight; c.width = w * r; c.height = h * r; }; fit(); addEventListener('resize', fit);
    const tones = [['#f9ccd8', '#dc7d98'], ['#d8386a', '#8d0f3a'], ['#fbeadf', '#e3bfa9'], ['#f3aabd', '#c4587a']];
    const all = Array.from({ length: w > 900 ? 22 : 11 }, (_, i) => ({ x: Math.random() * w, y: -Math.random() * h * 1.1, s: 7 + Math.random() * 8, v: 26 + Math.random() * 30, a: Math.random() * 6, b: Math.random() * 6, t: tones[i % 4], vx: 0, vy: 0 }));
    // the first petals burst out of the opening doors
    all.forEach((p, i) => { if (i % 3 === 2) return; const a = Math.random() * 6.3, f = (.5 + Math.random()) * Math.min(w, 900) * .9; p.x = w / 2; p.y = h * .45; p.vx = Math.cos(a) * f; p.vy = Math.sin(a) * f - 120; });
    let t0 = performance.now();
    const step = t => {
      requestAnimationFrame(step); if (document.hidden) { t0 = t; return; }
      const d = Math.min(.05, (t - t0) / 1000); t0 = t; x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, w, h);
      all.forEach(p => {
        p.y += p.v * d; p.a += d * .9; p.b += d * 1.5; p.x += Math.sin(p.a) * 22 * d + p.vx * d; p.y += p.vy * d; p.vx *= 1 - 1.9 * d; p.vy *= 1 - 1.9 * d; if (p.y > h + 20) { p.y = -20; p.x = Math.random() * w; }
        x.save(); x.translate(p.x, p.y); x.rotate(p.a * .7); x.scale(1, .35 + .65 * Math.abs(Math.cos(p.b)));
        const g = x.createLinearGradient(0, -p.s, 0, p.s); g.addColorStop(0, p.t[0]); g.addColorStop(1, p.t[1]); x.fillStyle = g; x.globalAlpha = .88;
        x.beginPath(); x.moveTo(0, p.s); x.bezierCurveTo(-p.s * 1.15, p.s * .3, -p.s, -p.s, -p.s * .16, -p.s * .86); x.quadraticCurveTo(0, -p.s * .66, p.s * .16, -p.s * .86); x.bezierCurveTo(p.s, -p.s, p.s * 1.15, p.s * .3, 0, p.s); x.fill(); x.restore();
      });
    };
    requestAnimationFrame(step);
  }

  /* ---- RSVP: saved for the family's dashboard ---- */
  const f = $('#form'), out = f.querySelector('.say'), send = f.querySelector('.solid');
  if (!(data.features && data.features.rsvp)) $('#rsvp').remove();
  f.attending.onchange = () => { $('#many').hidden = f.attending.value === 'no'; };
  f.onsubmit = async e => {
    e.preventDefault(); const name = f.guestName.value.trim(), a = f.attending.value;
    f.guestName.setAttribute('aria-invalid', String(!name)); f.attending.setAttribute('aria-invalid', String(!a));
    if (!name) { out.textContent = 'Please write your name.'; return f.guestName.focus(); }
    if (!a) { out.textContent = 'Please tell us if you can attend.'; return f.attending.focus(); }
    send.disabled = true; send.textContent = 'Sending…'; out.textContent = '';
    try {
      if (data !== SAMPLE) {
        const r = await fetch('/api/rsvp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug: data.slug, guestName: name, attending: a === 'yes', guestCount: a === 'yes' ? Math.min(20, Math.max(1, +f.guestCount.value || 1)) : 0, message: f.message.value.trim(), honeypot: f.website.value }) });
        if (!r.ok) throw new Error(r.status);
      }
      const d = el('div', 'done'); d.tabIndex = -1; d.append(el('h3', '', 'Thank you'), el('p', '', a === 'yes' ? `${name}, we look forward to seeing you.` : `${name}, thank you for letting us know.`)); f.replaceChildren(d); d.focus({ preventScroll: true });
    } catch { out.textContent = 'Your reply was not sent. Please try again in a moment.'; send.disabled = false; send.textContent = 'Send RSVP'; }
  };
})();
