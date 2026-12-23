/* Runs the two 3D parts: first the envelope with its gold seal (first.js), then the walk through the hall (hall.js).
   The big gold words are solid letters floating in front (gold.js). */
import * as THREE from 'three';
import { first } from './first.js';
import { hall } from './hall.js';
import { words, wordsScene, wordsCam } from './gold.js';

const $ = s => document.querySelector(s), root = document.documentElement, view = $('#view'), veil = $('#veil'), say = window.inviteCard, still = window.inviteStill;
const small = Math.min(innerWidth, innerHeight) < 620, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), part = (t, a, b) => clamp((t - a) / (b - a));
const gl = new THREE.WebGLRenderer({ canvas: view, antialias: true, powerPreference: 'high-performance' });
gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.12; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.autoClear = false;

/* what the gold reflects: a dark red room with warm windows */
function room() {
  const s = new THREE.Scene(), box = (w, h, d, x, y, z, c, k) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.background = new THREE.Color('#2b0a0e'); box(7, 2.2, .1, -4, 6, 5, '#ffe6c0', 9); box(2.2, 6, .1, 8, 1.5, 3, '#ffc890', 5); box(2, 5, .1, -8, 0, 2, '#ff8a5a', 3.2); box(9, 1.2, .1, 0, 8, -4, '#fff2dc', 7); box(1, 4, .1, 3.5, 1, 8, '#fff6e6', 6); box(12, 12, .1, 0, -8, 0, '#3a0a12', .6); box(3, 1, .1, -2, -3, 8, '#ff9a5a', 2);
  const p = new THREE.PMREMGenerator(gl), t = p.fromScene(s, .025).texture; p.dispose(); return t;
}

/* the card that comes out of the envelope */
async function cardPicture() {
  const w = small ? 1200 : 1536, h = Math.round(w * (2.14 * .9) / (3.2 * .93)), c = document.createElement('canvas'), x = c.getContext('2d'), k = w / 1536; c.width = w; c.height = h;
  await Promise.all(['80px "Great Vibes"', '600 60px "Cormorant Garamond"'].map(f => document.fonts.load(f, 'A&S'))).catch(() => {});
  const g = x.createRadialGradient(w * .35, h * .2, 0, w * .5, h * .5, w * .7); g.addColorStop(0, '#fffaf0'); g.addColorStop(.6, '#f8ecd6'); g.addColorStop(1, '#ead6b4'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const line = x.createLinearGradient(0, 0, w, h); ['#8d5a1c', '#e2b463', '#a56f27', '#efcb85', '#8d5a1c'].forEach((q, i) => line.addColorStop(i / 4, q)); x.strokeStyle = line;
  const frame = (m, lw, r) => { x.lineWidth = lw * k; m *= k; r *= k; x.beginPath(); x.moveTo(m + r, m); x.lineTo(w - m - r, m); x.quadraticCurveTo(w - m - r, m + r, w - m, m + r); x.lineTo(w - m, h - m - r); x.quadraticCurveTo(w - m - r, h - m - r, w - m - r, h - m); x.lineTo(m + r, h - m); x.quadraticCurveTo(m + r, h - m - r, m, h - m - r); x.lineTo(m, m + r); x.quadraticCurveTo(m + r, m + r, m + r, m); x.closePath(); x.stroke(); }; frame(34, 7, 62); frame(54, 2.5, 62);
  const pic = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = 'art/ganesha.webp'; });
  if (pic) { const gh = h * .235, gw = gh * pic.width / pic.height, t = document.createElement('canvas'), y = t.getContext('2d'); t.width = Math.round(gw); t.height = Math.round(gh); y.drawImage(pic, 0, 0, gw, gh); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#9a6420'; y.fillRect(0, 0, gw, gh); x.drawImage(t, (w - gw) / 2, h * .095); }
  x.textAlign = 'center'; x.textBaseline = 'alphabetic'; const put = (t, f, size, y, col, max) => { x.fillStyle = col; let s = size * k; x.font = f.replace('$', s); const m = x.measureText(t).width; if (m > w * max) { s *= w * max / m; x.font = f.replace('$', s); } x.fillText(t, w / 2, y * h); };
  put(say.title || '', '600 $px "Cormorant Garamond",Georgia,serif', 92, .45, '#5f2a10', .8); put(`${say.groom} & ${say.bride}`, '$px "Great Vibes",cursive', 212, .675, '#6b0a1f', .84); put([say.request, say.requestNote].filter(Boolean).join(' '), '600 $px "Cormorant Garamond",Georgia,serif', 80, .845, '#3f0f1a', .82); return c;
}

