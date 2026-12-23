/* Puts the couple's details on the page, and runs the countdown, the music, the answer card and the blessing card.
   If a phone has no 3D, plain() turns the same page into an ordinary one with photographs. */
(() => {
const { invite } = window, $ = id => document.getElementById(id), root = document.documentElement, d = invite.data, w = invite.word;
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(k => k != null && k !== false && k !== '')); return e };
root.lang = invite.lang; document.title = `${d.couple.bride} & ${d.couple.groom} | ${w('title')}`;
if (invite.lang === 'te') document.head.append(make('link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Suranna&family=Noto+Serif+Telugu:wght@500;600&display=swap' }));
document.querySelectorAll('[data-t]').forEach(e => { e.textContent = w(e.dataset.t) });

/* ---------- the names, the date and the stops of the evening ---------- */
const line = name => make('span', { className: 'line' }, ...name.trim().split(/\s+/).flatMap((t, i) => [i ? ' ' : '', make('span', { textContent: t })])), names = () => [line(d.couple.bride), make('i', { textContent: w('weds') }), line(d.couple.groom)];
const h1 = document.querySelector('h1'); h1.append(...names()); h1.setAttribute('aria-label', `${d.couple.bride} ${w('weds')} ${d.couple.groom}`);
{ const c = d.ceremony || {}, m = /^(\d{1,2})\s+(.+)$/.exec(c.date || ''), b = document.querySelector('#date b');
  if (m) b.append(make('span', { className: 'day', textContent: m[1] }), m[2]); else b.append(c.date || '');
  $('when').append(...[c.day, c.time].filter(Boolean).flatMap((t, i) => i ? [make('br'), t] : [t])) }
const gilt = (tag, text = '') => make(tag, { className: 'gilt' + (text.length > 13 ? ' long' : ''), textContent: text }), kick = k => make('p', { className: 'kick', textContent: w(k) }), wave = () => make('img', { className: 'wave', src: 'assets/lotus-gold.webp', alt: '', width: 1280, height: 224 });
const plate = (key, href) => make(href ? 'a' : 'button', { className: 'plate', ...(href ? { href, target: '_blank', rel: 'noopener noreferrer' } : { type: 'button' }) }, make('span', { textContent: w(key) }));
const opens = (key, id) => { const b = plate(key); b.dataset.open = id; return b }, lines = s => s.text.filter(Boolean).map(t => make('p', { className: 'txt', textContent: t }));
let turns = 0; const beside = s => { s.side = turns++ % 2 ? -1 : 1; return 'beside' + (s.side < 0 ? ' r' : '') }; // side 1: the picture stands on the right, the words on the left
for (const s of invite.stops) {
  const [cls, ...kids] =
    s.kind === 'person' ? [beside(s), kick(s.who), gilt('h2', s.title), wave(), ...lines(s)] :
    s.kind === 'event' ? [beside(s), kick('events'), gilt('h2', s.title), wave(), ...lines(s)] :
    s.kind === 'venue' ? [beside(s), kick('venue'), gilt('h2', s.title), wave(), ...lines(s), s.map && plate('map', s.map)] :
    s.kind === 'count' ? ['over', kick('left'), make('div', { className: 'ticks', id: 'ticks' })] :
    s.kind === 'photos' ? ['under low', gilt('h2', w('photos'))] :
    s.kind === 'wishes' ? ['under low', gilt('h2', w('wishesTitle')), make('div', { className: 'txt', id: 'quote' }), opens('sendWish', 'blessings')] :
    ['', make('div', { className: 'top' }, kick('end'), make('p', { className: 'gilt names' }, ...names())), opens('rsvpTitle', 'answer')];
  s.el = make('section', { className: 'say stop ' + cls, id: 's-' + (s.kind === 'end' ? 'end' : invite.stops.indexOf(s)) }, ...kids); $('journey').append(s.el);
}
root.style.setProperty('--stops', invite.stops.length);

