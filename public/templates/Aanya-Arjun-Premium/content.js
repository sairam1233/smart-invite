/* The words of the invitation.
   A real client: the wrapper page hands over src/data/clients/<slug>/invite.json ("card" holds the words of the printed card).
   Opened from the gallery: the sample below. A line that is missing in the data is simply not shown. */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement;
  const SAMPLE = {
    assets: { music: '/template-assets/wedding-aanya-arjun/wedding-harp.mp3' },
    card: {
      words: ['Srirasthu', 'Subhamasthu', 'Avighnamasthu'], title: 'Wedding Invitation',
      blessings: 'With the blessings of our elders', hosts: 'Sri Rajesh Varma & Smt. Lakshmi',
      request: ['Solicit your gracious presence with family & friends', 'on the auspicious occasion of the marriage', 'of our daughter'],
      bridePrefix: 'Chy. La. Sow.', bride: 'Aanya', with: 'With', groomPrefix: 'Chy.', groom: 'Arjun', groomNote: 'Son of Sri Mohan Rao & Smt. Kavitha of Hyderabad',
      blocks: [
        { head: 'Sumuhurtham', day: 'Saturday', big: '20th February 2027', text: ['Morning at 9:15', 'Rohini Nakshatram'] },
        { head: 'Venue', big: 'The Lake Palace', text: ['Udaipur, Rajasthan'], map: 'https://www.google.com/maps/search/?api=1&query=Lake+Palace+Udaipur' },
        { head: 'Dinner', big: 'from 7:00\u00a0p.m. onwards', text: ['at the marriage venue'] },
      ],
      invitedLabel: 'Invited by', invitedBy: 'Sri Rajesh Varma & Smt. Lakshmi', complimentsLabel: 'With best compliments from :', compliments: 'Near & Dear',
    },
  };
  let data = SAMPLE;
  try { const d = window.frameElement && window.frameElement.dataset.invite; if (d) data = JSON.parse(d); } catch { /* opened directly */ }
  const card = data.card || {}, el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; };

  $$('[data-t]').forEach(e => { const v = card[e.dataset.t]; if (v) { if (/ & /.test(v) && e.matches('h2')) { const [a, b] = v.split(' & '); e.append(el('span', '', a + ' & '), el('span', '', b)); } else e.textContent = v; } else e.remove(); });
  $$('[data-lines]').forEach(e => (card[e.dataset.lines] || []).forEach(l => e.append(el('span', '', l + ' '))));
  const gods = ['ganesha', 'balaji', 'sai'];
  (card.words || []).forEach((w, i) => { const li = el('li'), im = el('img'); im.src = `palace/${gods[i]}.webp`; im.alt = ''; li.append(el('span', '', w), im); $('.words').append(li); });
  (card.blocks || []).forEach((b, i) => {
    const a = el('article'), d = el('div', 'near-far');
    d.append(el('h3', 'rise', b.head)); if (b.day) d.append(el('p', 'day rise', b.day)); d.append(el('p', 'big spell rise', b.big));
    (b.text || []).forEach(t => d.append(el('p', 'rise', t)));
    if (b.map) { const m = el('a', 'map rise', 'Open in Google Maps'); m.href = b.map; m.target = '_blank'; m.rel = 'noopener'; d.append(m); }
    a.append(d); $(i ? '#evening' : '#stage').append(a);
  });
  if (data !== SAMPLE) document.title = `${card.bride} & ${card.groom}`;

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
  const see = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); see.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('#page .rise').forEach(e => { if (!e.closest('#hero')) see.observe(e); });

  const letter = $('#letter'), moving = $$('[data-move]'), deep = $$('.near-far');
  /* text comes forward from the distance, rests while it is read, then passes by */
  const fly = () => { const H = innerHeight; deep.forEach(e => {
    const r = e.parentElement.getBoundingClientRect(); if (r.bottom < -50 || r.top > H + 50) return;
    const a = Math.min(1, Math.max(0, (H * .62 - r.top) / (H * .62))), b = Math.min(1, Math.max(0, 1 - (r.bottom - H * .55) / (H * .5))), s = a * a * (3 - 2 * a), q = b * b;
    e.style.transform = `translateZ(${(-620 * (1 - s) + 330 * q).toFixed(1)}px) rotateX(${(16 * (1 - s) - 7 * q).toFixed(2)}deg)`; e.style.opacity = (s * (1 - q)).toFixed(3); e.style.visibility = s * (1 - q) < .01 ? 'hidden' : '';
  }); };
  /* flowers on the letter move at different speeds and turn a little */
  const move = () => { fly(); const r = letter.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) return; const m = r.top + r.height / 2 - innerHeight / 2; moving.forEach(e => e.style.setProperty('--y', (m * e.dataset.move).toFixed(1) + 'px') || e.style.setProperty('--t', (m * e.dataset.move * .09).toFixed(2) + 'deg')); };
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) { addEventListener('scroll', move, { passive: true }); move(); }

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