const env = room(), initials = [say.groom, say.bride].map(n => (n || ' ').replace(/^(Dr|Mr|Ms|Mrs)\.\s*/i, '')[0].toUpperCase());
const [open, walk, card] = await Promise.all([cardPicture().then(card => first({ env, initials, card, small, still, foil: 'art/foil.webp' })), hall({ env, small }), document.fonts.load('20px "Great Vibes"', 'Aditya & Sushma')]); void card;
const halves = t => { const a = (t || '').split(' '), n = Math.ceil(a.length / 2); return a.length < 2 ? [{ t }] : [{ t: a.slice(0, n).join(' ') }, { t: a.slice(n).join(' ') }]; };
const gold = {
  names: words(up => up ? [{ t: say.groom }, { t: '&', size: .62 }, { t: say.bride }] : [{ t: `${say.groom} & ${say.bride}` }], [.50, .53, .32], [.45, .74, .37], small, 8),
  venue: words(up => up ? halves(say.venue) : [{ t: say.venue }], [.30, .58, .26], [.27, .86, .30], small, 8),
};

const parts = ['hero', 'family', 'date', 'venue', 'rsvp', 'end'].map(n => [n, $('#' + n)]).filter(p => p[1]), sheets = [$('.sheet.left'), $('.sheet.right')], withWord = $('.with'), turn = $('.turn'), where = $('.where'), ask = $('.ask'), book = $('.book'), lid = $('.lid'), wideBook = matchMedia('(min-width:820px)');
let W = 0, H = 0, box = {}, opened = false, sx = 0, sy = 0, tx = 0, ty = 0;
function measure() {
  const w = innerWidth, h = innerHeight; if (w !== W || h !== H) { W = w; H = h; gl.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.75 : 1.5)); gl.setSize(w, h, false); }
  box = Object.fromEntries(parts.map(([n, e]) => [n, { top: e.offsetTop, height: e.offsetHeight }])); walk.size(w, h, box);
  if (!opened) open.place(w, h, $('#open .space').getBoundingClientRect());
  wordsCam.aspect = w / h; wordsCam.updateProjectionMatrix(); Object.values(gold).forEach(g => g.size(w, h, w / h < 1));
}
addEventListener('resize', measure); measure(); new ResizeObserver(measure).observe($('#page'));
addEventListener('pointermove', e => { if (e.pointerType !== 'touch') { tx = e.clientX / W * 2 - 1; ty = 1 - e.clientY / H * 2; } }, { passive: true });
addEventListener('deviceorientation', e => { if (e.gamma == null) return; tx = clamp(e.gamma / 28, -1, 1); ty = clamp((e.beta - 45) / 40, -1, 1); }, { passive: true });

await Promise.all([gl.compileAsync(open.scene, open.cam), gl.compileAsync(walk.scene, walk.cam)]).catch(() => {});
walk.frame(0, 1, 0, 0, 0); gl.render(walk.scene, walk.cam); gl.clear();      // pictures go to the graphics card now, not in the middle of the opening