/* ---------- cut the words apart for their entrance ---------- */
const cut = (n, by) => { for (const t of [...n.childNodes]) if (t.nodeType === 1) cut(t, by); else { const f = document.createDocumentFragment(); for (const x of t.data.split(by)) f.append(x.trim() ? make('span', { className: 'm' }, make('span', { textContent: x })) : x); t.replaceWith(f) } };
for (const l of h1.querySelectorAll('.line')) cut(l, invite.lang === 'en' ? /(?=.)/u : /( )/); // the names come letter by letter, in Telugu word by word
cut(h1.querySelector('i'), /( )/); for (const c of h1.children) c.setAttribute('aria-hidden', 'true');
for (const e of document.querySelectorAll('.say p,.say h2,#date b')) if (!e.closest('#hint')) cut(e, /( )/);
for (const e of document.querySelectorAll('.say')) e.querySelectorAll('.m>*').forEach((x, i) => x.style.setProperty('--i', i));
/** long names and words become smaller until they fit */
function fit() {
  const width = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().width };
  for (const e of document.querySelectorAll('h1,.names')) { e.style.setProperty('--k', 1); const wide = Math.max(...(innerWidth / innerHeight <= .8 ? [...e.querySelectorAll('.line')] : [e]).map(width)), room = innerWidth - 36, k = Math.min(1, room / wide); e.classList.remove('two'); e.style.setProperty('--k', k);
    if (k < .56 && innerWidth / innerHeight <= .8) { // on phones very long names stand in two rows each
      e.classList.add('two'); const rows = l => l.getBoundingClientRect().height / parseFloat(getComputedStyle(e).fontSize); let t = .62;
      for (; t > k; t -= .02) { e.style.setProperty('--k', t); if ([...e.querySelectorAll('.line')].every(l => rows(l) < 2.1 && l.scrollWidth <= l.clientWidth + 1)) break }
      if (t <= k) { e.classList.remove('two'); e.style.setProperty('--k', k) }
    } }
  for (const b of document.querySelectorAll('.say .plate')) { b.style.setProperty('--f', 1); const w = b.offsetWidth; if (w > innerWidth - 28) b.style.setProperty('--f', (innerWidth - 28) / w) }
  for (const h of document.querySelectorAll('.stop h2')) { h.style.fontSize = ''; const room = h.clientWidth, far = Math.max(0, ...[...h.querySelectorAll('.m')].map(m => m.offsetWidth)); if (far > room && room) h.style.fontSize = parseFloat(getComputedStyle(h).fontSize) * room / far + 'px' }
}
addEventListener('resize', fit);
// begin when the letters have arrived, or after 1.5 seconds with the ones the phone already has
Promise.race([Promise.all(['700 60px "Cormorant Upright"', '500 20px Lora'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 1500))]).catch(() => {}).then(() => { fit(); requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('go'))); document.fonts.ready.then(fit) });

/* ---------- countdown ---------- */
const at = Date.parse(d.ceremony?.timestamp || '');
const ist = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' });
function count() {
  const box = $('ticks'), left = at - Date.now(), s = Math.floor(left / 1000), day = t => ist.format(t), now = day(at) === day(Date.now());
  if (left <= 0 || now) { const t = w(now ? 'today' : 'married'); if (box.textContent !== t) { box.className = 'gilt whole past'; box.textContent = t; box.previousElementSibling.hidden = true } return }
  const days = Math.floor(s / 86400), all = [[days, days === 1 ? 'day' : 'days'], [Math.floor(s / 3600) % 24, 'hours'], [Math.floor(s / 60) % 60, 'minutes'], [s % 60, 'seconds']];
  if (!box.children.length) box.append(...all.map(() => make('div', {}, make('b', { className: 'gilt whole' }), make('span'))));
  all.forEach(([n, k], i) => { const [b, l] = box.children[i].children, v = String(n), t = w(k); if (b.textContent !== v) b.textContent = v; if (l.textContent !== t) l.textContent = t });
}
if (at) { count(); setInterval(count, 1000) }

/* ---------- cards ---------- */
document.querySelectorAll('.x').forEach(b => b.setAttribute('aria-label', w('close'))); document.querySelectorAll('.note').forEach(n => { n.hidden = !invite.sample });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-open],.shut'); if (!b) return e.target.matches('dialog') && e.target.close(); // a tap outside the card closes it
  if (b.dataset.open) { const c = $(b.dataset.open); c.classList.remove('done'); c.showModal() } else b.closest('dialog').close();
});

/* ---------- music ---------- */
const audio = invite.music ? make('audio', { src: invite.music, loop: true, preload: 'none', volume: .5 }) : null;
function music() { const b = $('music'), on = !!audio && !audio.paused; b.hidden = !audio; b.classList.toggle('on', on); b.title = w(on ? 'musicOff' : 'musicOn'); b.setAttribute('aria-label', b.title) }
$('music').addEventListener('click', async () => { try { audio.paused ? await audio.play() : audio.pause() } catch { /* the phone refused; the button simply stays "on" */ } music() });
document.addEventListener('visibilitychange', () => { if (!audio) return; if (document.hidden) { audio.dataset.was = audio.paused ? '' : '1'; audio.pause() } else if (audio.dataset.was) audio.play().then(music, music) }); music();

