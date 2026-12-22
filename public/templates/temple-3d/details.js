/* Music, the answer and blessing cards, and the plain page of details that is shown when a phone has no 3D
   (with 3D on, that same page stays hidden and is read out by screen readers). */
const { invite } = window, $ = id => document.getElementById(id), root = document.documentElement;
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e };
const safeUrl = u => /^(https?:\/\/|\/(?!\/)|photos\/)/.test(u || '') ? u : '';

/* our own HD photographs, by name; a client can give any picture address instead */
const FOCUS = { mehndi: '50% 42%', muhurtham: '36% 50%', reception: '50% 45%', mandapam: '50% 82%', stage: '50% 100%' }, WIDE = new Set(['muhurtham', 'reception']), ORDER = ['stage', 'mehndi', 'muhurtham', 'reception'];
function photo(name, alt, sizes = '100vw') {
  const own = FOCUS[name], i = make('img', { alt, decoding: 'async', loading: 'lazy' });
  if (own) { i.sizes = WIDE.has(name) && sizes === '100vw' ? '(max-aspect-ratio:3/2) 150vh,100vw' : sizes; i.srcset = `photos/${name}-900.webp 900w,photos/${name}-1700.webp 1700w`; i.style.objectPosition = own }
  i.src = own ? `photos/${name}-900.webp` : safeUrl(name); return i;
}

/* words and pictures appear gently, once */
const seen = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); seen.unobserve(e.target) } }), { threshold: .18 });
const watch = el => { el.querySelectorAll('.rise,.shot,.event').forEach(e => seen.observe(e)) };

function draw() {
  invite.fill();
  const d = invite.data, w = invite.word;
  $('events').replaceChildren(...(d.events || []).map((e, i) => {
    const img = photo(e.photo || ORDER[i % ORDER.length], ''); img.classList.add('photo-move');
    return make('article', { className: 'event' }, img, make('div', {}, make('h3', { textContent: e.name }), make('p', { textContent: [e.date, e.time].filter(Boolean).join(', ') }), ...(e.note ? [make('p', { textContent: e.note })] : [])));
  }));
  $('celebrations').hidden = !d.events?.length;
  const pics = (d.assets?.gallery || []).filter(safeUrl); $('photos').hidden = !pics.length;
  $('gallery').classList.toggle('many', pics.length > 3);
  $('gallery').replaceChildren(...pics.map((p, i) => { const im = photo(p, `${w('photo')} ${i + 1}`); im.className = 'photo-move'; return make('div', { className: 'shot' }, im) }));
  const map = safeUrl(d.venue?.mapUrl); document.querySelectorAll('.map').forEach(a => { a.hidden = !map; if (map) a.href = map });
  document.querySelectorAll('.x').forEach(b => b.setAttribute('aria-label', w('close'))); document.querySelectorAll('.note').forEach(n => { n.hidden = !invite.sample });
  music(); count(); wishes(); watch(document);
}

/* the two fixed pictures */
$('family-photo').append(Object.assign(photo(invite.data.assets?.coverImage || invite.data.assets?.gallery?.[0] || 'stage', '', '(min-width:900px) 45vw,100vw'), { className: 'photo-move' }));
$('venue-photo').append(Object.assign(photo('mandapam', '', '(min-width:900px) 45vw,100vw'), { className: 'photo-move' }));

/* ---------- countdown ---------- */
function count() {
  const at = Date.parse(invite.data.ceremony?.timestamp || ''), w = invite.word; $('count').hidden = !at; if (!at) return;
  const ms = at - Date.now(), min = Math.floor(ms / 6e4), days = Math.floor(min / 1440), box = $('left');
  const day = t => new Date(t).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  if (ms <= 0 || day(at) === day(Date.now())) return box.replaceChildren(make('span', { textContent: w(day(at) === day(Date.now()) ? 'today' : 'married') }));
  box.replaceChildren(...(days ? [make('b', { textContent: days }), make('span', { textContent: w(days === 1 ? 'day' : 'days') })] : []), make('small', { textContent: `${Math.floor(min / 60) % 24} ${w('hours')}, ${min % 60} ${w('minutes')}` }));
}
setInterval(count, 20000);

/* ---------- cards ---------- */
const travel = place => root.classList.contains('flat') ? $('wall').scrollIntoView() : window.travel(place);
document.addEventListener('click', e => {
  const b = e.target.closest('[data-open],.shut'); if (!b) return e.target.matches('dialog') && e.target.close(); // a tap outside the card closes it
  if (b.dataset.open) $(b.dataset.open).showModal(); else b.closest('dialog').close();
});

