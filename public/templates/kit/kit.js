/* One long scroll through scenes. Each <section class="s"> is a scene; every layer in it moves at its own depth.
   Section:  data-pin="1.5"  stays on screen for that many screens of scrolling   data-per="0.8"  plus this much for every event
             data-h="auto"   as tall as its content (default: one screen)          data-over=".3"  slides over the end of the scene before
             data-in=".6"    dissolves in, in place, instead of coming from below        data-out=".6"   stays in place while the next scene arrives
             data-if="venue" left out when the client has no such detail
   Layer:    data-k="0 y0 s1 o1 | 1.2 y-20 s1.4 o0"   keys: time in screens, x/y in % of the screen, s size, r degrees, o seen. "~" first = even speed
             data-kp = the same for upright phones, data-m="12" = follows the mouse by so many pixels
   Water:    <canvas data-water="river" data-wave="5"> paints art/river.webp as moving water   Pictures: <img data-a="name"> takes art/name.webp, or the light copy art/s/name.webp on phones. */
(() => {
  const root = document.documentElement, $ = (q, p = document) => p.querySelector(q), $$ = (q, p = document) => [...p.querySelectorAll(q)];
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), out = t => 1 - Math.pow(1 - clamp(t), 3);

  // ---------- the words: a real client's details, or the sample of this template
  let data = window.SAMPLE, sample = true;
  try { const d = window.frameElement && window.frameElement.dataset.invite; if (d) { data = JSON.parse(d); sample = false } } catch { /* opened directly */ }
  const { couple, ceremony = {}, venue, assets = {}, features = {} } = data, day = [ceremony.day, ceremony.date].filter(Boolean).join(', ');
  const parents = (t, of) => { const m = /^(.*?\b(?:daughter|son|d\/o\.?|s\/o\.?)(?: of)?)\s+(.*)$/i.exec(t || ''); return t ? { of: m ? m[1] : of, who: m ? m[2] : t } : null };
  const bp = parents(couple.brideParents, 'Daughter of'), gp = parents(couple.groomParents, 'Son of');
  const kind = e => e.featured || /wedding|vivah|muhurt|pheras?|kalyan/i.test(e.name) ? 'wedding' : /sangeet|cocktail|reception|dance|music|dj|baraat/i.test(e.name) ? 'music' : /mehn?di|mehendi/i.test(e.name) ? 'mehndi' : 'haldi';
  const events = (data.events && data.events.length ? data.events : [{ name: 'Wedding', date: day, time: ceremony.time, featured: true }]).map(e => ({ ...e, kind: kind(e) }));
  const then = Date.parse(ceremony.timestamp), photos = features.gallery === false ? [] : (assets.gallery || []);
  const D = {
    slug: sample ? '' : data.slug, bride: couple.bride, groom: couple.groom, brideOf: bp && bp.of, brideParents: bp && bp.who, groomOf: gp && gp.of, groomParents: gp && gp.who,
    families: !!(bp || gp), when: day, time: ceremony.time, venue: venue && venue.name, address: venue && venue.address, map: venue && /^https:\/\//.test(venue.mapUrl || '') ? venue.mapUrl : '',
    count: features.countdown !== false && then > Date.now() ? then : 0, rsvp: !!features.rsvp, music: features.music !== false && assets.music, photos: photos.length ? photos : null, events, story: data.story && data.story.length ? data.story : null, n: events.length,
    couplePic: assets.couplePhoto || sample, // a cut-out of the couple: the sample's own picture is never shown to a real client's guests
  };
  if (!sample) document.title = `${D.bride} weds ${D.groom}`;
  root.classList.toggle('nopic', !D.couplePic); if (typeof D.couplePic === 'string') for (const i of $$('img[data-if=couplePic]')) { i.removeAttribute('data-a'); i.dataset.url = D.couplePic }
  for (const e of $$('[data-if]')) if (!D[e.dataset.if]) e.remove();
  for (const e of $$('[data-f]')) { const v = D[e.dataset.f]; if (v) e.textContent = v; else e.remove() }
  for (const e of $$('[data-map]')) if (D.map) Object.assign(e, { href: D.map, target: '_blank', rel: 'noopener' }); else e.remove();
  for (const box of $$('[data-events]')) {
    const t = $('template', box); box.style.setProperty('--n', D.n);
    events.forEach((e, i) => { const c = t.content.cloneNode(true).firstElementChild; c.classList.add('ev', e.kind); c.style.setProperty('--n', i); c.dataset.i = i;
      for (const f of $$('[data-e]', c)) { const v = e[f.dataset.e]; if (v) f.innerHTML = String(v).split(', ').map(esc).join(f.dataset.e === 'date' && !('line' in f.dataset) ? '<br>' : ', '); else f.remove() } box.append(c) }); t.remove();
  }
  for (const w of $$('.words')) w.innerHTML = w.textContent.trim().split(/\s+/).map(x => `<span>${esc(x)}</span>`).join(' ');
  for (const c of $$('[data-count]')) { c.className += ' count'; c.innerHTML = ['Days', 'Hours', 'Minutes', 'Seconds'].map(x => `<span><b>0</b>${x}</span>`).join('') }
  for (const f of $$('[data-rsvp]')) f.outerHTML = `<form class="rsvp ${f.className}" novalidate><label class="n">Your name<input class="name" name="guestName" autocomplete="name" maxlength="60"></label><fieldset class="pick" aria-label="Will you come?"><label><input type="radio" name="attending" value="yes"><span>Yes, I will</span></label><label><input type="radio" name="attending" value="no"><span>Sorry, no</span></label></fieldset><div class="many"><span>How many people?</span><div><button type="button" data-step="-1" aria-label="One less">−</button><b aria-live="polite">1</b><button type="button" data-step="1" aria-label="One more">+</button></div></div><input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="btn">Send</button><p class="say" role="alert"></p></form>`;
  document.body.insertAdjacentHTML('beforeend', `<div id="run"></div>${D.music ? '<button id="music" aria-label="Play music"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z"/><path class="off" d="M3 3l18 18"/></svg></button>' : ''}`);
  const stage = $('#stage'), run = $('#run'); stage.insertAdjacentHTML('beforeend', '<div id="veil"></div>');

  // ---------- pictures
  const small = Math.min(screen.width, screen.height) < 600, src = n => `art/${small ? 's/' : ''}${n}.webp`;
  for (const i of $$('img[data-a]')) { i.alt = ''; i.draggable = false; i.decoding = 'async' }
  for (const c of $$('canvas[data-water]')) { c._i = new Image(); c._i.dataset.a = c.dataset.water }
  const load = i => { if (!i.src) i.src = i.dataset.a ? src(i.dataset.a) : i.dataset.url; return i.decode().catch(() => { }) };

  // ---------- scenes and layers
  const keys = s => { if (!s) return null; const lin = s[0] === '~'; let c = { x: 0, y: 0, s: 1, r: 0, o: 1 }; const k = s.replace('~', '').split('|').map(p => { const [t, ...v] = p.trim().split(/\s+/); c = { ...c }; for (const a of v) c[a[0]] = +a.slice(1); return { t: +t, ...c } }); k.lin = lin; return k };
  const S = $$('.s').map((e, i) => { e.style.zIndex = i + 1; const d = e.dataset; return { e, pin: +(d.pin || 0) + +(d.per || 0) * D.n, auto: d.h === 'auto', h: +d.h || 1, over: +(d.over || 0), in: d.in ? +d.in : 0, out: d.out ? +d.out : 0,
    L: $$('[data-k],[data-kp],[data-m]', e).map(n => ({ e: n, k: keys(n.dataset.k), p: keys(n.dataset.kp), m: +(n.dataset.m || 0) })), ups: $$('.up', e), words: $$('.words', e), water: $$('canvas[data-water]', e) } });
  let W = 0, H = 0, LEN = 0, tall = false, P = 0, mx = 0, my = 0, tx = 0, ty = 0, on = 0, last = 0;
  const api = window.KIT = { D, S, $, $$, clamp, mix, ease, out, esc, small, load, sec: id => S.find(s => s.e.id === id), at: k => { }, get W() { return W }, get H() { return H }, get P() { return P }, get tall() { return tall }, get mx() { return mx }, get my() { return my } };
  const TPL = window.TPL || {};

  function fit(again) {
    let w = innerWidth, h = innerHeight; const same = w === W && (document.activeElement && document.activeElement.matches('input.name')  // the keyboard of a phone is open
      || matchMedia('(pointer:coarse)').matches && H >= h && H - h < 130);                                       // or its address bar came back
    if (same) { if (again !== true) return; h = H } // all pictures have arrived: measure again, at the size we already have
    const here = LEN && S.findLast(s => s.at <= P), part = here && (P - here.at) / (here.pin || 1), was = here && here.pin || 1; W = w; H = h; tall = W / H < .9;
    root.classList.toggle('tall', tall); root.classList.toggle('wide', !tall); root.classList.toggle('low', !tall && H < 520); root.style.setProperty('--h', H + 'px'); root.style.setProperty('--w', W + 'px');
    for (const f of $$('.fit')) { f.style.fontSize = ''; const room = f.parentElement.clientWidth * (+(tall && f.dataset.roomp || f.dataset.room) || .92), r = document.createRange(); r.selectNodeContents(f); const kids = f.children.length ? Math.max(...[...f.children].map(c => c.offsetWidth)) : 0, full = f.scrollWidth > f.clientWidth ? f.scrollWidth : Math.max(kids, 0) || f.scrollWidth; if (full > room) f.style.fontSize = parseFloat(getComputedStyle(f).fontSize) * room / full + 'px' }
    for (const s of S) for (const c of s.water) { const k = Math.min(1, (small ? 640 : 960) / c.offsetWidth); c.width = c.offsetWidth * k; c.height = c.offsetHeight * k; c._b = null }
    if (TPL.fit) TPL.fit(api);
    let y = 0; for (const s of S) { if (s.auto) s.h = Math.max(1, s.e.offsetHeight / H); y -= s.over; s.at = Math.max(0, y); y = s.at + s.pin + (s.out ? 0 : s.h);
      const ey = s.e.getBoundingClientRect().top; for (const n of [...s.ups, ...s.words]) { let t = 0, q = n; while (q && q !== s.e) { t += q.offsetTop; q = q.offsetParent } n._y = t; n._h = n.offsetHeight } }
    const z = S[S.length - 1]; LEN = z.at + z.pin + (z.out ? 0 : z.h - 1); run.style.height = LEN * H + Math.max(H, h) + 'px';
    if (here && P) { const t = part * was; P = clamp(here.at + (t <= was ? part * (here.pin || 1) : (here.pin || 1) + t - was), 0, LEN); scrollTo(0, P * H) } // the reader stays in the same place of the story
  }
  const put = (e, x, y, s, r) => { const v = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)${s !== 1 ? ` scale(${s.toFixed(4)})` : ''}${r ? ` rotate(${r.toFixed(2)}deg)` : ''}`; if (e._t !== v) e.style.transform = e._t = v };
  const seen = (e, o) => { o = o < .004 ? 0 : o > .996 ? 1 : +o.toFixed(3); if (e._o !== o) { e.style.opacity = e._o = o; e.style.visibility = o ? '' : 'hidden' } };
  const get = (k, t) => { if (t <= k[0].t) return k[0]; for (let i = 1; i < k.length; i++) if (t <= k[i].t) { const a = k[i - 1], b = k[i], u = (t - a.t) / (b.t - a.t || 1), q = k.lin ? u : ease(u); return { x: mix(a.x, b.x, q), y: mix(a.y, b.y, q), s: a.s === b.s ? a.s : a.s * Math.pow(b.s / a.s, q), r: mix(a.r, b.r, q), o: mix(a.o, b.o, q) } } return k[k.length - 1] };
  Object.assign(api, { put, seen, get, keys });
  // the photograph of the river in thin rows, each pushed a little sideways: far rows hardly move, near rows roll
  const water = (c, time) => {
    const w = c.width, h = c.height;
    if (!c._b) {
      const i = c._i; if (!i.naturalWidth || !w) return;
      const b = c._b = document.createElement('canvas'); b.width = w * 1.06; b.height = h * 1.05;
      const s = Math.max(b.width / i.naturalWidth, b.height / i.naturalHeight), sw = b.width / s, sh = b.height / s;
      b.getContext('2d').drawImage(i, (i.naturalWidth - sw) / 2, 0, sw, sh, 0, 0, b.width, b.height); c._x = c.getContext('2d', { alpha: false });
    }
    const g = +c.dataset.wave || 5, x = c._x;
    for (let y = 0, n = 2; y < h; y += n) {
      const u = y / h; n = 2 + (u * 4 | 0); const f = 26 / (.10 + u), a = g * (.12 + u), dx = Math.sin(f + time * 1.5) * a + Math.sin(f * 2.3 - time * 1.1) * a * .5, dy = Math.sin(f * 1.4 + time * 1.9) * a * .45;
      x.drawImage(c._b, w * .03 + dx, clamp(y + dy, 0, h * 1.05 - n), w, n, 0, y, w, n);
    }
  };

  function frame(now) {
    requestAnimationFrame(frame); if (!on) return; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    const goal = clamp(scrollY / H, 0, LEN); P += (goal - P) * (1 - Math.exp(-dt * 6)); if (Math.abs(goal - P) < .0003) P = goal;
    mx += (tx - mx) * (1 - Math.exp(-dt * 3)); my += (ty - my) * (1 - Math.exp(-dt * 3)); const time = (now - on) / 1000;
    for (const s of S) {
      const t = P - s.at, a = s.in ? s.in + .6 : 1.6, b= s.pin + (s.out || s.h), v = t > -a && t < b || (t === 0 && !s.at); s.t = t;
      // a scene is switched on a little early, so its pictures are ready before anybody sees them
      if (s.v !== v) { s.e.style.visibility = v ? 'visible' : 'hidden'; s.v = v; s.e.classList.toggle('live', v) } if (!v) continue;
      if (s.in) { const o = t < 0 ? Math.max(.002, +ease(clamp(1 + t / s.in)).toFixed(3)) : 1; if (s.o !== o) s.e.style.opacity = s.o = o }
      if (s.in && t < -s.in) continue;
      const y = t < 0 && !s.in ? -t * H : t > s.pin && !s.out ? (s.pin - t) * H : 0; put(s.e, 0, y, 1, 0);
      for (const c of s.water) water(c, time);
      for (const l of s.L) { const k = tall && l.p || l.k; if (!k) { put(l.e, -mx * l.m, -my * l.m * .5, 1, 0); continue } const q = get(k, t); seen(l.e, q.o); if (q.o > .004) put(l.e, q.x * W / 100 - mx * l.m, q.y * H / 100 - my * l.m * .5, q.s, q.r) }
      for (const u of s.ups) if (!u._on && (u.dataset.at ? t >= +u.dataset.at : u._y + y < H * .9)) { u._on = 1; u.classList.add('on') }
      for (const w of s.words) { const c = w.children, f = w.dataset.from ? (t - w.dataset.from) / (w.dataset.to - w.dataset.from) : (H * .86 - (w._y + y)) / (H * .5 + w._h * .4), n = Math.round(clamp(f) * c.length); if (w._n !== n) { for (let i = 0; i < c.length; i++) c[i].classList.toggle('on', i < n); w._n = n } }
    }
    if (TPL.frame) TPL.frame(api, time, dt);
  }
  addEventListener('resize', fit); addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { tx = e.clientX / W * 2 - 1; ty = e.clientY / H * 2 - 1 } }, { passive: true });
  stage.addEventListener('focusin', e => { const s = S.find(s => s.e.contains(e.target)), r = e.target.getBoundingClientRect(); if (s && (r.top < 0 || r.bottom > innerHeight) && e.target.matches(':focus-visible')) scrollTo(0, (s.at + s.pin / 2) * H + (s.auto ? Math.max(0, r.top - s.e.getBoundingClientRect().top - H * .4) : 0)) }); // Tab key
  if (D.count) { const tick = () => { const s = Math.max(0, (D.count - Date.now()) / 1000 | 0), v = [s / 86400 | 0, (s / 3600 | 0) % 24, (s / 60 | 0) % 60, s % 60]; for (const c of $$('.count')) $$('b', c).forEach((b, i) => { if (b.textContent != v[i]) b.textContent = v[i] }) }; tick(); setInterval(tick, 1000) }

  // ---------- music
  let au, was = 0; const music = $('#music');
  if (music) { const tell = () => { music.classList.toggle('on', !au.paused); music.ariaLabel = au.paused ? 'Play music' : 'Stop music' };
    music.onclick = () => { au ??= Object.assign(new Audio(D.music), { loop: true, volume: .55, onplay: tell, onpause: tell }); au.paused ? au.play().catch(() => { }) : au.pause() };
    document.addEventListener('visibilitychange', () => { if (!au) return; if (document.hidden) { was = !au.paused; au.pause() } else if (was) au.play().catch(() => { }) }) }

  // ---------- reply: saved for the family's dashboard. The sample in the gallery only shows how it feels.
  for (const f of $$('form.rsvp')) { const say = $('.say', f), many = $('.many b', f); let people = 1;
    f.onclick = e => { const n = +e.target.dataset.step; if (n) many.textContent = people = clamp(people + n, 1, 20) };
    f.onchange = () => { say.textContent = ''; $('.many', f).style.visibility = f.attending.value == 'no' ? 'hidden' : '' };
    f.onsubmit = async e => { e.preventDefault(); const name = f.guestName.value.trim(), a = f.attending.value; f.guestName.setAttribute('aria-invalid', !name);
      if (!name) { say.textContent = 'Please write your name.'; return f.guestName.focus({ preventScroll: true }) } if (!a) { say.textContent = 'Please choose Yes or Sorry, no.'; return f.attending[0].focus({ preventScroll: true }) }
      const b = $('.btn', f); b.disabled = true; b.textContent = 'Sending…'; say.textContent = '';
      try { if (D.slug) { const r = await fetch('/api/rsvp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug: D.slug, guestName: name, attending: a == 'yes', guestCount: a == 'yes' ? people : 0, honeypot: f.website.value }) }); if (!r.ok) throw r.status }
        const d = document.createElement('div'); d.className = 'rsvp-done'; d.tabIndex = -1; d.innerHTML = `<h3>Thank you</h3><p>${esc(name)}, ${a == 'yes' ? 'we look forward to seeing you.' : 'thank you for telling us.'}</p>`; f.replaceWith(d); d.focus({ preventScroll: true }) }
      catch { say.textContent = 'It was not sent. Please check your internet and try again.'; b.disabled = false; b.textContent = 'Send' } } }

  // ---------- start: the first scene is complete before the curtain lifts, the rest is fetched in order behind it
  if (TPL.init) TPL.init(api);
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches; root.classList.toggle('calm', calm);
  const pics = e => [...$$('img[data-a],img[data-url]', e), ...$$('canvas[data-water]', e).map(c => c._i)], first = pics(S[0].e), rest = S.slice(1).flatMap(s => pics(s.e));
  Promise.race([Promise.all([document.fonts.ready, ...first.map(load)]), new Promise(r => setTimeout(r, 9000))]).then(async () => {
    fit(); P = clamp(scrollY / H, 0, LEN); on = last = performance.now(); root.classList.add('go'); setTimeout(() => root.classList.add('ready'), 50);
    await Promise.all([0, 1, 2].map(async () => { while (rest.length) await load(rest.shift()) })); fit(true); root.classList.add('all') });
  requestAnimationFrame(frame);
})();
