// ===== Config =====
const PARTY_DATE = new Date('2026-09-18T18:30:00');

// ===== Star fields =====
function seedStars(el, count) {
  if (!el) return;
  for (let i = 0; i < count; i++) {
    const s = document.createElement('span');
    s.className = 'st';
    const size = 1.5 + Math.random() * 3;
    s.style.width = size + 'px';
    s.style.height = size + 'px';
    s.style.left = Math.random() * 100 + '%';
    s.style.top = Math.random() * 100 + '%';
    s.style.animationDelay = (Math.random() * 3.4).toFixed(2) + 's';
    el.appendChild(s);
  }
}

seedStars(document.getElementById('skyStars'), 70);
seedStars(document.getElementById('heroSky'), 60);
seedStars(document.getElementById('journeyStars'), 40);
seedStars(document.getElementById('detailStars'), 40);
seedStars(document.getElementById('wishStars'), 40);
seedStars(document.getElementById('footStars'), 30);

// ===== Opening typewriter =====
const opType = document.getElementById('opType');
const TYPE_TEXT = 'Twinkle twinkle little star…';
let ti = 0;
(function typeNext() {
  if (ti <= TYPE_TEXT.length) {
    opType.textContent = TYPE_TEXT.slice(0, ti);
    ti++;
    setTimeout(typeNext, 70);
  }
})();

// ===== Opening → site (iris reveal) =====
const opening = document.getElementById('opening');
const beginBtn = document.getElementById('beginBtn');
const site = document.getElementById('site');
const nav = document.getElementById('nav');
const music = document.getElementById('bgMusic');
const musicBtn = document.getElementById('musicBtn');

document.body.style.overflow = 'hidden';

beginBtn.addEventListener('click', () => {
  burstStardust();
  site.classList.remove('hidden');
  nav.classList.remove('hidden');
  document.body.style.overflow = 'auto';
  music.volume = 0.5;
  music.play().catch(() => musicBtn.classList.add('off'));
  opening.classList.add('iris');
  setTimeout(() => opening.remove(), 1200);
});

musicBtn.addEventListener('click', () => {
  if (music.paused) {
    music.play();
    musicBtn.classList.remove('off');
  } else {
    music.pause();
    musicBtn.classList.add('off');
  }
});

// ===== Hero parallax (mouse + scroll) =====
const heroSky = document.getElementById('heroSky');
window.addEventListener('mousemove', (e) => {
  const dx = (e.clientX / window.innerWidth - 0.5) * 18;
  const dy = (e.clientY / window.innerHeight - 0.5) * 12;
  heroSky.style.transform = `translate(${dx}px, ${dy}px)`;
});

// ===== Countdown rings =====
const CIRC = 2 * Math.PI * 52; // matches stroke-dasharray in CSS
const ring = {
  d: document.querySelector('.rf-d'),
  h: document.querySelector('.rf-h'),
  m: document.querySelector('.rf-m'),
  s: document.querySelector('.rf-s'),
};
const val = {
  d: document.getElementById('cdDays'),
  h: document.getElementById('cdHours'),
  m: document.getElementById('cdMins'),
  s: document.getElementById('cdSecs'),
};

function setRing(el, fraction) {
  el.style.strokeDashoffset = (CIRC * (1 - Math.max(0, Math.min(1, fraction)))).toFixed(1);
}

function tick() {
  const diff = Math.max(0, PARTY_DATE - new Date());
  const d = Math.floor(diff / 86400000);
  const h = Math.floor(diff / 3600000) % 24;
  const m = Math.floor(diff / 60000) % 60;
  const s = Math.floor(diff / 1000) % 60;
  val.d.textContent = d;
  val.h.textContent = h;
  val.m.textContent = m;
  val.s.textContent = s;
  setRing(ring.d, d / 365);
  setRing(ring.h, h / 24);
  setRing(ring.m, m / 60);
  setRing(ring.s, s / 60);
}
tick();
setInterval(tick, 1000);

// ===== Scroll reveals =====
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('on');
      observer.unobserve(entry.target);
      if (entry.target.id === 'letterType') startLetter();
    }
  });
}, { threshold: 0.14 });

document.querySelectorAll('.rv, .rv-left, .rv-right, .rv-zoom').forEach((el) => observer.observe(el));

