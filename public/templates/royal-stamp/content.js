/* The words of the invitation and the things a guest can touch.
   A real client: the wrapper page hands over src/data/clients/<slug>/invite.json ("card" holds the words of the printed card).
   Opened directly: the sample below. A line that is missing in the data is simply not shown. */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const SAMPLE = {
    ceremony: { timestamp: '2027-02-20T22:23:00+05:30' },
    assets: { music: '/template-assets/wedding-aanya-arjun/wedding-harp.mp3' },
    card: {
      words: ['Srirasthu', 'Subhamasthu', 'Avighnamasthu'], title: 'Wedding Invitation', groom: 'Arjun', with: 'With', bride: 'Aanya', request: 'You are invited', requestNote: 'to our wedding',
      groomNote: 'Son of', groomParents: 'Sri Mohan Rao & Smt. Kavitha', brideNote: 'Daughter of', brideParents: 'Sri Rajesh Varma & Smt. Lakshmi',
      dayHead: 'Wedding day', day: '20th February', year: '2027', time: 'Saturday, night at 10:23', venue: 'The Lake Palace', place: 'Udaipur, Rajasthan', dinner: 'Dinner from 7:00\u00a0p.m.', map: 'https://www.google.com/maps/search/?api=1&query=Lake+Palace+Udaipur',
      blessings: 'With the blessings of', elders: 'Sri Venkata Varma & Smt. Annapurna',
    },
  };
  let data = SAMPLE;
  try { const d = window.frameElement && window.frameElement.dataset.invite; if (d) data = JSON.parse(d); } catch { /* opened directly */ }
  const card = data.card || {}, el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; };

  /* the first screen shows the full names; everything after it the short ones, when they are given (brideShort, groomShort) */
  const inside = { ...card, bride: card.brideShort || card.bride, groom: card.groomShort || card.groom };
  $$('[data-t]').forEach(e => { const v = (e.closest('#page') ? inside : card)[e.dataset.t]; if (!v) return e.remove(); if (/ & /.test(v) && e.matches('h2,.parents')) { const [a, b] = v.split(' & '); e.append(el('span', '', a + ' & '), el('span', '', b)); } else e.textContent = v; });
  const map = $('.map'); if (card.map) map.href = card.map; else map.remove();
  window.inviteCard = inside;      // the 3D scene writes the gold words, the seal and the card from these
  const gods = ['ganesha', 'balaji', 'sai'];
  $('.gods').append(...(card.words || []).map((w, i) => { const s = el('span'), b = el('b'); b.style.setProperty('--pic', `url(art/${gods[i]}.webp)`); s.append(b, el('span', '', w)); return s; }));
  if (data !== SAMPLE) document.title = `${card.groom} & ${card.bride}`;

  /* RSVP: saved for the family's dashboard. The sample only shows how it feels. */
  const rsvp = $('#rsvp'), f = rsvp.querySelector('form'), say = f.querySelector('.say'); let people = 1;
  if (data !== SAMPLE && !(data.features && data.features.rsvp)) rsvp.remove();
  f.onclick = e => { const n = +e.target.dataset.step; if (n) { people = Math.min(20, Math.max(1, people + n)); $('#many').textContent = people; } };
  f.onchange = () => { say.textContent = ''; $('.many').hidden = f.attending.value !== 'yes'; };
  f.onsubmit = async e => {
    e.preventDefault(); const name = f.guestName.value.trim(), a = f.attending.value;
    f.guestName.setAttribute('aria-invalid', String(!name));
    if (!name) { say.textContent = 'Please write your name.'; return f.guestName.focus(); }
    if (!a) { say.textContent = 'Please choose your answer.'; return f.attending[0].focus(); }
    const b = f.querySelector('.send'); b.disabled = true; b.textContent = 'Sending…'; say.textContent = '';
    try {
      if (data !== SAMPLE) {
        const r = await fetch('/api/rsvp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug: data.slug, guestName: name, attending: a === 'yes', guestCount: a === 'yes' ? people : 0, honeypot: f.website.value }) });
        if (!r.ok) throw new Error(r.status);
      }
      const d = el('div', 'done'); d.tabIndex = -1; d.append(el('i', 'press'), el('h2', '', 'Thank you'), el('p', '', a === 'yes' ? `${name}, we look forward to seeing you.` : `${name}, thank you for letting us know.`)); f.replaceWith(d); d.focus({ preventScroll: true });
    } catch { say.textContent = 'It was not sent. Please check your internet and try again.'; b.disabled = false; b.textContent = 'Send RSVP'; }
  };

  /* scratch the gold to see the date; a guest who only scrolls sees it open by itself */
  const box = $('.scratch'), foil = box.querySelector('canvas'), pen = foil.getContext('2d', { willReadFrequently: true }), gold = new Image(); let shown = false, painted = 0, last = null, rubbed = 0;
  const paint = () => {
    if (shown || rubbed) return; const w = foil.clientWidth, h = foil.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (!w || !gold.complete || !gold.naturalWidth || painted === w) return;
    painted = w; foil.width = w * d; foil.height = h * d; pen.setTransform(d, 0, 0, d, 0, 0); pen.drawImage(gold, 0, 0, w, h);
    pen.textAlign = 'center'; pen.textBaseline = 'middle'; pen.fillStyle = '#4b0d18'; const s = Math.min(w * .15, 74);
    pen.font = `${s}px "Great Vibes",cursive`; pen.fillText('Scratch here', w / 2, h * .43); pen.font = `600 ${s * .38}px "Cormorant Garamond",Georgia,serif`; pen.fillText('to see the wedding date', w / 2, h * .43 + s * .86);
  };
  gold.onload = paint; gold.src = 'art/foil.webp'; addEventListener('resize', paint); document.fonts.load('40px "Great Vibes"').finally(() => { painted = 0; paint(); });
  const reveal = () => { if (shown) return; shown = true; box.closest('.turn').classList.add('clear'); };
  const rub = e => {
    if (shown) return; const r = foil.getBoundingClientRect(), x = (e.clientX - r.left) * foil.clientWidth / r.width, y = (e.clientY - r.top) * foil.clientHeight / r.height, from = last || [x, y];
    pen.globalCompositeOperation = 'destination-out'; pen.lineWidth = Math.max(42, foil.clientWidth * .13); pen.lineCap = pen.lineJoin = 'round'; pen.beginPath(); pen.moveTo(...from); pen.lineTo(x + .1, y); pen.stroke(); last = [x, y];
    if (++rubbed % 8 === 0) { const p = pen.getImageData(0, 0, foil.width, foil.height).data; let n = 0, all = 0; for (let i = 3; i < p.length; i += 4 * 97) { all++; if (p[i] < 90) n++; } if (n / all > .42) reveal(); }
  };
  foil.onpointerdown = e => { last = null; foil.setPointerCapture(e.pointerId); rub(e); };
  foil.onpointermove = e => { if (e.buttons || e.pointerType === 'touch') rub(e); };
  foil.onpointerup = foil.onpointercancel = () => { last = null; };
  $('.show').onclick = reveal;
  const date = $('#date'); addEventListener('scroll', () => { if (!shown && -date.getBoundingClientRect().top / Math.max(1, date.offsetHeight - innerHeight) > .62) reveal(); }, { passive: true });

  /* time left */
  const end = Date.parse((data.ceremony || {}).timestamp), count = $('.count');
  if (!(end > Date.now())) count.remove(); else { const tick = () => { const s = Math.max(0, Math.floor((end - Date.now()) / 1000)), v = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 }; count.querySelectorAll('b').forEach(b => { b.textContent = v[b.dataset.c]; }); }; tick(); setInterval(tick, 1000); }

  const see = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); see.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' }); $$('.rise').forEach(e => see.observe(e));

  /* the true height of the screen: on phones it changes when the address bar hides, and svh/lvh do not follow inside a frame */
  const tall = () => root.style.setProperty('--full', innerHeight + 'px'); addEventListener('resize', tall); tall();

  /* opening and music */
  const music = $('#music'), sound = $('#sound'), song = data.assets && data.assets.music;
  if (song) music.src = song; else sound.remove();
  music.volume = .55; music.onplay = music.onpause = () => sound.setAttribute('aria-pressed', String(!music.paused));
  sound.onclick = () => music.paused ? music.play().catch(() => {}) : music.pause();
  let was = false; document.addEventListener('visibilitychange', () => { if (document.hidden) { was = !music.paused; music.pause(); } else if (was) music.play().catch(() => {}); });
  history.scrollRestoration = 'manual'; scrollTo(0, 0);
  $('#open').onclick = () => {
    if (root.classList.contains('asked')) return;
    root.classList.add('asked'); if (song) music.play().catch(() => {});
    dispatchEvent(new Event('open-envelope')); if (root.classList.contains('flat')) root.classList.add('shown');
  };
  window.inviteStill = still;
})();