/* ---------- music ---------- */
const song = safeUrl(invite.data.assets?.music), audio = song ? make('audio', { src: song, loop: true, preload: 'none', volume: .55 }) : null;
function music() { const b = $('music'), on = !!audio && !audio.paused; b.hidden = !song; b.classList.toggle('on', on); b.title = invite.word(on ? 'musicOff' : 'musicOn'); b.setAttribute('aria-label', b.title) }
$('music').addEventListener('click', async () => { try { audio.paused ? await audio.play() : audio.pause() } catch { /* the phone refused; the button simply stays "on" */ } music() });
document.addEventListener('visibilitychange', () => { if (!audio) return; if (document.hidden) { audio.dataset.was = audio.paused ? '' : '1'; audio.pause() } else if (audio.dataset.was) audio.play().then(music, music) });

/* ---------- answers and blessings ---------- */
async function post(url, body) {
  if (invite.sample) { await new Promise(r => setTimeout(r, 500)); return {} }
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug: invite.slug, ...body }) });
  if (!r.ok) throw Error(r.status === 404 ? 'closed' : r.status === 429 ? 'busy' : 'failed'); return r.json();
}
const say = (form, key) => { form.querySelector('.say').textContent = key ? invite.word(key) : '' };
/** the card turns into a thank-you */
const thank = (card, key) => { card.querySelector('.msg').textContent = invite.word(key); card.classList.add('done'); card.querySelector('.thanks').focus({ preventScroll: true }) };
async function send(form, url, body, done) {
  const b = form.querySelector('.go'), was = b.textContent; b.disabled = true; b.textContent = invite.word('sending'); say(form, '');
  try { done(await post(url, body)) } catch (e) { say(form, invite.word(e.message) ? e.message : 'failed') } finally { b.disabled = false; b.textContent = was }
}
const missing = (form, field, key) => { say(form, key); field.focus() };
document.addEventListener('input', e => { if (e.target.form?.querySelector('.say')) say(e.target.form, '') });

const rsvp = $('rsvp'); let people = 1;
rsvp.addEventListener('click', e => { const n = Number(e.target.dataset.step); if (n) { people = Math.min(20, Math.max(1, people + n)); $('howmany').textContent = people } });
rsvp.addEventListener('change', () => { $('guests').hidden = rsvp.attending.value !== 'yes' });
rsvp.addEventListener('submit', e => {
  e.preventDefault(); const name = rsvp.guestName.value.trim(), a = rsvp.attending.value;
  if (!name) return missing(rsvp, rsvp.guestName, 'needName'); if (!a) return missing(rsvp, rsvp.attending[0], 'needAnswer');
  send(rsvp, '/api/rsvp', { guestName: name, attending: a === 'yes', guestCount: a === 'yes' ? people : 0, honeypot: rsvp.website.value }, () => thank($('answer'), a === 'yes' ? 'thanksYes' : 'thanksNo'));
});

function wishes(fresh) { $('wishes').replaceChildren(...(invite.wishes.length ? invite.wishes.slice(0, 30).map((x, i) => make('li', { className: fresh && !i ? 'new' : '' }, make('q', { textContent: x.message }), make('cite', { textContent: x.name }))) : [make('li', { textContent: invite.word('noWishes') })])) }
if (!invite.sample) fetch('/api/wishes?slug=' + encodeURIComponent(invite.slug)).then(r => r.json()).then(j => { invite.wishes = j.wishes || []; wishes(); dispatchEvent(new Event('invite-wishes')) }).catch(() => {});
const bless = $('bless');
bless.addEventListener('submit', e => {
  e.preventDefault(); const name = bless.guestName.value.trim(), message = bless.message.value.trim();
  if (!name) return missing(bless, bless.guestName, 'needName'); if (!message) return missing(bless, bless.message, 'needWish');
  send(bless, '/api/wishes', { name, message }, async r => {
    invite.wishes = [r.wish || { name, message }, ...invite.wishes]; wishes(true); bless.message.value = ''; thank($('blessings'), 'wishThanks');
    await new Promise(r => setTimeout(r, 2200)); $('blessings').close(); $('blessings').classList.remove('done'); await travel('sky'); dispatchEvent(new Event('invite-wish')); // their words rise on a new lantern
  });
});

draw();