// ===== Letter typewriter on scroll =====
const letterEl = document.getElementById('letterType');
const LETTER_TEXT = 'Two years ago a little star fell from the night sky and lit up our whole world. Now she is turning two, and we would love nothing more than to celebrate under the stars with the people we love. Bring your smiles, your hugs, and your dancing shoes!';
let letterStarted = false;

const letterObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting && !letterStarted) {
      letterStarted = true;
      let i = 0;
      (function typeLetter() {
        if (i <= LETTER_TEXT.length) {
          letterEl.textContent = LETTER_TEXT.slice(0, i);
          i += 2;
          setTimeout(typeLetter, 24);
        }
      })();
      letterObserver.disconnect();
    }
  });
}, { threshold: 0.35 });
letterObserver.observe(letterEl);

// ===== Polaroid drag scroll =====
const strip = document.getElementById('polaroids');
let isDown = false, startX = 0, scrollStart = 0;
strip.addEventListener('pointerdown', (e) => {
  isDown = true;
  startX = e.clientX;
  scrollStart = strip.scrollLeft;
  strip.setPointerCapture(e.pointerId);
});
strip.addEventListener('pointermove', (e) => {
  if (!isDown) return;
  strip.scrollLeft = scrollStart - (e.clientX - startX);
});
['pointerup', 'pointercancel'].forEach((ev) => strip.addEventListener(ev, () => { isDown = false; }));

// ===== Wishes: lantern wall =====
const wishForm = document.getElementById('wishForm');
const lanternWall = document.getElementById('lanternWall');
const WISH_KEY = 'starWishesV3';

function addLantern(name, text, save) {
  const div = document.createElement('div');
  div.className = 'lantern-note';
  const p = document.createElement('p');
  p.textContent = '"' + text + '"';
  const span = document.createElement('span');
  span.textContent = '— ' + name;
  div.append(p, span);
  lanternWall.prepend(div);
  if (save) {
    const arr = JSON.parse(localStorage.getItem(WISH_KEY) || '[]');
    arr.push({ name, text });
    localStorage.setItem(WISH_KEY, JSON.stringify(arr));
  }
}

JSON.parse(localStorage.getItem(WISH_KEY) || '[]').forEach((w) => addLantern(w.name, w.text, false));

wishForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('wishName').value.trim();
  const text = document.getElementById('wishText').value.trim();
  if (!name || !text) return;
  addLantern(name, text, true);
  wishForm.reset();
  burstStardust(70);
});

// ===== RSVP =====
const rsvpForm = document.getElementById('rsvpForm');
const rsvpDone = document.getElementById('rsvpDone');
rsvpForm.addEventListener('submit', (e) => {
  e.preventDefault();
  rsvpForm.classList.add('hidden');
  rsvpDone.classList.remove('hidden');
  burstStardust();
});

// ===== Stardust burst (golden stars + dust, not confetti rectangles) =====
const canvas = document.getElementById('stardust');
const ctx = canvas.getContext('2d');
let dust = [];
let dustOn = false;

function sizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
sizeCanvas();
window.addEventListener('resize', sizeCanvas);

const DUST_COLORS = ['#F5C86E', '#CDBBFF', '#F7A8B8', '#FFF3DC', '#8ED0C4'];

function burstStardust(count = 130) {
  const cx = canvas.width / 2;
  const cy = canvas.height * 0.4;
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2 + Math.random() * 7;
    dust.push({
      x: cx, y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2,
      r: 2 + Math.random() * 4,
      star: Math.random() < 0.35,
      color: DUST_COLORS[Math.floor(Math.random() * DUST_COLORS.length)],
      life: 1,
      decay: 0.006 + Math.random() * 0.012,
      rot: Math.random() * Math.PI,
    });
  }
  if (!dustOn) { dustOn = true; requestAnimationFrame(tickDust); }
}

function drawStar(x, y, r, rot, color, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
    ctx.lineTo(Math.cos(a) * r * 2, Math.sin(a) * r * 2);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function tickDust() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  dust = dust.filter((p) => p.life > 0);
  dust.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.06;
    p.vx *= 0.99;
    p.life -= p.decay;
    p.rot += 0.04;
    if (p.star) {
      drawStar(p.x, p.y, p.r, p.rot, p.color, Math.max(0, p.life));
    } else {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  });
  if (dust.length > 0) requestAnimationFrame(tickDust);
  else { dustOn = false; ctx.clearRect(0, 0, canvas.width, canvas.height); }
}