/* ---------- answers and blessings ---------- */
async function post(url, body) {
  if (invite.sample) { await new Promise(r => setTimeout(r, 500)); return {} }
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug: invite.slug, ...body }) });
  if (!r.ok) throw Error(r.status === 404 ? 'closed' : r.status === 429 ? 'busy' : 'failed'); return r.json();
}
const tell = (form, key) => { form.querySelector('.err').textContent = key ? w(key) : '' };
/** the card turns into a thank-you */
const thank = (card, key) => { card.querySelector('.msg').textContent = w(key); card.classList.add('done'); card.querySelector('.thanks').focus({ preventScroll: true }) };
async function send(form, url, body, done) {
  const b = form.querySelector('.plate'), t = b.firstElementChild, was = t.textContent; b.disabled = true; t.textContent = w('sending'); tell(form, '');
  try { done(await post(url, body)) } catch (e) { tell(form, w(e.message) ? e.message : 'failed') } finally { b.disabled = false; t.textContent = was }
}
const missing = (form, field, key) => { tell(form, key); field.focus() };
document.addEventListener('input', e => { if (e.target.form?.querySelector('.err')) tell(e.target.form, '') });
const rsvp = $('rsvp'); let people = 1;
rsvp.addEventListener('click', e => { const n = Number(e.target.dataset.step); if (n) { people = Math.min(20, Math.max(1, people + n)); $('howmany').textContent = people } });
rsvp.addEventListener('change', () => { $('guests').hidden = rsvp.attending.value !== 'yes' });
rsvp.addEventListener('submit', e => {
  e.preventDefault(); const name = rsvp.guestName.value.trim(), a = rsvp.attending.value;
  if (!name) return missing(rsvp, rsvp.guestName, 'needName'); if (!a) return missing(rsvp, rsvp.attending[0], 'needAnswer');
  send(rsvp, '/api/rsvp', { guestName: name, attending: a === 'yes', guestCount: a === 'yes' ? people : 0, honeypot: rsvp.website.value }, () => thank($('answer'), a === 'yes' ? 'thanksYes' : 'thanksNo'));
});
/* one blessing at a time stands above the lamps */
let turn = 0; const quote = () => { const x = invite.wishes[turn % Math.max(1, invite.wishes.length)]; $('quote').replaceChildren(...(x ? [make('q', { textContent: x.message }), make('cite', { textContent: x.name })] : [w('noWishes')])) };
const next = () => { $('quote').classList.add('off'); setTimeout(() => { quote(); $('quote').classList.remove('off') }, 450) };
let rest = 0; quote(); setInterval(() => { if (rest > 0) return void rest--; if (invite.wishes.length > 1 && !document.hidden && !document.querySelector('dialog[open]')) { turn++; next() } }, 5200);
if (!invite.sample) fetch('/api/wishes?slug=' + encodeURIComponent(invite.slug)).then(r => r.json()).then(j => { invite.wishes = j.wishes || []; quote() }).catch(() => {});
const bless = $('bless');
bless.addEventListener('submit', e => {
  e.preventDefault(); const name = bless.guestName.value.trim(), message = bless.message.value.trim();
  if (!name) return missing(bless, bless.guestName, 'needName'); if (!message) return missing(bless, bless.message, 'needWish');
  send(bless, '/api/wishes', { name, message }, async r => {
    invite.wishes = [r.wish || { name, message }, ...invite.wishes]; bless.message.value = ''; thank($('blessings'), 'wishThanks');
    await new Promise(r => setTimeout(r, 2300)); $('blessings').close(); turn = 0; rest = 1; next(); dispatchEvent(new Event('invite-wish')); // a new lamp is set on the water
  });
});

/* ---------- without 3D ---------- */
window.plain = () => {
  root.classList.add('flat'); const p = document.querySelector('#stage picture'); p.firstElementChild.srcset = 'assets/whole-phone.webp'; p.lastElementChild.src = 'assets/whole.webp';
  for (const s of invite.stops) for (const x of (s.gallery || [s.photo]).filter(Boolean).reverse()) { const i = make('img', { className: 'pic', src: x.src, alt: s.gallery ? w('photo') : '', loading: 'lazy' }); i.style.objectPosition = `${x.x * 100}% ${x.y * 100}%`; s.el.prepend(i) }
};
})();