const clock = new THREE.Clock(); let gone = false; const prog = n => (scrollY - box[n].top) / Math.max(1, box[n].height - H);
addEventListener('open-envelope', () => open.ask(clock.elapsedTime));
const ease = t => 1 - (1 - t) ** 3;
function loop() {
  const dt = Math.min(.05, clock.getDelta()), t = clock.elapsedTime; if (document.hidden) return;
  sx += (tx - sx) * Math.min(1, dt * 4); sy += (ty - sy) * Math.min(1, dt * 4);
  if (!opened) {
    const { tap } = open.frame(t, sx, sy); gl.clear(); gl.render(open.scene, open.cam); if (open.ready(t)) root.classList.add('sealed'); veil.style.opacity = part(tap, 4.35, 4.9);
    if (open.done) { opened = true; root.classList.add('shown'); measure(); scrollTo(0, 0); setTimeout(() => { veil.classList.add('off'); veil.style.opacity = 0; }, 30); walk.since = t; setTimeout(() => open.dispose(), 1500); }
    return;
  }
  const y = scrollY, since = t - walk.since, glide = still ? 1 : 1 - (1 - part(since, .1, 3.4)) ** 3, drawn = still ? 1 : part(since, .35, 2.7); walk.curtain(drawn * drawn * (3 - 2 * drawn)); walk.frame(t, dt, y, sx, sy, (1 - glide) * .34); gl.clear(); gl.render(walk.scene, walk.cam);
  /* gold words */
  const h = (y - box.hero.top) / H, v = prog('venue'), come = still ? 1 : part(since, 1.25, 3.2);
  const a = gold.names.pose(come, 1 - part(h, .30, .62), t, sx, sy, h * H * .34), b = gold.venue.pose(still ? +(v > -.3) : part(v, -.30, .12), 1 - part(v, .92, 1.2), t, sx, sy, Math.max(0, v - .9) * H * .5);
  if (a || b) { gl.clearDepth(); const tone = gl.toneMapping; gl.toneMapping = THREE.NoToneMapping; gl.render(wordsScene, wordsCam); gl.toneMapping = tone; }
  ask.style.opacity = part(come, .7, 1) * (1 - part(h, .22, .5)); ask.style.transform = `translateY(${(1 - ease(part(come, .6, 1))) * 24 - h * H * .3}px)`;
  /* the two family cards swing in like doors, stay, and pass by the guest */
  const f = prog('family'); sheets.forEach((s, i) => { const k = i ? 1 : -1, c = ease(part(f, -.34 + i * .10, .12 + i * .10)), o = part(f, .94, 1.35); s.style.opacity = Math.min(1, c * 1.6) * (1 - o); s.style.transform = `translate3d(${k * (1 - c) * 34 + k * o * 20}vw,${(1 - c) * 8 - o * 10}vh,${(1 - c) * -500 + o * 420}px) rotateY(${k * ((1 - c) * -70 + (W > 900 ? 5 : 0)) + sx * 5}deg) rotateX(${-sy * 4}deg)`; });
  withWord.style.opacity = part(f, 0, .16) * (1 - part(f, .94, 1.15)); withWord.style.transform = `translateZ(60px) scale(${.7 + .3 * ease(part(f, 0, .2))})`;
  const d = prog('date'), dc = ease(part(d, -.42, .08)), dn = part(d, .95, 1.35); turn.style.opacity = Math.min(1, dc * 1.8) * (1 - dn); turn.style.transform = `translate3d(0,${(1 - dc) * 30 - dn * 14}vh,${(1 - dc) * -420 + dn * 380}px) rotateX(${(1 - dc) * 58 - sy * 5}deg) rotateY(${sx * 7}deg)`; turn.style.pointerEvents = d > -.25 && d < 1.1 ? '' : 'none';
  const w = ease(part(v, -.02, .22)); where.style.opacity = w * (1 - part(v, 1, 1.35)); where.style.transform = `translateY(${(1 - w) * 40 - Math.max(0, v - .9) * 90}px)`; where.style.pointerEvents = w > .5 ? '' : 'none';
  /* the reply card opens like a book; once open it stays open */
  if (book && !book.dataset.open) { const r = book.getBoundingClientRect(), o = still ? 1 : part(1 - (r.top + r.height * .25) / H, .24, .72); lid.style.transform = `rotate${wideBook.matches ? 'Y' : 'X'}(${(wideBook.matches ? 1 : -1) * (1 - ease(o)) * 179}deg)`; book.style.setProperty('--o', o); if (o === 1) book.dataset.open = 1; }
  if (!gone && since > 2.2) { gone = true; veil.remove(); }
}
root.style.setProperty('--seal', `url(${await open.portrait(gl, W, H)})`);
root.classList.add('ready'); clock.getDelta(); open.begin(clock.elapsedTime + .7); gl.setAnimationLoop(loop);
view.addEventListener('webglcontextlost', e => { e.preventDefault(); gl.setAnimationLoop(null); root.classList.add('flat', 'shown', 'sealed'); });
window.__invite = { gl, open, walk };
