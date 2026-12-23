/* The words of the invitation.
   A real client: the wrapper page hands over src/data/clients/<slug>/invite.json ("card" holds the words of the printed card).
   Opened from the gallery: the sample below. A line that is missing in the data is simply not shown. */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement;
  const SAMPLE = {
    assets: { music: '/template-assets/wedding-aanya-arjun/wedding-harp.mp3' },
    card: {
      words: ['Srirasthu', 'Subhamasthu', 'Avighnamasthu'], title: 'Wedding Invitation', bride: 'Aanya', with: 'With', groom: 'Arjun', request: 'You are invited', requestNote: 'to our wedding',
      brideNote: 'Daughter of', brideParents: 'Sri Rajesh Varma & Smt. Lakshmi', groomNote: 'Son of', groomParents: 'Sri Mohan Rao & Smt. Kavitha',
      dayHead: 'Wedding day', day: '20th February', year: '2027', time: 'Saturday, morning at 9:15',
      venue: 'The Lake Palace', place: 'Udaipur, Rajasthan', dinner: 'Dinner from 7:00\u00a0p.m.', pin: '24.5753,73.6800', map: 'https://www.google.com/maps/search/?api=1&query=Lake+Palace+Udaipur',
      blessings: 'With the blessings of', elders: 'Sri Venkata Varma & Smt. Annapurna',
    },
  };
  let data = SAMPLE;
  try { const d = window.frameElement && window.frameElement.dataset.invite; if (d) data = JSON.parse(d); } catch { /* opened directly */ }
  const card = data.card || {}, el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; };

  /* the opening card shows the full names; every screen after it the short ones, when they are given (brideShort, groomShort) */
  const inside = { ...card, bride: card.brideShort || card.bride, groom: card.groomShort || card.groom };
  $$('[data-t]').forEach(e => { const v = (e.closest('#page') ? inside : card)[e.dataset.t]; if (v) { if (/ & /.test(v) && e.matches('h2,.parents')) { const [a, b] = v.split(' & '); e.append(el('span', '', a + ' & '), el('span', '', b)); } else e.textContent = v; } else e.remove(); });
  const map = $('.map'); if (card.map) map.href = card.map; else $('.find').remove();
  window.inviteCard = inside;    // scene.js makes the solid gold words from these
  const gods = ['ganesha', 'balaji', 'sai'];
  $('.gods').append(...(card.words || []).map((w, i) => { const s = el('span'), b = el('b'); b.style.setProperty('--pic', `url(palace/${gods[i]}.webp)`); s.append(b, el('span', '', w)); return s; }));
  if (data !== SAMPLE) document.title = `${card.bride} & ${card.groom}`;

  /* RSVP: saved for the family's dashboard. The gallery sample only shows how it feels. */
  const rsvp = $('#rsvp'), f = rsvp.querySelector('form'), out = f.querySelector('.say'); let people = 1;
  if (data !== SAMPLE && !(data.features && data.features.rsvp)) rsvp.remove();
  f.onclick = e => { const n = +e.target.dataset.step; if (n) { people = Math.min(20, Math.max(1, people + n)); $('#many').textContent = people; } };
  f.onchange = () => { out.textContent = ''; $('.many').hidden = f.attending.value !== 'yes'; };
  f.onsubmit = async e => {
    e.preventDefault(); const name = f.guestName.value.trim(), a = f.attending.value;
    f.guestName.setAttribute('aria-invalid', String(!name));
    if (!name) { out.textContent = 'Please write your name.'; return f.guestName.focus(); }
    if (!a) { out.textContent = 'Please choose Yes or Sorry.'; return f.attending[0].focus(); }
    const b = f.querySelector('.send'); b.disabled = true; b.textContent = 'Sending…'; out.textContent = '';
    try {
      if (data !== SAMPLE) {
        const r = await fetch('/api/rsvp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug: data.slug, guestName: name, attending: a === 'yes', guestCount: a === 'yes' ? people : 0, honeypot: f.website.value }) });
        if (!r.ok) throw new Error(r.status);
      }
      const d = el('div', 'done'); d.tabIndex = -1; d.append(el('h2', '', 'Thank you'), el('p', '', a === 'yes' ? `${name}, we look forward to seeing you.` : `${name}, thank you for letting us know.`)); f.replaceWith(d); d.focus({ preventScroll: true }); if (a === 'yes') dispatchEvent(new Event('party'));
    } catch { out.textContent = 'It was not sent. Please check your internet and try again.'; b.disabled = false; b.textContent = 'Send RSVP'; }
  };

  /* names and dates are written letter by letter; screen readers still get the whole word */
  $$('.spell').forEach(h => {
    let n = 0; const all = h.textContent, walk = p => [...p.childNodes].forEach(c => {
      if (c.nodeType !== 3) return walk(c);
      const f = document.createDocumentFragment();
      c.textContent.split(/( )/).forEach(w => { if (w === ' ') return f.append(' '); const s = el('span', 'word'); [...w].forEach(ch => { const i = el('i', '', ch); i.style.setProperty('--n', n++); s.append(i); }); f.append(s); });
      c.replaceWith(f);
    });
    walk(h); h.setAttribute('aria-label', all); h.setAttribute('role', h.matches('p') ? 'text' : 'heading'); if (!h.matches('p')) h.setAttribute('aria-level', h.tagName[1]); [...h.children].forEach(c => c.setAttribute('aria-hidden', 'true'));
  });

  /* words appear as they come into view */
  const see = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); see.unobserve(e.target); } }), { rootMargin: '0px 0px -3% 0px' });
  $$('#page .rise').forEach(e => { if (!e.closest('#hero,.near-far')) see.observe(e); });

  const papers = $$('#letter,#rsvp'), deep = $$('.near-far');
  /* the venue's text appears together with its gold name and is carried up together with it (same numbers as in scene.js) */
  const near = () => { const H = innerHeight; deep.forEach(e => { const r = e.getBoundingClientRect(), up = Math.max(0, -r.top) / H; e.classList.toggle('here', r.top < H * .22 && r.bottom > H * .1); e.style.opacity = Math.min(1, Math.max(0, 1 - (up - .34) / .22)).toFixed(3); }); };
  addEventListener('scroll', near, { passive: true }); addEventListener('resize', near); near();
  /* flowers on the letter move at different speeds and turn a little */
  const move = () => { papers.forEach(l => { const r = l.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) return; const m = r.top + r.height / 2 - innerHeight / 2; l.querySelectorAll('[data-move]').forEach(e => e.style.setProperty('--y', (m * e.dataset.move).toFixed(1) + 'px') || e.style.setProperty('--t', (m * e.dataset.move * .09).toFixed(2) + 'deg')); }); };
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) { addEventListener('scroll', move, { passive: true }); move(); }

  /* the true height of the screen: on phones it changes when the address bar hides, and svh/lvh do not follow inside a frame */
  const tall = () => root.style.setProperty('--full', innerHeight + 'px'); addEventListener('resize', tall); tall();

  /* opening and music */
  const music = $('#music'), sound = $('#sound'), song = data.assets && data.assets.music;
  if (song) music.src = song; else sound.remove();
  music.volume = .55;
  const say = () => { sound.setAttribute('aria-pressed', String(!music.paused)); };
  music.onplay = music.onpause = say;
  sound.onclick = () => music.paused ? music.play().catch(() => {}) : music.pause();
  let was = false; document.addEventListener('visibilitychange', () => { if (document.hidden) { was = !music.paused; music.pause(); } else if (was) music.play().catch(() => {}); });
  history.scrollRestoration = 'manual'; scrollTo(0, 0);
  $('#open').onclick = () => {
    if (root.classList.contains('asked')) return;
    root.classList.add('asked'); if (song) music.play().catch(() => {});
    dispatchEvent(new Event('open-curtain'));
    if (root.classList.contains('flat')) root.classList.add('shown');
  };
})();
